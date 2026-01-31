import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client that properly handles JWT tokens
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Try service key first for admin operations, fall back to anon key
  const key = supabaseServiceKey || supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase keys');
  }
  
  const supabase = createClient(supabaseUrl, key);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Get user from JWT token
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        // Create a new client with the user's JWT for RLS
        const userClient = createClient(supabaseUrl, supabaseAnonKey || key, {
          global: {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        });
        return { supabase: userClient, user };
      }
    } catch (error) {
      console.warn('Failed to verify auth token:', error);
    }
  }
  
  return { supabase, user: null };
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔄 Client switch: Starting client switch...');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('⚠️ No authenticated user for client switch');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ Authenticated user found:', user.email);

    // Get request body
    const { clientId } = await request.json();

    if (!clientId) {
      return NextResponse.json({ error: 'Client ID is required' }, { status: 400 });
    }

    console.log('🔍 Switching to client:', clientId);

    // Verify user has access to this client
    const { data: userClient, error: accessError } = await supabase
      .from('user_clients')
      .select('*')
      .eq('user_id', user.id)
      .eq('client_id', clientId)
      .eq('is_active', true)
      .single();

    if (accessError || !userClient) {
      console.log('❌ Client not found or access denied:', accessError);
      return NextResponse.json({ error: 'Client not found or access denied' }, { status: 403 });
    }

    console.log('✅ User has access to client');

    // Update selected client (upsert)
    const { error: updateError } = await supabase
      .from('user_selected_clients')
      .upsert({
        user_id: user.id,
        client_id: clientId,
        updated_at: new Date().toISOString(),
      });

    if (updateError) {
      console.error('❌ Error updating selected client:', updateError);
      return NextResponse.json({ error: 'Failed to switch client' }, { status: 500 });
    }

    console.log('✅ Selected client updated');

    // Get client details
    const { data: clientData, error: clientError } = await supabase
      .from('clients')
      .select('*')
      .eq('id', clientId)
      .single();

    if (clientError || !clientData) {
      console.error('❌ Error fetching client details:', clientError);
      return NextResponse.json({ error: 'Failed to fetch client details' }, { status: 500 });
    }

    console.log('✅ Client switch completed successfully');

    // Return success response
    return NextResponse.json({
      success: true,
      client: {
        id: clientData.id,
        name: clientData.name,
        industry: clientData.industry,
        business_type: clientData.business_type,
        province: clientData.province,
        is_active: clientData.is_active,
        role: userClient.role,
      },
    });

  } catch (error) {
    console.error('❌ Unexpected error in /api/clients/switch:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Get selected client: Starting...');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('⚠️ No authenticated user for get selected client');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    console.log('✅ Authenticated user found:', user.email);

    // Get user's selected client
    const { data: selectedClient, error: selectedError } = await supabase
      .from('user_selected_clients')
      .select('client_id')
      .eq('user_id', user.id)
      .single();

    if (selectedError && selectedError.code !== 'PGRST116') {
      console.error('❌ Error fetching selected client:', selectedError);
      return NextResponse.json({ error: 'Failed to fetch selected client' }, { status: 500 });
    }

    // If no selected client, get the first available client
    let clientId = selectedClient?.client_id;
    
    if (!clientId) {
      console.log('🔍 No selected client, finding first available...');
      const { data: firstClient, error: firstError } = await supabase
        .from('user_clients')
        .select('client_id')
        .eq('user_id', user.id)
        .eq('is_active', true)
        .limit(1)
        .single();

      if (firstError && firstError.code !== 'PGRST116') {
        console.error('❌ Error fetching first client:', firstError);
        return NextResponse.json({ error: 'Failed to fetch clients' }, { status: 500 });
      }
      
      clientId = firstClient?.client_id;
    }

    if (!clientId) {
      console.log('⚠️ No clients found for user');
      return NextResponse.json({ client: null });
    }

    console.log('✅ Found client:', clientId);

    // Get client details with user role
    const { data: clientWithRole, error: clientError } = await supabase
      .from('clients')
      .select(`
        *,
        user_clients!inner(role)
      `)
      .eq('id', clientId)
      .eq('user_clients.user_id', user.id)
      .single();

    if (clientError || !clientWithRole) {
      console.error('❌ Error fetching client details:', clientError);
      return NextResponse.json({ error: 'Failed to fetch client details' }, { status: 500 });
    }

    console.log('✅ Get selected client completed successfully');

    // Return client data
    return NextResponse.json({
      client: {
        id: clientWithRole.id,
        name: clientWithRole.name,
        industry: clientWithRole.industry,
        business_type: clientWithRole.business_type,
        province: clientWithRole.province,
        is_active: clientWithRole.is_active,
        role: clientWithRole.user_clients[0].role,
      },
    });

  } catch (error) {
    console.error('❌ Unexpected error in /api/clients/switch GET:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 