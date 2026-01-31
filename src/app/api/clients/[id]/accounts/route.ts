import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) { throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL'); }
  
  // Use anon key for JWT verification
  const anonKey = supabaseAnonKey;
  if (!anonKey) { throw new Error('Missing Supabase anon key'); }
  const anonSupabase = createClient(supabaseUrl, anonKey);
  
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    
    try {
      const { data: { user }, error } = await anonSupabase.auth.getUser(token);
      if (!error && user) {
        // Use service role key for database operations (bypasses RLS)
        const serviceKey = supabaseServiceKey;
        if (!serviceKey) { throw new Error('Missing Supabase service role key'); }
        const serviceSupabase = createClient(supabaseUrl, serviceKey);
        return { supabase: serviceSupabase, user };
      }
    } catch (error) { console.error('Failed to verify auth token:', error); }
  }
  return { supabase: anonSupabase, user: null };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('🔍 Get Accounts API: Starting GET request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Get Accounts API: No authenticated user');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    console.log('✅ Get Accounts API: User authenticated:', user.email);

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.log('❌ Get Accounts API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Use organization_id if available, otherwise fall back to org_id
    const organizationId = profile?.organization_id || profile?.org_id;
    if (!organizationId) {
      console.log('❌ Get Accounts API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Get accounts for the client
    const { data: accounts, error: accountsError } = await supabase
      .from('client_accounts')
      .select(`
        *,
        client_transactions (
          id,
          date,
          description,
          amount,
          type,
          category,
          reference,
          is_reconciled,
          reconciled_at,
          notes
        )
      `)
      .eq('client_id', id)
      .eq('is_active', true)
      .order('created_at', { ascending: false });

    if (accountsError) {
      console.error('❌ Get Accounts API: Failed to fetch accounts:', accountsError);
      return NextResponse.json({ error: 'Failed to fetch accounts' }, { status: 500 });
    }

    // Calculate account statistics
    const accountsWithStats = accounts?.map(account => {
      const transactions = account.client_transactions || [];
      const totalTransactions = transactions.length;
      const reconciledTransactions = transactions.filter((t: any) => t.is_reconciled).length;
      const pendingTransactions = totalTransactions - reconciledTransactions;
      
      return {
        ...account,
        stats: {
          totalTransactions,
          reconciledTransactions,
          pendingTransactions,
          lastActivity: transactions.length > 0 ? 
            new Date(Math.max(...transactions.map((t: any) => new Date(t.date).getTime()))).toISOString() : 
            null
        }
      };
    });

    console.log('✅ Get Accounts API: Success - Returning accounts:', accountsWithStats?.length);
    return NextResponse.json({ accounts: accountsWithStats });

  } catch (error) {
    console.error('❌ Get Accounts API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    console.log('🔍 Create Account API: Starting POST request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Create Account API: No authenticated user');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    console.log('✅ Create Account API: User authenticated:', user.email);

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.log('❌ Create Account API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Use organization_id if available, otherwise fall back to org_id
    const organizationId = profile?.organization_id || profile?.org_id;
    if (!organizationId) {
      console.log('❌ Create Account API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Verify client belongs to user's organization
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('id')
      .eq('id', id)
      .eq('organization_id', organizationId)
      .single();

    if (clientError || !client) {
      console.log('❌ Create Account API: Client not found or access denied');
      return NextResponse.json({ error: 'Client not found or access denied' }, { status: 403 });
    }

    // Create the account
    const { data: account, error: createError } = await supabase
      .from('client_accounts')
      .insert({
        client_id: id,
        name: body.name,
        type: body.type,
        bank_name: body.bank_name,
        account_number: body.account_number,
        balance: body.balance || 0,
        currency: body.currency || 'CAD',
        is_active: true
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ Create Account API: Failed to create account:', createError);
      return NextResponse.json({ error: 'Failed to create account' }, { status: 500 });
    }

    console.log('✅ Create Account API: Success - Account created:', account.id);
    return NextResponse.json({ account });

  } catch (error) {
    console.error('❌ Create Account API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 