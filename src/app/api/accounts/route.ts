import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../lib/supabase';

export async function GET(request: NextRequest) {
  // Check for authorization header
  const authHeader = request.headers.get('authorization');
  let userId: string | null = null;
  
  try {
    // Try to get user ID from token if provided
    if (authHeader && authHeader.startsWith('Bearer ')) {
      // Create authenticated client
      const supabase = await getAuthenticatedSupabaseClient();
      
      if (supabase) {
        // Verify token validity
        const { data: { user }, error } = await supabase.auth.getUser();
        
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
          message: 'Please provide a valid authentication token or userId parameter'
        }, { status: 401 });
      }
      
      userId = userIdParam;
    }
    
    // Now we have a userId - get accounts from the database
    const supabase = getSupabaseClient();
    if (!supabase) {
      return NextResponse.json({ error: 'Database unavailable' }, { status: 503 });
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', userId)
      .single();

    if (profileError) {
      console.error('Error loading user profile:', profileError);
      return NextResponse.json({ success: false, error: 'Failed to load user profile' }, { status: 500 });
    }

    if (!profile?.org_id) {
      console.error('User not assigned to organization');
      return NextResponse.json({ success: false, error: 'User not assigned to organization' }, { status: 400 });
    }

    // Get all clients for the user's organization
    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('id, name')
      .eq('organization_id', profile.org_id)
      .eq('status', 'active');

    if (clientsError) {
      return NextResponse.json({ error: 'Failed to load clients' }, { status: 500 });
    }

    // Get all accounts for all clients
    const allAccounts: any[] = [];
    
    for (const client of clients || []) {
      const { data: clientAccounts, error: accountsError } = await supabase
        .from('client_accounts')
        .select('*')
        .eq('client_id', client.id)
        .eq('is_active', true)
        .order('name');

      if (accountsError) {
        console.error(`Error loading accounts for client ${client.id}:`, accountsError);
        continue;
      }

      // Transform database accounts to match expected format
      const transformedAccounts = (clientAccounts || []).map((dbAccount: any) => ({
        id: dbAccount.id,
        userId: userId,
        accountName: dbAccount.name,
        accountType: dbAccount.type,
        bankName: dbAccount.bank_name,
        accountNumberLast4: dbAccount.account_number ? dbAccount.account_number.slice(-4) : undefined,
        accountNumber: dbAccount.account_number,
        chartAccountCode: '101', // Default chart account code
        isActive: dbAccount.is_active,
        createdAt: dbAccount.created_at,
        updatedAt: dbAccount.updated_at,
        displayName: `${dbAccount.name}${dbAccount.bank_name ? ` - ${dbAccount.bank_name}` : ''}${dbAccount.account_number ? ` (****${dbAccount.account_number.slice(-4)})` : ''}`,
        name: dbAccount.name
      }));

      allAccounts.push(...transformedAccounts);
    }

    return NextResponse.json({
      success: true,
      accounts: allAccounts
    });
    
  } catch (error) {
    console.error('Error in accounts API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 