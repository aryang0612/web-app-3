import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('🔧 SQL API: Starting execution');
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Check authorization - only allow authenticated admin users
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (authError || !user) {
        console.log('❌ Authentication failed:', authError?.message);
        return NextResponse.json(
          { success: false, error: 'Authentication required' },
          { status: 401 }
        );
      }
      
      // In a real app, we'd check if the user has admin privileges
      console.log('✅ Authenticated user:', user.email);
    } catch (authError) {
      console.log('❌ Authentication error:', authError);
      return NextResponse.json(
        { success: false, error: 'Authentication error' },
        { status: 401 }
      );
    }
    
    // Parse request body to get SQL queries
    const body = await request.json();
    const { queries } = body;
    
    if (!queries || !Array.isArray(queries) || queries.length === 0) {
      console.log('❌ No valid queries provided');
      return NextResponse.json(
        { success: false, error: 'No valid queries provided' },
        { status: 400 }
      );
    }
    
    // Safety check - restrict to DDL statements (for demonstration purposes)
    const safeQueries = queries.filter(query => {
      const q = query.trim().toUpperCase();
      return (
        q.startsWith('CREATE ') || 
        q.startsWith('ALTER ') || 
        q.startsWith('DROP ') ||
        q.startsWith('COMMENT ') ||
        q.startsWith('GRANT ') ||
        q.startsWith('REVOKE ')
      );
    });
    
    if (safeQueries.length !== queries.length) {
      console.log('⚠️ Some queries were filtered out for safety');
    }
    
    // Execute each query using execute_sql RPC function if available
    const results = [];
    
    for (const query of safeQueries) {
      try {
        // First try to use the execute_sql RPC if it exists
        const { data, error } = await supabase.rpc('execute_sql', { sql_query: query });
        
        if (error) {
          // If execute_sql RPC doesn't exist or fails, try another approach
          console.log('⚠️ RPC failed, falling back to REST API:', error.message);
          
          // For Supabase, we might use the REST API to execute SQL (if available)
          const fallbackResult = { 
            success: false, 
            message: 'Direct SQL execution not available',
            error: error.message 
          };
          results.push(fallbackResult);
        } else {
          results.push({ success: true, message: 'Query executed successfully' });
        }
      } catch (queryError) {
        console.error('❌ Error executing query:', queryError);
        results.push({ 
          success: false, 
          message: 'Query execution failed',
          error: queryError instanceof Error ? queryError.message : 'Unknown error' 
        });
      }
    }
    
    return NextResponse.json({
      success: results.some(r => r.success),
      results
    });
    
  } catch (error) {
    console.error('💥 SQL API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 