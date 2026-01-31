import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import PDFService from '../../../lib/pdfService';

// Create a server-side Supabase client
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Try service key first for admin operations, fall back to anon key
  const key = supabaseServiceKey || supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase keys');
  }
  
  const supabase = createClient(supabaseUrl, key);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Get user from JWT token
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        // Create a new client with the user's JWT for RLS
        const userClient = createClient(supabaseUrl, supabaseAnonKey || key, {
          global: {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        });
        return { supabase: userClient, user };
      }
    } catch (error) {
      console.warn('Failed to verify auth token:', error);
    }
  }
  
  return { supabase, user: null };
}

export async function POST(request: NextRequest) {
  try {
    // Check authentication
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Parse form data
    const formData = await request.formData();
    const file = formData.get('file') as File;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    // Validate file type
    if (!file.type.includes('pdf')) {
      return NextResponse.json({ error: 'Invalid file type. Only PDF files are supported.' }, { status: 400 });
    }

    // Validate file size (max 50MB)
    if (file.size > 50 * 1024 * 1024) {
      return NextResponse.json({ error: 'File too large. Maximum 50MB allowed.' }, { status: 400 });
    }

    // Process PDF
    const result = await PDFService.processPDF(file, {
      enableOCR: true,
      language: 'eng',
      maxPages: 50,
      confidenceThreshold: 0.6
    });

    if (!result.success) {
      return NextResponse.json({ 
        error: result.error || 'Failed to process PDF' 
      }, { status: 500 });
    }

    // Return processed data
    return NextResponse.json({
      success: true,
      transactions: result.transactions,
      extractedText: result.extractedText,
      confidence: result.confidence,
      message: `Successfully extracted ${result.transactions.length} transactions with ${Math.round(result.confidence * 100)}% confidence`
    });

  } catch (error) {
    console.error('PDF processing API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error' 
    }, { status: 500 });
  }
}

export async function GET() {
  return NextResponse.json({ 
    message: 'PDF processing endpoint. Use POST with form data containing a PDF file.' 
  });
} 