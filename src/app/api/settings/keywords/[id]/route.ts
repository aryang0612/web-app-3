import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';
import { validateKeywordUpdate, normalizeKeywordForDuplicateCheck } from '../../../../../lib/validation/keywordValidation';

export async function PUT(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    // Await params as required in Next.js 15
    const resolvedParams = await params;
    const keywordId = resolvedParams.id;
    
    console.log(`🔍 PUT: Starting update for keyword ID: ${keywordId}`);
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Get user from Authorization header
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ PUT: No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('❌ PUT: Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`🔍 PUT: User authenticated: ${user.email}`);

    // Create authenticated client for RLS consistency
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ PUT: Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    console.log(`🔍 PUT: Raw received data:`, body);

    // Comprehensive validation using new validation system
    const validation = validateKeywordUpdate({
      keyword: body.keyword,
      accountCode: body.accountCode,
      confidence: body.confidence,
      matchType: body.matchType
    });

    if (!validation.isValid) {
      console.error('❌ PUT: Validation failed:', validation.errors);
      return NextResponse.json({ 
        error: 'Invalid input data', 
        details: validation.errors 
      }, { status: 400 });
    }

    const sanitizedData = validation.sanitizedData!;
    console.log(`✅ PUT: Validated data:`, sanitizedData);

    // Check for duplicate keywords if keyword is being updated
    if (sanitizedData.keyword) {
      const normalizedKeyword = normalizeKeywordForDuplicateCheck(sanitizedData.keyword);
      console.log(`🔍 PUT: Checking for duplicate keyword: "${normalizedKeyword}"`);
      
      const { data: existingKeywords, error: duplicateCheckError } = await authenticatedSupabase
        .from('user_categorization_rules')
        .select('id, keyword')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .neq('id', keywordId); // Exclude the current keyword being updated

      if (duplicateCheckError) {
        console.error('❌ PUT: Duplicate check error:', duplicateCheckError);
        return NextResponse.json({ error: 'Failed to check for duplicates' }, { status: 500 });
      }

      // Check if keyword already exists (case-insensitive)
      const isDuplicate = existingKeywords?.some(existingKeyword => 
        normalizeKeywordForDuplicateCheck(existingKeyword.keyword) === normalizedKeyword
      );

      if (isDuplicate) {
        console.log(`⚠️ PUT: Duplicate keyword detected: "${sanitizedData.keyword}"`);
        return NextResponse.json({ 
          error: 'Keyword already exists', 
          details: [`The keyword "${sanitizedData.keyword}" already exists in your rules`] 
        }, { status: 409 });
      }
    }

    // Build update object
    const updates: any = { updated_at: new Date().toISOString() };
    if (sanitizedData.keyword !== undefined) updates.keyword = sanitizedData.keyword;
    if (sanitizedData.accountCode !== undefined) updates.category_code = sanitizedData.accountCode;
    if (sanitizedData.matchType !== undefined) updates.match_type = sanitizedData.matchType;
    // Note: confidence is not stored in database, so we don't update it

    console.log(`🔍 PUT: Update payload:`, updates);

    // Update keyword (ensure user owns it) - use authenticated client
    const { data: updatedKeyword, error: updateError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .update(updates)
      .eq('id', keywordId)
      .eq('user_id', user.id) // Ensure user owns this keyword
      .select()
      .single();

    if (updateError) {
      console.error('❌ PUT: Keyword update error:', updateError);
      
      if (updateError.code === 'PGRST116') {
        return NextResponse.json({ 
          error: 'Keyword not found', 
          details: ['The keyword you are trying to update was not found or you do not have permission to update it'] 
        }, { status: 404 });
      }
      
      if (updateError.code === '23505') { // Unique constraint violation
        return NextResponse.json({ 
          error: 'Keyword already exists', 
          details: ['This keyword already exists in your rules'] 
        }, { status: 409 });
      }
      
      return NextResponse.json({ 
        error: 'Failed to update keyword', 
        details: [updateError.message] 
      }, { status: 500 });
    }

    // Transform database format to API format
    const formattedKeyword = {
      id: updatedKeyword.id,
      keyword: updatedKeyword.keyword,
      accountCode: updatedKeyword.category_code, // Fixed: was account_code
      confidence: 95, // Fixed: this field doesn't exist in DB, use default value
      createdAt: updatedKeyword.created_at,
      updatedAt: updatedKeyword.updated_at,
      matchType: updatedKeyword.match_type,
      usageCount: updatedKeyword.usage_count,
      isActive: updatedKeyword.is_active
    };

    console.log(`✅ PUT: Keyword updated successfully: ${keywordId}`);
    return NextResponse.json(formattedKeyword);

  } catch (error) {
    console.error('❌ PUT: API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    // Await params as required in Next.js 15
    const resolvedParams = await params;
    const keywordId = resolvedParams.id;
    
    console.log(`🔍 DELETE: Starting delete for keyword ID: ${keywordId}`);
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authenticate user
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ DELETE: No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
      console.error('❌ DELETE: Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`🔍 DELETE: User authenticated: ${user.email}`);

    // Create authenticated client for RLS consistency
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ DELETE: Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Soft delete keyword (ensure user owns it) by setting is_active to false - use authenticated client
    const { data: deletedKeyword, error: deleteError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .update({
        is_active: false,
        updated_at: new Date().toISOString()
      })
      .eq('id', keywordId)
      .eq('user_id', user.id) // Ensure user owns this keyword
      .select()
      .single();

    if (deleteError) {
      console.error('❌ DELETE: Keyword delete error:', deleteError);
      
      if (deleteError.code === 'PGRST116') {
        return NextResponse.json({ 
          error: 'Keyword not found', 
          details: ['The keyword you are trying to delete was not found or you do not have permission to delete it'] 
        }, { status: 404 });
      }
      
      return NextResponse.json({ 
        error: 'Failed to delete keyword', 
        details: [deleteError.message] 
      }, { status: 500 });
    }

    console.log(`✅ DELETE: Keyword deleted successfully: ${keywordId}`);
    return NextResponse.json({ 
      message: 'Keyword deleted successfully',
      deletedKeyword: {
        id: deletedKeyword.id,
        keyword: deletedKeyword.keyword,
        accountCode: deletedKeyword.category_code
      }
    });

  } catch (error) {
    console.error('❌ DELETE: API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
} 