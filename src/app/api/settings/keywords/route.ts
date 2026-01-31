import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../lib/supabase';
import { v4 as uuidv4 } from 'uuid';
import { CustomKeyword } from '../../../../lib/api/settings';

export async function GET(request: NextRequest) {
  // Check for authorization header
  const authHeader = request.headers.get('authorization');
  let userId: string | null = null;
  
  try {
    // Try to get user ID from token if provided
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Create authenticated client with token
      const supabase = await getAuthenticatedSupabaseClient();
      
      if (supabase) {
        // Verify token validity
        const { data: { user }, error } = await supabase.auth.getUser(token);
        
        if (error) {
          console.error('Auth error:', error.message);
          return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
        }
        
        if (user) {
          userId = user.id;
          console.log('Authenticated user found:', userId);
        }
      }
    }
    
    // If user ID not found from token, try to get from query
    if (!userId) {
      const userIdParam = request.nextUrl.searchParams.get('userId');
      
      // If neither token nor userId provided, return authentication error
      if (!userIdParam) {
        return NextResponse.json({ 
          error: 'Authentication required',
          message: 'Please provide a valid authentication token'
        }, { status: 401 });
      }
      
      userId = userIdParam;
    }
    
    // Now we have a userId - get the keywords from DB
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    // First attempt - try custom_keywords table
    let data;
    let error;
    
    try {
      console.log('Trying custom_keywords table first...');
      const result = await supabase
        .from('custom_keywords')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });
        
      data = result.data;
      error = result.error;
      
      // If successful, return the data
      if (!error && data) {
        console.log(`Found ${data.length} keywords in custom_keywords table`);
        
        // Map database response to API model
        const keywords: CustomKeyword[] = data.map(item => ({
          id: item.id,
          keyword: item.keyword,
          accountCode: item.account_code,
          confidence: item.confidence,
          createdAt: item.created_at,
          updatedAt: item.updated_at
        }));

        return NextResponse.json({ keywords });
      }
    } catch (err) {
      console.error('Error querying custom_keywords:', err);
      // Continue to try other tables
    }
    
    // If first attempt failed with a 42P01 error (table not found), try user_categorization_rules
    if (error && error.code === '42P01') {
      console.log('custom_keywords table not found, trying user_categorization_rules...');
      try {
        const result = await supabase
          .from('user_categorization_rules')
          .select('*')
          .eq('user_id', userId)
          .eq('is_active', true)
          .order('created_at', { ascending: false });
          
        data = result.data;
        error = result.error;
        
        if (!error && data) {
          console.log(`Found ${data.length} keywords in user_categorization_rules table`);
          
          // Map database response to API model - different structure
          const keywords: CustomKeyword[] = data.map(item => ({
            id: item.id,
            keyword: item.keyword,
            accountCode: item.category_code || '',
            confidence: item.confidence || 95,
            createdAt: item.created_at,
            updatedAt: item.updated_at || item.created_at
          }));

          return NextResponse.json({ keywords });
        }
      } catch (err) {
        console.error('Error querying user_categorization_rules:', err);
      }
    }
    
    // If we still have an error, log it and return
    if (error) {
      console.error('Database error:', error);
      console.error('Error code:', error.code);
      console.error('Error message:', error.message);
      console.error('Error details:', error.details);
      
      return NextResponse.json({ 
        error: 'Failed to fetch keywords',
        details: error.message,
        code: error.code
      }, { status: 500 });
    }

    // If we got here but have no data, return empty array
    return NextResponse.json({ keywords: [] });
  } catch (error) {
    console.error('Unexpected error in keywords API:', error);
    return NextResponse.json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  // Check for authorization header
  const authHeader = request.headers.get('authorization');
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  
  try {
    // Get the token
    const token = authHeader.substring(7);
    
    // Create authenticated client with token
    const supabase = await getAuthenticatedSupabaseClient();
    
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }
    
    // Verify token validity
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    
    if (authError || !user) {
      console.error('Auth error:', authError?.message || 'No user found');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }
    
    // Parse request body
    const body = await request.json();
    const { keyword, accountCode, confidence = 100 } = body;
    
    // Validate required fields
    if (!keyword || !accountCode) {
      return NextResponse.json({ 
        error: 'Validation error',
        message: 'Keyword and accountCode are required'
      }, { status: 400 });
    }
    
    // Create the keyword
    const { data, error } = await supabase
      .from('custom_keywords')
      .insert({
        id: uuidv4(),
        user_id: user.id,
        keyword,
        account_code: accountCode,
        confidence,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select('*')
      .single();
    
    if (error) {
      console.error('Database error:', error);
      return NextResponse.json({ error: 'Failed to create keyword' }, { status: 500 });
    }
    
    // Map to API model
    const newKeyword: CustomKeyword = {
      id: data.id,
      keyword: data.keyword,
      accountCode: data.account_code,
      confidence: data.confidence,
      createdAt: data.created_at,
      updatedAt: data.updated_at
    };
    
    return NextResponse.json(newKeyword, { status: 201 });
  } catch (error) {
    console.error('Unexpected error in keywords API:', error);
    return NextResponse.json({ 
      error: 'Server error', 
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 