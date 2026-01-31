import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('🛠️ Database setup API: Starting setup');
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Try to get authenticated user
    let userId = '';
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (!authError && user) {
        userId = user.id;
        console.log('✅ Authenticated user:', user.email);
      } else {
        // Try to get userId from request body
        const body = await request.json();
        userId = body.userId || '';
        
        if (!userId) {
          console.log('❌ No authentication and no userId provided');
          return NextResponse.json(
            { success: false, error: 'Authentication required' },
            { status: 401 }
          );
        }
      }
    } catch (authError) {
      console.log('❌ Authentication error:', authError);
      return NextResponse.json(
        { success: false, error: 'Authentication error' },
        { status: 401 }
      );
    }
    
    // Define SQL for creating tables
    const createInternalAccountsTable = `
      CREATE TABLE IF NOT EXISTS public.internal_accounts (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        user_id UUID NOT NULL,
        account_name TEXT NOT NULL,
        account_type TEXT NOT NULL,
        bank_name TEXT,
        account_number_last4 TEXT,
        account_number TEXT,
        chart_account_code TEXT,
        is_active BOOLEAN DEFAULT true,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
      )
    `;
    
    const createFileMappingTable = `
      CREATE TABLE IF NOT EXISTS public.file_to_account_mapping (
        id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
        file_id TEXT NOT NULL,
        account_id UUID NOT NULL,
        user_id UUID NOT NULL,
        file_name TEXT NOT NULL,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        updated_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
        UNIQUE(file_id, user_id)
      )
    `;

    // Create tables using RPC (SQL execution)
    let tableResults = {};
    try {
      const { data: accountsResult, error: accountsError } = await supabase.rpc('execute_sql', {
        sql_query: createInternalAccountsTable
      });
      
      tableResults = {
        ...tableResults,
        internal_accounts: accountsError ? `Error: ${accountsError.message}` : 'Created/Verified'
      };

      const { data: mappingResult, error: mappingError } = await supabase.rpc('execute_sql', {
        sql_query: createFileMappingTable
      });
      
      tableResults = {
        ...tableResults,
        file_to_account_mapping: mappingError ? `Error: ${mappingError.message}` : 'Created/Verified'
      };
    } catch (sqlError) {
      console.error('❌ Error executing SQL:', sqlError);
      
      // If SQL RPC isn't available, create a function for it
      try {
        console.log('⚠️ SQL RPC failed, creating functions...');
        
        // Create execute_sql function
        const createExecuteSqlFunction = `
          CREATE OR REPLACE FUNCTION execute_sql(sql_query TEXT)
          RETURNS VOID AS $$
          BEGIN
            EXECUTE sql_query;
          END;
          $$ LANGUAGE plpgsql SECURITY DEFINER;
        `;
        
        // Create internal_accounts table function
        const createInternalAccountsFunction = `
          CREATE OR REPLACE FUNCTION create_internal_accounts_table()
          RETURNS VOID AS $$
          BEGIN
            CREATE TABLE IF NOT EXISTS public.internal_accounts (
              id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
              user_id UUID NOT NULL,
              account_name TEXT NOT NULL,
              account_type TEXT NOT NULL,
              bank_name TEXT,
              account_number_last4 TEXT,
              account_number TEXT,
              chart_account_code TEXT,
              is_active BOOLEAN DEFAULT true,
              created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
              updated_at TIMESTAMP WITH TIME ZONE DEFAULT now()
            );
          END;
          $$ LANGUAGE plpgsql SECURITY DEFINER;
        `;
        
        // Create these functions via direct SQL (if possible)
        await fetch('/api/sql', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            queries: [
              createExecuteSqlFunction,
              createInternalAccountsFunction
            ]
          })
        });
        
        tableResults = {
          ...tableResults,
          functions: 'Created helper functions for table creation'
        };
      } catch (functionError) {
        console.error('❌ Failed to create functions:', functionError);
      }
    }
    
    // Try to create a default account if needed
    let accountCreated = false;
    try {
      // Check if user already has accounts
      const { count, error: countError } = await supabase
        .from('internal_accounts')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId);
      
      if (!countError && (count === 0 || count === null)) {
        // No accounts exist, create a default one
        const { data: account, error: createError } = await supabase
          .from('internal_accounts')
          .insert({
            user_id: userId,
            account_name: 'Default Account',
            account_type: 'checking',
            bank_name: 'Primary Bank',
            chart_account_code: '101',
            is_active: true
          })
          .select()
          .single();
        
        if (!createError && account) {
          accountCreated = true;
          console.log('✅ Created default account');
        } else {
          console.log('❌ Failed to create default account:', createError?.message);
        }
      } else {
        console.log(`ℹ️ User already has ${count} accounts, skipping default account creation`);
      }
    } catch (accountError) {
      console.error('❌ Error checking/creating default account:', accountError);
    }
    
    return NextResponse.json({
      success: true,
      userId: userId ? `${userId.substring(0, 6)}...` : null,
      setup: {
        tables: tableResults,
        defaultAccountCreated: accountCreated
      }
    });
    
  } catch (error) {
    console.error('💥 Database setup API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 