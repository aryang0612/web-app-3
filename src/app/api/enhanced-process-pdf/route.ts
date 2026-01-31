import { NextRequest, NextResponse } from 'next/server';
import { EnhancedPDFService } from '../../../lib/enhancedPdfService';
import { getSupabaseClient } from '../../../lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('🚀 Enhanced PDF processing API called');
    
    // Get the current session for authentication
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database connection failed' }, { status: 500 });
    }
    
    const authHeader = request.headers.get('authorization');
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    console.log(`✅ Authenticated user: ${user.email}`);
    
    // Parse the form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    console.log(`📄 Processing file: ${file.name} (${file.size} bytes)`);
    
    // Validate file type
    if (!file.type.includes('pdf') && !file.name.toLowerCase().endsWith('.pdf')) {
      return NextResponse.json({ error: 'Invalid file type. Only PDF files are supported.' }, { status: 400 });
    }
    
    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File size too large. Maximum 50MB allowed.' }, { status: 400 });
    }
    
    // Get processing options from form data
    const enableOCR = formData.get('enableOCR') !== 'false';
    const language = (formData.get('language') as string) || 'eng';
    const maxPages = parseInt(formData.get('maxPages') as string) || 50;
    const confidenceThreshold = parseFloat(formData.get('confidenceThreshold') as string) || 0.6;
    const forceBankType = formData.get('forceBankType') as string || undefined;
    
    console.log('🔧 Processing options:', {
      enableOCR,
      language,
      maxPages,
      confidenceThreshold,
      forceBankType
    });
    
    // Use the enhanced PDF service
    const enhancedPdfService = EnhancedPDFService.getInstance();
    
    const result = await enhancedPdfService.processPDF(file, {
      enableOCR,
      language,
      maxPages,
      confidenceThreshold,
      forceBankType
    });
    
    console.log(`✅ Enhanced PDF processing complete:`, {
      success: result.success,
      transactionCount: result.transactions.length,
      bankType: result.bankType,
      confidence: result.confidence,
      processingTime: result.processingTime
    });
    
    if (!result.success) {
      return NextResponse.json({
        error: result.error || 'Failed to process PDF',
        success: false
      }, { status: 500 });
    }
    
    // Return the enhanced result
    return NextResponse.json({
      success: true,
      transactions: result.transactions,
      extractedText: result.extractedText,
      confidence: result.confidence,
      bankType: result.bankType,
      processingTime: result.processingTime,
      supportedBanks: enhancedPdfService.getSupportedBanks()
    });
    
  } catch (error) {
    console.error('❌ Enhanced PDF processing error:', error);
    
    return NextResponse.json({
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      success: false
    }, { status: 500 });
  }
}

export async function GET() {
  try {
    const enhancedPdfService = EnhancedPDFService.getInstance();
    const supportedBanks = enhancedPdfService.getSupportedBanks();
    
    return NextResponse.json({
      success: true,
      supportedBanks,
      message: 'Enhanced PDF service is available'
    });
  } catch (error) {
    console.error('❌ Error getting supported banks:', error);
    
    return NextResponse.json({
      error: 'Failed to get supported banks',
      success: false
    }, { status: 500 });
  }
} 