import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';
import { validateKeywordCreate, normalizeKeywordForDuplicateCheck } from '../../../../../lib/validation/keywordValidation';

// ============================================================================
// KEYWORD IMPORT FUNCTIONALITY
// ============================================================================

interface ImportKeyword {
  keyword: string;
  category: string;
  matchType?: string;
  isActive?: boolean;
}

interface ImportResult {
  success: boolean;
  imported: number;
  duplicates: number;
  errors: number;
  details: {
    importedKeywords: any[];
    duplicateKeywords: string[];
    errorKeywords: { keyword: string; errors: string[] }[];
  };
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Keyword Import API: Starting import request');
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('❌ Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Parse the request body
    const contentType = request.headers.get('content-type') || '';
    let importData: ImportKeyword[] = [];

    if (contentType.includes('application/json')) {
      // Handle JSON import
      const body = await request.json();
      importData = await parseJsonImport(body);
    } else if (contentType.includes('multipart/form-data')) {
      // Handle file upload (CSV or JSON)
      const formData = await request.formData();
      const file = formData.get('file') as File;
      
      if (!file) {
        return NextResponse.json({ 
          error: 'No file provided', 
          details: ['Please upload a JSON or CSV file'] 
        }, { status: 400 });
      }

      const fileContent = await file.text();
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.json')) {
        const jsonData = JSON.parse(fileContent);
        importData = await parseJsonImport(jsonData);
      } else if (fileName.endsWith('.csv')) {
        importData = await parseCsvImport(fileContent);
      } else {
        return NextResponse.json({ 
          error: 'Unsupported file format', 
          details: ['Only JSON and CSV files are supported'] 
        }, { status: 400 });
      }
    } else {
      return NextResponse.json({ 
        error: 'Invalid content type', 
        details: ['Please provide JSON data or upload a file'] 
      }, { status: 400 });
    }

    if (importData.length === 0) {
      return NextResponse.json({ 
        error: 'No keywords to import', 
        details: ['The import data contains no valid keywords'] 
      }, { status: 400 });
    }

    if (importData.length > 500) {
      return NextResponse.json({ 
        error: 'Too many keywords', 
        details: ['Maximum 500 keywords allowed per import'] 
      }, { status: 400 });
    }

    console.log(`🔍 Processing ${importData.length} keywords for import`);

    // Process the import
    const result = await processImport(importData, user.id, authenticatedSupabase);

    console.log(`✅ Import completed: ${result.imported} imported, ${result.duplicates} duplicates, ${result.errors} errors`);

    return NextResponse.json(result, { status: result.success ? 200 : 207 });

  } catch (error) {
    console.error('❌ Keyword Import API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// IMPORT PARSERS
// ============================================================================

async function parseJsonImport(data: any): Promise<ImportKeyword[]> {
  console.log('🔍 Parsing JSON import data');
  
  let keywords: any[] = [];
  
  // Handle different JSON structures
  if (Array.isArray(data)) {
    keywords = data;
  } else if (data.keywords && Array.isArray(data.keywords)) {
    keywords = data.keywords;
  } else {
    throw new Error('Invalid JSON structure. Expected array or object with "keywords" property.');
  }

  return keywords.map(item => ({
    keyword: item.keyword,
    category: item.category || item.accountCode || item.category_code,
    matchType: item.matchType || item.match_type || 'contains',
    isActive: item.isActive !== undefined ? item.isActive : true
  }));
}

async function parseCsvImport(csvContent: string): Promise<ImportKeyword[]> {
  console.log('🔍 Parsing CSV import data');
  
  const lines = csvContent.split('\n').filter(line => line.trim());
  if (lines.length < 2) {
    throw new Error('CSV file must contain at least a header row and one data row.');
  }

  const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
  const keywords: ImportKeyword[] = [];

  // Find column indices
  const keywordIndex = headers.findIndex(h => h.toLowerCase().includes('keyword'));
  const categoryIndex = headers.findIndex(h => h.toLowerCase().includes('category'));
  const matchTypeIndex = headers.findIndex(h => h.toLowerCase().includes('matchtype'));
  const isActiveIndex = headers.findIndex(h => h.toLowerCase().includes('active'));

  if (keywordIndex === -1 || categoryIndex === -1) {
    throw new Error('CSV file must contain "keyword" and "category" columns.');
  }

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(',').map(v => v.trim().replace(/"/g, ''));
    
    if (values.length < headers.length) {
      continue; // Skip incomplete rows
    }

    keywords.push({
      keyword: values[keywordIndex],
      category: values[categoryIndex],
      matchType: matchTypeIndex !== -1 ? values[matchTypeIndex] : 'contains',
      isActive: isActiveIndex !== -1 ? values[isActiveIndex] === 'true' : true
    });
  }

  return keywords;
}

// ============================================================================
// IMPORT PROCESSOR
// ============================================================================

async function processImport(
  importData: ImportKeyword[],
  userId: string,
  supabase: any
): Promise<ImportResult> {
  console.log('🔍 Processing import data');
  
  const result: ImportResult = {
    success: true,
    imported: 0,
    duplicates: 0,
    errors: 0,
    details: {
      importedKeywords: [],
      duplicateKeywords: [],
      errorKeywords: []
    }
  };

  // Get existing keywords to check for duplicates
  const { data: existingKeywords, error: existingError } = await supabase
    .from('user_categorization_rules')
    .select('keyword')
    .eq('user_id', userId)
    .eq('is_active', true);

  if (existingError) {
    throw new Error(`Failed to fetch existing keywords: ${existingError.message}`);
  }

  const existingKeywordMap = new Set(
    (existingKeywords || []).map((k: any) => normalizeKeywordForDuplicateCheck(k.keyword))
  );

  // Process each keyword
  const keywordsToInsert = [];
  
  for (const importKeyword of importData) {
    // Validate the keyword
    const matchType = importKeyword.matchType || 'contains';
    const validation = validateKeywordCreate({
      keyword: importKeyword.keyword,
      accountCode: importKeyword.category,
      matchType: matchType as 'contains' | 'exact' | 'starts_with' | 'ends_with' | 'regex' | 'fuzzy'
    });

    if (!validation.isValid) {
      result.errors++;
      result.details.errorKeywords.push({
        keyword: importKeyword.keyword,
        errors: validation.errors
      });
      continue;
    }

    // Check for duplicates
    const normalizedKeyword = normalizeKeywordForDuplicateCheck(importKeyword.keyword);
    if (existingKeywordMap.has(normalizedKeyword)) {
      result.duplicates++;
      result.details.duplicateKeywords.push(importKeyword.keyword);
      continue;
    }

    // Add to insert batch
    keywordsToInsert.push({
      user_id: userId,
      keyword: validation.sanitizedData!.keyword,
      category_code: validation.sanitizedData!.accountCode,
      match_type: validation.sanitizedData!.matchType,
      usage_count: 0,
      is_active: importKeyword.isActive !== false
    });

    // Also add to existing map to prevent duplicates within the import batch
    existingKeywordMap.add(normalizedKeyword);
  }

  // Bulk insert keywords
  if (keywordsToInsert.length > 0) {
    console.log(`🔍 Inserting ${keywordsToInsert.length} keywords`);
    
    const { data: insertedKeywords, error: insertError } = await supabase
      .from('user_categorization_rules')
      .insert(keywordsToInsert)
      .select();

    if (insertError) {
      throw new Error(`Failed to insert keywords: ${insertError.message}`);
    }

    result.imported = insertedKeywords?.length || 0;
    result.details.importedKeywords = (insertedKeywords || []).map((k: any) => ({
      id: k.id,
      keyword: k.keyword,
      accountCode: k.category_code,
      matchType: k.match_type,
      isActive: k.is_active
    }));
  }

  // Set success based on whether we imported anything
  result.success = result.imported > 0;

  return result;
}

// ============================================================================
// EXPORT INTERFACE FOR FRONTEND
// ============================================================================

export interface KeywordImportResponse {
  success: boolean;
  imported: number;
  duplicates: number;
  errors: number;
  details: {
    importedKeywords: any[];
    duplicateKeywords: string[];
    errorKeywords: { keyword: string; errors: string[] }[];
  };
} 