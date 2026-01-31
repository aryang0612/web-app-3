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
      console.error('Failed to verify auth token:', error);
    }
  }
  
  return { supabase, user: null };
}

export async function POST(request: NextRequest) {
  try {
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { userId, orgId } = await request.json();

    if (!userId || !orgId) {
      return NextResponse.json(
        { error: 'User ID and Organization ID are required' },
        { status: 400 }
      );
    }

    // Verify the organization exists
    const { data: organization, error: orgError } = await supabase
      .from('organizations')
      .select('id, name')
      .eq('id', orgId)
      .single();

    if (orgError || !organization) {
      return NextResponse.json(
        { error: 'Organization not found' },
        { status: 404 }
      );
    }

    // Update user profile to approved status
    const { error: updateError } = await supabase
      .from('profiles')
      .update({
        status: 'active',
        org_id: orgId,
        approved_by: user.id,
        approved_at: new Date().toISOString()
      })
      .eq('user_id', userId);

    if (updateError) {
      console.error('Failed to update user profile:', updateError);
      return NextResponse.json(
        { error: 'Failed to approve user' },
        { status: 500 }
      );
    }

    // Create organization membership
    const { error: membershipError } = await supabase
      .from('user_organization_memberships')
      .insert({
        user_id: userId,
        organization_id: orgId,
        role: 'member'
      });

    if (membershipError) {
      console.error('Failed to create organization membership:', membershipError);
      // Don't fail the entire operation if membership creation fails
      // The trigger should handle this automatically
    }

    // Get the updated profile for response
    const { data: updatedProfile, error: profileError } = await supabase
      .from('profiles')
      .select(`
        id,
        user_id,
        full_name,
        business_name,
        status,
        org_id,
        approved_at
      `)
      .eq('user_id', userId)
      .single();

    if (profileError) {
      console.error('Failed to fetch updated profile:', profileError);
    }

    return NextResponse.json({
      success: true,
      message: `User approved and assigned to ${organization.name}`,
      profile: updatedProfile
    });
  } catch (error) {
    console.error('Approve user error:', error);
    return NextResponse.json(
      { error: 'Failed to approve user' },
      { status: 500 }
    );
  }
} 