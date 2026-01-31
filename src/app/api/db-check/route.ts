import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../lib/supabase';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Database check API: Starting schema check');
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const checkAccountId = searchParams.get('accountId');
    
    // Get authenticated user
    let authenticatedUserId = '';
    let userEmail = '';
    
    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      
      if (!authError && user) {
        authenticatedUserId = user.id;
        userEmail = user.email || '';
        console.log('✅ Authenticated via token:', userEmail);
      } else if (userId) {
        // Fallback to userId from query if provided
        authenticatedUserId = userId;
        console.log('⚠️ Using provided userId as fallback authentication');
      } else {
        console.log('❌ Authentication failed:', authError?.message);
      }
    } catch (authError) {
      console.log('❌ Authentication error:', authError);
    }
    
    // Check if tables exist
    const tableResults: Record<string, boolean | string> = {};
    const tableNames = ['internal_accounts', 'file_to_account_mapping', 'transactions'];
    
    for (const table of tableNames) {
      try {
        // Try to get a single row from the table
        const { data, error } = await supabase
          .from(table)
          .select('id')
          .limit(1);
          
        if (error) {
          if (error.code === '42P01') {
            tableResults[table] = false; // Table doesn't exist
          } else {
            tableResults[table] = `Error: ${error.message}`; // Other error
          }
        } else {
          tableResults[table] = true; // Table exists
        }
      } catch (error) {
        tableResults[table] = `Exception: ${error instanceof Error ? error.message : 'Unknown error'}`;
      }
    }
    
    // Check account if accountId provided
    let accountInfo = null;
    if (checkAccountId && authenticatedUserId) {
      try {
        // First check if account exists for the user
        const { data: userAccount, error: userAccountError } = await supabase
          .from('internal_accounts')
          .select('*')
          .eq('id', checkAccountId)
          .eq('user_id', authenticatedUserId)
          .single();
          
        if (userAccountError) {
          // Check if account exists at all
          const { data: anyAccount, error: anyAccountError } = await supabase
            .from('internal_accounts')
            .select('id, user_id, account_name')
            .eq('id', checkAccountId)
            .single();
            
          if (anyAccountError) {
            accountInfo = { exists: false, error: anyAccountError.message };
          } else {
            accountInfo = { 
              exists: true, 
              belongsToUser: false,
              ownerId: anyAccount.user_id,
              ownerIdMatches: anyAccount.user_id === authenticatedUserId,
              name: anyAccount.account_name
            };
          }
        } else {
          accountInfo = { 
            exists: true, 
            belongsToUser: true,
            name: userAccount.account_name
          };
        }
      } catch (error) {
        accountInfo = { error: error instanceof Error ? error.message : 'Unknown error' };
      }
    }
    
    // Get user accounts count
    let userAccountsCount = 0;
    if (authenticatedUserId) {
      try {
        const { count, error } = await supabase
          .from('internal_accounts')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', authenticatedUserId);
          
        if (!error) {
          userAccountsCount = count || 0;
        }
      } catch (error) {
        console.error('Error counting user accounts:', error);
      }
    }
    
    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      auth: {
        authenticated: !!authenticatedUserId,
        userId: authenticatedUserId ? `${authenticatedUserId.substring(0, 6)}...` : null,
        email: userEmail ? `${userEmail.split('@')[0]}@...` : null
      },
      database: {
        tables: tableResults,
        userAccountsCount
      },
      accountCheck: accountInfo
    });
    
  } catch (error) {
    console.error('💥 Database check API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 