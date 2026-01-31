import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Always use service key for admin operations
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
      // Get user from JWT token using service key
      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      if (!error && user) {
        // Return the service key client for admin operations
        return { supabase, user };
      }
    } catch (error) {
      console.error('Failed to verify auth token:', error);
    }
  }
  
  return { supabase, user: null };
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Auto-approve API: Starting POST request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Auto-approve API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Auto-approve API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Auto-approve API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Auto-approve API: Admin access confirmed');

    // Step 1: Create default organization if it doesn't exist
    const { data: defaultOrg, error: orgError } = await supabase
      .from('organizations')
      .upsert(
        { name: 'Default Organization', industry: 'Technology', province: 'ON' },
        { onConflict: 'name' }
      )
      .select()
      .single();

    if (orgError) {
      console.error('❌ Auto-approve API: Failed to create default org:', orgError);
      return NextResponse.json(
        { error: 'Failed to create default organization', details: orgError.message },
        { status: 500 }
      );
    }

    console.log('✅ Auto-approve API: Default organization ready:', defaultOrg.id);

    // Step 2: Get admin user ID (try admin operation, fallback to current user)
    let adminUserId = user.id; // Default to current user
    
    try {
      const { data: adminUser } = await supabase.auth.admin.listUsers();
      const foundAdminUser = adminUser.users.find(u => u.email === 'aryan@ledgrly.ai');
      if (foundAdminUser) {
        adminUserId = foundAdminUser.id;
      }
    } catch (error) {
      console.error('❌ Auto-approve API: Admin operation failed:', error);
      console.log('⚠️ Using current user ID as admin user ID');
    }

    console.log('✅ Auto-approve API: Using admin user ID:', adminUserId);

    // Step 3: Update all existing profiles to approved
    const { data: updatedProfiles, error: updateError } = await supabase
      .from('profiles')
      .update({
        status: 'active',
        org_id: defaultOrg.id,
        approved_by: adminUserId,
        approved_at: new Date().toISOString()
      })
      .eq('status', 'pending')
      .select();

    if (updateError) {
      console.error('❌ Auto-approve API: Failed to update profiles:', updateError);
      return NextResponse.json(
        { error: 'Failed to approve users', details: updateError.message },
        { status: 500 }
      );
    }

    console.log('✅ Auto-approve API: Updated profiles:', updatedProfiles?.length || 0);

    // Step 4: Create memberships for all approved users
    const { data: approvedUsers } = await supabase
      .from('profiles')
      .select('user_id')
      .eq('status', 'active')
      .eq('org_id', defaultOrg.id);

    if (approvedUsers && approvedUsers.length > 0) {
      const memberships = approvedUsers.map(profile => ({
        user_id: profile.user_id,
        organization_id: defaultOrg.id,
        role: 'member'
      }));

      const { data: createdMemberships, error: membershipError } = await supabase
        .from('user_organization_memberships')
        .upsert(memberships, { onConflict: 'user_id,organization_id' })
        .select();

      if (membershipError) {
        console.error('❌ Auto-approve API: Failed to create memberships:', membershipError);
        return NextResponse.json(
          { error: 'Failed to create memberships', details: membershipError.message },
          { status: 500 }
        );
      }

      console.log('✅ Auto-approve API: Created memberships:', createdMemberships?.length || 0);
    }

    // Step 5: Get final counts
    const { count: totalUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    const { count: activeUsers } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    console.log('✅ Auto-approve API: Auto-approval complete');
    return NextResponse.json({
      success: true,
      message: 'All existing users have been auto-approved',
      stats: {
        totalUsers,
        activeUsers,
        defaultOrganization: defaultOrg.name,
        defaultOrgId: defaultOrg.id
      }
    });

  } catch (error) {
    console.error('❌ Auto-approve API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Auto-approval failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 