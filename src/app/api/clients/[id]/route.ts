import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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
    console.log('🔍 Get Client API: Starting GET request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Get Client API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }
    console.log('✅ Get Client API: User authenticated:', user.email);

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.log('❌ Get Client API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Use organization_id if available, otherwise fall back to org_id
    const organizationId = profile?.organization_id || profile?.org_id;
    if (!organizationId) {
      console.log('❌ Get Client API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    console.log('🔍 Get Client API: Fetching client with organization_id:', organizationId);

    // Get the specific client
    const { data: client, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', id)
      .eq('organization_id', organizationId)
      .single();

    if (clientError) {
      console.error('❌ Get Client API: Failed to fetch client:', clientError);
      return NextResponse.json({ error: 'Client not found' }, { status: 404 });
    }

    // Get client accounts
    const { data: accounts, error: accountsError } = await supabase
      .from('client_accounts')
      .select('*')
      .eq('client_id', id);

    if (accountsError) {
      console.error('❌ Get Client API: Failed to fetch accounts:', accountsError);
    }

    // Get client files (handle missing table gracefully)
    let files = null;
    let filesError = null;
    try {
      const { data, error } = await supabase
        .from('client_files')
        .select('*')
        .eq('client_id', id);
      files = data;
      filesError = error;
    } catch (error) {
      console.log('⚠️ Get Client API: client_files table may not exist yet');
      files = [];
      filesError = null;
    }

    if (filesError) {
      console.error('❌ Get Client API: Failed to fetch files:', filesError);
    }

    // Get client transactions (handle missing table gracefully)
    let transactions = null;
    let transactionsError = null;
    try {
      const { data, error } = await supabase
        .from('client_transactions')
        .select('*')
        .eq('client_id', id);
      transactions = data;
      transactionsError = error;
    } catch (error) {
      console.log('⚠️ Get Client API: client_transactions table may not exist yet');
      transactions = [];
      transactionsError = null;
    }

    if (transactionsError) {
      console.error('❌ Get Client API: Failed to fetch transactions:', transactionsError);
    }

    // Calculate stats
    const totalFiles = files?.length || 0;
    const totalTransactions = transactions?.length || 0;
    const reconciledTransactions = transactions?.filter(t => t.is_reconciled).length || 0;
    const totalAmount = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
    const lastActivity = files && files.length > 0 
      ? Math.max(...files.map(f => new Date(f.uploaded_at).getTime()))
      : new Date(client.created_at).getTime();
    const reconciliationRate = totalTransactions > 0 ? (reconciledTransactions / totalTransactions) * 100 : 0;

    const clientWithStats = {
      ...client,
      stats: {
        totalFiles,
        totalTransactions,
        reconciledTransactions,
        totalAmount,
        lastActivity: new Date(lastActivity).toISOString(),
        reconciliationRate
      },
      accounts: accounts || []
    };

    console.log('✅ Get Client API: Client fetched successfully');
    return NextResponse.json({ client: clientWithStats });

  } catch (error) {
    console.error('❌ Get Client API: Top-level error:', error);
    return NextResponse.json({ error: 'Failed to fetch client', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('🔍 Update Client API: Starting PUT request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Update Client API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }
    console.log('✅ Update Client API: User authenticated:', user.email);

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Update Client API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    const updateData = await request.json();
    console.log('🔍 Update Client API: Update data:', updateData);

    // Update the client
    const { data: updatedClient, error: updateError } = await supabase
      .from('clients')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .eq('organization_id', profile.org_id)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Update Client API: Failed to update client:', updateError);
      return NextResponse.json({ error: 'Failed to update client', details: updateError.message }, { status: 500 });
    }

    // Get updated stats
    const { data: files } = await supabase
      .from('client_files')
      .select('*')
      .eq('client_id', id);

    const { data: transactions } = await supabase
      .from('client_transactions')
      .select('*')
      .eq('client_id', id);

    const { data: accounts } = await supabase
      .from('client_accounts')
      .select('*')
      .eq('client_id', id);

    // Calculate updated stats
    const totalFiles = files?.length || 0;
    const totalTransactions = transactions?.length || 0;
    const reconciledTransactions = transactions?.filter(t => t.is_reconciled).length || 0;
    const totalAmount = transactions?.reduce((sum, t) => sum + (t.amount || 0), 0) || 0;
    const lastActivity = files && files.length > 0 
      ? Math.max(...files.map(f => new Date(f.uploaded_at).getTime()))
      : new Date(updatedClient.created_at).getTime();
    const reconciliationRate = totalTransactions > 0 ? (reconciledTransactions / totalTransactions) * 100 : 0;

    const clientWithStats = {
      ...updatedClient,
      stats: {
        totalFiles,
        totalTransactions,
        reconciledTransactions,
        totalAmount,
        lastActivity: new Date(lastActivity).toISOString(),
        reconciliationRate
      },
      accounts: accounts || []
    };

    console.log('✅ Update Client API: Client updated successfully');
    return NextResponse.json({ client: clientWithStats });

  } catch (error) {
    console.error('❌ Update Client API: Top-level error:', error);
    return NextResponse.json({ error: 'Failed to update client', details: error instanceof Error ? error.message : 'Unknown error' }, { status: 500 });
  }
} 