import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('🔍 createSupabaseServerClient: Starting...');
  console.log('🔍 createSupabaseServerClient: Supabase URL present:', !!supabaseUrl);
  console.log('🔍 createSupabaseServerClient: Service key present:', !!supabaseServiceKey);
  console.log('🔍 createSupabaseServerClient: Anon key present:', !!supabaseAnonKey);
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Use anon key for JWT verification
  const anonKey = supabaseAnonKey;
  if (!anonKey) {
    throw new Error('Missing Supabase anon key');
  }
  
  const anonSupabase = createClient(supabaseUrl, anonKey);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  
  console.log('🔍 createSupabaseServerClient: Auth header present:', !!authHeader);
  console.log('🔍 createSupabaseServerClient: Auth header starts with Bearer:', authHeader?.startsWith('Bearer '));
  
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    console.log('🔍 createSupabaseServerClient: Token extracted, length:', token.length);
    

    
    try {
      console.log('🔍 createSupabaseServerClient: Calling supabase.auth.getUser...');
      // Get user from JWT token using anon key
      const { data: { user }, error } = await anonSupabase.auth.getUser(token);
      
      console.log('🔍 createSupabaseServerClient: getUser result - error:', !!error);
      console.log('🔍 createSupabaseServerClient: getUser result - user:', !!user);
      
      if (!error && user) {
        console.log('✅ createSupabaseServerClient: User authenticated successfully:', user.email);
        // Use service role key for database operations (bypasses RLS)
        const serviceKey = supabaseServiceKey;
        if (!serviceKey) {
          throw new Error('Missing Supabase service role key');
        }
        const serviceSupabase = createClient(supabaseUrl, serviceKey);
        return { supabase: serviceSupabase, user };
      } else {
        console.log('❌ createSupabaseServerClient: Auth error:', error);
      }
    } catch (error) {
      console.error('❌ createSupabaseServerClient: Auth error:', error);
    }
  }
  
  console.log('❌ createSupabaseServerClient: No user or error occurred');
  console.log('🔍 createSupabaseServerClient: Returning null user');
  return { supabase: anonSupabase, user: null };
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Clients List API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Clients List API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Clients List API: User authenticated:', user.email);

    // Note: Removed mock clients for aryan@ledgrly.ai to allow real database fetching

    // For non-admin users, try to access database
    console.log('🔍 Step 1: Getting user profile...');
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.error('❌ Step 1 failed - Profile error:', profileError);
      return NextResponse.json(
        { error: 'Failed to get user profile', details: profileError.message },
        { status: 500 }
      );
    }

    // Use organization_id if available, otherwise fall back to org_id
    const organizationId = userProfile?.organization_id || userProfile?.org_id;
    if (!organizationId) {
      console.log('❌ Step 1 failed - User not assigned to organization');
      return NextResponse.json(
        { error: 'User not assigned to organization' },
        { status: 403 }
      );
    }

    console.log('✅ Step 1 passed - User organization:', organizationId);

    // Step 2: Test basic table access
    console.log('🔍 Step 2: Testing basic table access...');
    const { data: tableTest, error: tableError } = await supabase
      .from('clients')
      .select('id')
      .limit(1);

    if (tableError) {
      console.error('❌ Step 2 failed - Table access error:', tableError);
      return NextResponse.json(
        { error: 'Cannot access clients table', details: tableError.message },
        { status: 500 }
      );
    }

    console.log('✅ Step 2 passed - Table access successful');

    // Step 3: Get clients for the user's organization (simple query)
    console.log('🔍 Step 3: Getting clients for organization...');
    const { data: clients, error: clientsError } = await supabase
      .from('clients')
      .select('id, name, email, status, created_at')
      .eq('organization_id', organizationId)
      .order('created_at', { ascending: false });

    if (clientsError) {
      console.error('❌ Step 3 failed - Clients query error:', clientsError);
      return NextResponse.json(
        { error: 'Failed to fetch clients', details: clientsError.message },
        { status: 500 }
      );
    }

    console.log('✅ Step 3 passed - Found clients:', clients?.length || 0);

    // Step 4: Transform data
    console.log('🔍 Step 4: Transforming data...');
    const clientsWithStats = clients?.map(client => ({
      id: client.id,
      name: client.name,
      email: client.email,
      status: client.status,
      created_at: client.created_at,
      stats: {
        totalFiles: 0,
        totalTransactions: 0,
        reconciledTransactions: 0,
        totalAmount: 0,
        lastActivity: client.created_at,
        reconciliationRate: 0
      },
      accounts: []
    })) || [];

    console.log('✅ Step 4 passed - Transformed clients:', clientsWithStats.length);
    console.log('✅ Clients List API: Success - Returning clients');
    
    return NextResponse.json({
      success: true,
      clients: clientsWithStats
    });

  } catch (error) {
    console.error('❌ Clients List API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch clients', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 