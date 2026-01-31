import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function createSupabaseServerClient(request: NextRequest) {
  console.log('🔍 createSupabaseServerClient: Starting...');
  
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('🔍 createSupabaseServerClient: Environment check:', {
    hasUrl: !!supabaseUrl,
    hasServiceKey: !!supabaseServiceKey,
    hasAnonKey: !!supabaseAnonKey
  });
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Use service role key for server-side operations
  const key = supabaseServiceKey || supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase keys');
  }
  
  console.log('🔍 createSupabaseServerClient: Creating Supabase client with service role key...');
  const supabase = createClient(supabaseUrl, key);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  console.log('🔍 createSupabaseServerClient: Auth header present:', !!authHeader);
  
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    console.log('🔍 createSupabaseServerClient: Token extracted, length:', token.length);
    
    try {
      // Get user from token
      console.log('🔍 createSupabaseServerClient: Calling supabase.auth.getUser...');
      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      console.log('🔍 createSupabaseServerClient: getUser result:', {
        hasError: !!error,
        hasUser: !!user,
        userEmail: user?.email
      });
      
      if (!error && user) {
        console.log('✅ createSupabaseServerClient: User authenticated successfully');
        return { supabase, user };
      } else {
        console.error('❌ createSupabaseServerClient: Auth error:', error);
      }
    } catch (error) {
      console.error('❌ createSupabaseServerClient: Failed to verify auth token:', error);
    }
  } else {
    console.log('❌ createSupabaseServerClient: No valid auth header found');
  }
  
  console.log('🔍 createSupabaseServerClient: Returning null user');
  return { supabase, user: null };
}

export async function POST(request: NextRequest) {
  console.log('🚀 Client Create API: ENDPOINT CALLED');
  console.log('🚀 Client Create API: Request method:', request.method);
  console.log('🚀 Client Create API: Request URL:', request.url);
  
  // Log all headers for debugging
  const headers: Record<string, string> = {};
  request.headers.forEach((value, key) => {
    headers[key] = value;
  });
  console.log('🚀 Client Create API: Request headers:', headers);
  
  // Global error handler
  process.on('unhandledRejection', (reason, promise) => {
    console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  });
  
  process.on('uncaughtException', (error) => {
    console.error('💥 Uncaught Exception:', error);
  });
  
  try {
    console.log('🔍 Client Create API: Starting POST request');
    
    // Debug environment variables
    console.log('🔍 Client Create API: Environment check:', {
      NODE_ENV: process.env.NODE_ENV,
      NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL ? 'present' : 'missing',
      SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY ? 'present' : 'missing',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ? 'present' : 'missing'
    });
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    console.log('🔍 Client Create API: Supabase client created');
    
    if (!user) {
      console.log('❌ Client Create API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Client Create API: User authenticated:', user.email);

    // Test database connection
    console.log('🔍 Testing database connection...');
    const { data: testData, error: testError } = await supabase
      .from('profiles')
      .select('id')
      .limit(1);

    if (testError) {
      console.error('❌ Database connection test failed:', testError);
      return NextResponse.json(
        { error: 'Database connection failed', details: testError.message },
        { status: 500 }
      );
      }

    console.log('✅ Database connection test passed');

    // Test clients table access
    console.log('🔍 Testing clients table access...');
    const { data: clientsTest, error: clientsTestError } = await supabase
      .from('clients')
      .select('id')
      .limit(1);

    if (clientsTestError) {
      console.error('❌ Clients table access test failed:', clientsTestError);
      return NextResponse.json(
        { error: 'Cannot access clients table', details: clientsTestError.message },
        { status: 500 }
      );
    }

    console.log('✅ Clients table access test passed');

    // Step 2: Get user's organization
    console.log('🔍 Step 2: Getting user profile...');
    const { data: userProfile, error: profileError } = await supabase
      .from('profiles')
      .select('organization_id, org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError) {
      console.error('❌ Step 2 failed - Profile error:', profileError);
      return NextResponse.json(
        { error: 'Failed to get user profile', details: profileError.message },
        { status: 500 }
      );
    }

    // Use organization_id if available, otherwise fall back to org_id
    const organizationId = userProfile?.organization_id || userProfile?.org_id;
    if (!organizationId) {
      console.log('❌ Step 2 failed - User not assigned to organization');
      return NextResponse.json(
        { error: 'User not assigned to organization' },
        { status: 403 }
      );
    }

    console.log('✅ Step 2 passed - User organization:', organizationId);

    // Step 3: Parse request body
    console.log('🔍 Step 3: Parsing request body...');
    let requestBody;
    try {
      const bodyText = await request.text();
      console.log('🔍 Step 3: Raw body text length:', bodyText.length);
      console.log('🔍 Step 3: Raw body text preview:', bodyText.substring(0, 200));
      
      requestBody = JSON.parse(bodyText);
      console.log('🔍 Step 3: Parsed request body:', requestBody);
    } catch (parseError) {
      console.error('❌ Step 3: Failed to parse request body:', parseError);
      return NextResponse.json(
        { error: 'Invalid request body', details: parseError instanceof Error ? parseError.message : 'Unknown error' },
        { status: 400 }
      );
    }

    // Step 4: Create client
    console.log('🔍 Step 4: Creating client...');
    console.log('🔍 Step 4: Client data to insert:', {
      organization_id: organizationId,
      name: requestBody.name,
      email: requestBody.email,
      phone: requestBody.phone,
      website: requestBody.website,
      address: requestBody.address,
      city: requestBody.city,
      postal_code: requestBody.postal_code,
      industry: requestBody.industry,
      business_type: requestBody.business_type,
      province: requestBody.province,
      fiscal_year_end: requestBody.fiscal_year_end,
      tax_id: requestBody.tax_id,
      gst_number: requestBody.gst_number,
      hst_number: requestBody.hst_number,
      pst_number: requestBody.pst_number,
      primary_bank: requestBody.primary_bank,
      account_number: requestBody.account_number,
      routing_number: requestBody.routing_number,
      notes: requestBody.notes,
      contact_person: requestBody.contact_person,
      contact_phone: requestBody.contact_phone,
      contact_email: requestBody.contact_email,
      auto_reconciliation: requestBody.auto_reconciliation,
      email_notifications: requestBody.email_notifications,
      monthly_reports: requestBody.monthly_reports,
      quarterly_reports: requestBody.quarterly_reports,
      annual_reports: requestBody.annual_reports,
      status: 'active'
    });

    console.log('🔍 Client Create API: Using organization ID:', organizationId);
    console.log('🔍 Client Create API: Organization ID type:', typeof organizationId);
    
    const { data: newClient, error: createError } = await supabase
      .from('clients')
      .insert({
        organization_id: organizationId,
        name: requestBody.name || 'New Client',
        email: requestBody.email || null,
        phone: requestBody.phone || null,
        website: requestBody.website || null,
        address: requestBody.address || null,
        city: requestBody.city || null,
        postal_code: requestBody.postal_code || null,
        industry: requestBody.industry || null,
        business_type: requestBody.business_type || null,
        province: requestBody.province || null,
        fiscal_year_end: requestBody.fiscal_year_end || null,
        tax_id: requestBody.tax_id || null,
        gst_number: requestBody.gst_number || null,
        hst_number: requestBody.hst_number || null,
        pst_number: requestBody.pst_number || null,
        primary_bank: requestBody.primary_bank || null,
        account_number: requestBody.account_number || null,
        routing_number: requestBody.routing_number || null,
        notes: requestBody.notes || null,
        contact_person: requestBody.contact_person || null,
        contact_phone: requestBody.contact_phone || null,
        contact_email: requestBody.contact_email || null,
        auto_reconciliation: requestBody.auto_reconciliation ?? true,
        email_notifications: requestBody.email_notifications ?? true,
        monthly_reports: requestBody.monthly_reports ?? true,
        quarterly_reports: requestBody.quarterly_reports ?? false,
        annual_reports: requestBody.annual_reports ?? true,
        created_by: user.id,
        status: 'active'
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ Step 4 failed - Failed to create client:', createError);
      console.error('❌ Step 4 failed - Error details:', {
        message: createError.message,
        details: createError.details,
        hint: createError.hint,
        code: createError.code
      });
      return NextResponse.json(
        { error: 'Failed to create client', details: createError.message },
        { status: 500 }
      );
    }

    console.log('✅ Step 4 passed - Client created successfully:', newClient.id);

    // Step 5: Create user assignment
    console.log('🔍 Step 5: Creating user assignment...');
    const { error: assignmentError } = await supabase
      .from('client_user_assignments')
      .insert({
        client_id: newClient.id,
        user_id: user.id,
        role: 'owner',
        assigned_by: user.id
      });

    if (assignmentError) {
      console.error('❌ Step 5 failed - Failed to create user assignment:', assignmentError);
      // Try to rollback by deleting the client
      await supabase.from('clients').delete().eq('id', newClient.id);
      return NextResponse.json(
        { error: 'Failed to create client assignment', details: assignmentError.message },
        { status: 500 }
      );
    }

    console.log('✅ Step 5 passed - User assignment created');

    // Step 6: Return success response
    console.log('🔍 Step 6: Returning success response...');
    const responseData = {
      success: true,
      client: {
        id: newClient.id,
        name: newClient.name,
        email: newClient.email,
        phone: newClient.phone,
        website: newClient.website,
        address: newClient.address,
        city: newClient.city,
        postal_code: newClient.postal_code,
        industry: newClient.industry,
        business_type: newClient.business_type,
        province: newClient.province,
        fiscal_year_end: newClient.fiscal_year_end,
        tax_id: newClient.tax_id,
        gst_number: newClient.gst_number,
        hst_number: newClient.hst_number,
        pst_number: newClient.pst_number,
        primary_bank: newClient.primary_bank,
        account_number: newClient.account_number,
        routing_number: newClient.routing_number,
        notes: newClient.notes,
        contact_person: newClient.contact_person,
        contact_phone: newClient.contact_phone,
        contact_email: newClient.contact_email,
        auto_reconciliation: newClient.auto_reconciliation,
        email_notifications: newClient.email_notifications,
        monthly_reports: newClient.monthly_reports,
        quarterly_reports: newClient.quarterly_reports,
        annual_reports: newClient.annual_reports,
        status: newClient.status,
        created_at: newClient.created_at,
        updated_at: newClient.updated_at,
        stats: {
          totalFiles: 0,
          totalTransactions: 0,
          reconciledTransactions: 0,
          totalAmount: 0,
          lastActivity: newClient.created_at,
          reconciliationRate: 0
        },
        accounts: []
      }
    };

    console.log('✅ Step 5 passed - Returning response');
    return NextResponse.json(responseData);

  } catch (error) {
    console.error('💥 Client Create API: UNHANDLED ERROR:', error);
    console.error('💥 Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined
      },
      { status: 500 }
    );
  }
} 