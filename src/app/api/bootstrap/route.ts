import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../lib/supabase';

export async function GET(request: NextRequest) {
  try {
    console.log('🔧 Bootstrap API: Starting table creation');
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Create file_to_account_mapping table using direct SQL
    // Note: This is a simplified version just for bootstrapping
    const createFileMappingTable = `
      CREATE TABLE IF NOT EXISTS public.file_to_account_mapping (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        file_id TEXT NOT NULL,
        account_id UUID NOT NULL,
        user_id TEXT NOT NULL,
        file_name TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        UNIQUE(file_id, user_id)
      )
    `;
    
    // Use raw SQL execution directly
    let results = {};
    try {
      // First try with PostgreSQL's CREATE TABLE IF NOT EXISTS
      const { data, error } = await supabase.rpc('bootstrap_create_table', {
        table_definition: createFileMappingTable
      });
      
      if (error) {
        console.log('⚠️ Bootstrap RPC failed, trying alternative method:', error.message);
        
        // Alternative approach - try to check if table exists first
        const { data: tableCheck, error: checkError } = await supabase
          .from('file_to_account_mapping')
          .select('id')
          .limit(1);
        
        if (checkError && checkError.code === '42P01') {
          // Table doesn't exist, we need to create it
          console.log('⚠️ Table does not exist, needs to be created manually');
          results = { 
            status: 'table_missing',
            message: 'Table needs to be created manually via Supabase dashboard'
          };
        } else {
          // Table exists or we hit a different error
          results = { 
            status: checkError ? 'error' : 'exists',
            message: checkError ? checkError.message : 'Table already exists'
          };
        }
      } else {
        results = { status: 'created', message: 'Table created successfully' };
      }
    } catch (sqlError) {
      console.error('❌ Error creating table:', sqlError);
      results = { 
        status: 'error', 
        message: sqlError instanceof Error ? sqlError.message : 'Unknown error' 
      };
    }
    
    // Create a dummy function to check if we have privileges
    try {
      // Try to create a simple test function
      const { data, error } = await supabase.rpc('bootstrap_test_function');
      
      if (error) {
        console.log('⚠️ Test function failed, creating it...');
        
        const createTestFunction = `
          CREATE OR REPLACE FUNCTION public.bootstrap_test_function()
          RETURNS TEXT AS $$
          BEGIN
            RETURN 'success';
          END;
          $$ LANGUAGE plpgsql;
        `;
        
        // Try to execute via REST API
        const functionResponse = await fetch('/api/sql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ queries: [createTestFunction] })
        });
        
        const functionResult = await functionResponse.json();
        console.log('Function creation result:', functionResult);
        
        results = { ...results, function_test: functionResult };
      } else {
        results = { ...results, function_test: 'success' };
      }
    } catch (functionError) {
      console.error('❌ Error with test function:', functionError);
    }
    
    return NextResponse.json({
      success: true,
      message: 'Bootstrap operation completed',
      results
    });
    
  } catch (error) {
    console.error('💥 Bootstrap API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 