import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';
import { validateKeywordCreate, normalizeKeywordForDuplicateCheck } from '../../../../../lib/validation/keywordValidation';

// ============================================================================
// BULK ADD KEYWORDS
// ============================================================================

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Bulk Keywords API: Starting bulk ADD request');
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ BULK ADD: No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('❌ BULK ADD: Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ BULK ADD: User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ BULK ADD: Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { keywords } = body;

    if (!keywords || !Array.isArray(keywords) || keywords.length === 0) {
      return NextResponse.json({ 
        error: 'Invalid input', 
        details: ['Keywords array is required and must contain at least one keyword'] 
      }, { status: 400 });
    }

    if (keywords.length > 100) {
      return NextResponse.json({ 
        error: 'Too many keywords', 
        details: ['Maximum 100 keywords allowed per bulk operation'] 
      }, { status: 400 });
    }

    console.log(`🔍 BULK ADD: Processing ${keywords.length} keywords`);

    // Validate all keywords first
    const validationResults = [];
    const validKeywords = [];
    const errors = [];

    for (let i = 0; i < keywords.length; i++) {
      const keyword = keywords[i];
      
      // Ensure required fields are present as strings
      const keywordStr = keyword.keyword && typeof keyword.keyword === 'string' ? keyword.keyword : '';
      const accountCodeStr = keyword.accountCode && typeof keyword.accountCode === 'string' ? keyword.accountCode : '';
      const matchTypeStr = keyword.matchType && typeof keyword.matchType === 'string' ? keyword.matchType : 'contains';
      
      const validation = validateKeywordCreate({
        keyword: keywordStr,
        accountCode: accountCodeStr,
        confidence: keyword.confidence,
        matchType: matchTypeStr as 'contains' | 'exact' | 'starts_with' | 'ends_with' | 'regex' | 'fuzzy'
      });

      if (validation.isValid) {
        validKeywords.push({
          index: i,
          ...validation.sanitizedData
        });
      } else {
        errors.push({
          index: i,
          keyword: keywordStr || 'undefined',
          errors: validation.errors
        });
      }
    }

    if (errors.length > 0) {
      console.error('❌ BULK ADD: Validation failed for some keywords:', errors);
      return NextResponse.json({ 
        error: 'Validation failed', 
        details: [`${errors.length} keywords failed validation`],
        failedKeywords: errors 
      }, { status: 400 });
    }

    // Get existing keywords to check for duplicates
    const { data: existingKeywords, error: duplicateCheckError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .select('keyword')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (duplicateCheckError) {
      console.error('❌ BULK ADD: Duplicate check error:', duplicateCheckError);
      return NextResponse.json({ error: 'Failed to check for duplicates' }, { status: 500 });
    }

    // Check for duplicates
    const existingNormalizedKeywords = existingKeywords?.map(k => 
      normalizeKeywordForDuplicateCheck(k.keyword)
    ) || [];

    const duplicateKeywords = [];
    const uniqueKeywords = [];

    for (const keyword of validKeywords) {
      if (!keyword.keyword) {
        continue; // Skip keywords without a keyword field
      }
      
      const normalizedKeyword = normalizeKeywordForDuplicateCheck(keyword.keyword);
      
      if (existingNormalizedKeywords.includes(normalizedKeyword)) {
        duplicateKeywords.push({
          index: keyword.index,
          keyword: keyword.keyword,
          error: 'Keyword already exists'
        });
      } else {
        // Also check within the current batch for duplicates
        const normalizedBatchKeywords = uniqueKeywords
          .filter(k => k.keyword)
          .map(k => normalizeKeywordForDuplicateCheck(k.keyword!));
        
        if (normalizedBatchKeywords.includes(normalizedKeyword)) {
          duplicateKeywords.push({
            index: keyword.index,
            keyword: keyword.keyword,
            error: 'Duplicate keyword in batch'
          });
        } else {
          uniqueKeywords.push(keyword);
        }
      }
    }

    if (duplicateKeywords.length > 0) {
      console.log(`⚠️ BULK ADD: Found ${duplicateKeywords.length} duplicate keywords`);
      return NextResponse.json({ 
        error: 'Duplicate keywords found', 
        details: [`${duplicateKeywords.length} keywords already exist or are duplicated in the batch`],
        duplicateKeywords 
      }, { status: 409 });
    }

    if (uniqueKeywords.length === 0) {
      return NextResponse.json({ 
        error: 'No keywords to add', 
        details: ['All keywords were either invalid or duplicates'] 
      }, { status: 400 });
    }

    // Prepare bulk insert data
    const insertData = uniqueKeywords.map(keyword => ({
      user_id: user.id,
      keyword: keyword.keyword,
      category_code: keyword.accountCode,
      match_type: keyword.matchType,
      usage_count: 0,
      is_active: true
    }));

    console.log(`🔍 BULK ADD: Inserting ${insertData.length} keywords`);

    // Bulk insert
    const { data: insertedKeywords, error: insertError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .insert(insertData)
      .select();

    if (insertError) {
      console.error('❌ BULK ADD: Insert error:', insertError);
      return NextResponse.json({ 
        error: 'Failed to add keywords', 
        details: [insertError.message] 
      }, { status: 500 });
    }

    console.log(`✅ BULK ADD: Successfully inserted ${insertedKeywords?.length || 0} keywords`);

    // Format response
    const formattedKeywords = (insertedKeywords || []).map(k => ({
      id: k.id,
      keyword: k.keyword,
      accountCode: k.category_code,
      confidence: 95,
      createdAt: k.created_at,
      updatedAt: k.updated_at,
      matchType: k.match_type,
      usageCount: k.usage_count,
      isActive: k.is_active
    }));

    return NextResponse.json({
      message: `Successfully added ${formattedKeywords.length} keywords`,
      keywords: formattedKeywords,
      summary: {
        total: keywords.length,
        added: formattedKeywords.length,
        duplicates: duplicateKeywords.length,
        failed: errors.length
      }
    }, { status: 201 });

  } catch (error) {
    console.error('❌ BULK ADD: API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// BULK DELETE KEYWORDS
// ============================================================================

export async function DELETE(request: NextRequest) {
  try {
    console.log('🔍 Bulk Keywords API: Starting bulk DELETE request');
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ BULK DELETE: No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('❌ BULK DELETE: Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ BULK DELETE: User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ BULK DELETE: Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { keywordIds } = body;

    if (!keywordIds || !Array.isArray(keywordIds) || keywordIds.length === 0) {
      return NextResponse.json({ 
        error: 'Invalid input', 
        details: ['Keyword IDs array is required and must contain at least one ID'] 
      }, { status: 400 });
    }

    if (keywordIds.length > 100) {
      return NextResponse.json({ 
        error: 'Too many keywords', 
        details: ['Maximum 100 keywords allowed per bulk operation'] 
      }, { status: 400 });
    }

    // Validate all IDs are valid UUIDs
    const invalidIds = keywordIds.filter(id => 
      !id || typeof id !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
    );

    if (invalidIds.length > 0) {
      return NextResponse.json({ 
        error: 'Invalid keyword IDs', 
        details: [`${invalidIds.length} invalid UUID format(s) found`],
        invalidIds 
      }, { status: 400 });
    }

    console.log(`🔍 BULK DELETE: Processing ${keywordIds.length} keywords`);

    // Get existing keywords to check ownership
    const { data: existingKeywords, error: fetchError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .select('id, keyword, category_code')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .in('id', keywordIds);

    if (fetchError) {
      console.error('❌ BULK DELETE: Fetch error:', fetchError);
      return NextResponse.json({ error: 'Failed to fetch keywords' }, { status: 500 });
    }

    const existingIds = existingKeywords?.map(k => k.id) || [];
    const notFoundIds = keywordIds.filter(id => !existingIds.includes(id));

    if (notFoundIds.length > 0) {
      console.log(`⚠️ BULK DELETE: ${notFoundIds.length} keywords not found or not owned by user`);
    }

    if (existingIds.length === 0) {
      return NextResponse.json({ 
        error: 'No keywords to delete', 
        details: ['None of the specified keywords were found or belong to this user'] 
      }, { status: 404 });
    }

    // Soft delete keywords (set is_active to false)
    const { data: deletedKeywords, error: deleteError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id)
      .in('id', existingIds)
      .select();

    if (deleteError) {
      console.error('❌ BULK DELETE: Delete error:', deleteError);
      return NextResponse.json({ 
        error: 'Failed to delete keywords', 
        details: [deleteError.message] 
      }, { status: 500 });
    }

    console.log(`✅ BULK DELETE: Successfully deleted ${deletedKeywords?.length || 0} keywords`);

    return NextResponse.json({
      message: `Successfully deleted ${deletedKeywords?.length || 0} keywords`,
      deletedKeywords: (deletedKeywords || []).map(k => ({
        id: k.id,
        keyword: k.keyword,
        accountCode: k.category_code
      })),
      summary: {
        total: keywordIds.length,
        deleted: deletedKeywords?.length || 0,
        notFound: notFoundIds.length
      }
    });

  } catch (error) {
    console.error('❌ BULK DELETE: API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
} 