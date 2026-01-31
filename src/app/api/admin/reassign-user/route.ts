import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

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
    console.log('🔍 Reassign User API: Starting POST request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Reassign User API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Reassign User API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Reassign User API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Reassign User API: Admin access confirmed');

    const { userId, orgId } = await request.json();

    if (!userId || !orgId) {
      return NextResponse.json(
        { error: 'User ID and Organization ID are required' },
        { status: 400 }
      );
    }

    console.log('🔍 Reassign User API: Reassigning user', userId, 'to org', orgId);

    // Update user's organization
    const { data: updatedProfile, error: updateError } = await supabase
      .from('profiles')
      .update({
        org_id: orgId,
        approved_by: user.id,
        approved_at: new Date().toISOString()
      })
      .eq('user_id', userId)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Reassign User API: Failed to update profile:', updateError);
      return NextResponse.json(
        { error: 'Failed to reassign user', details: updateError.message },
        { status: 500 }
      );
    }

    // Remove old membership if exists
    await supabase
      .from('user_organization_memberships')
      .delete()
      .eq('user_id', userId);

    // Create new membership
    const { data: newMembership, error: membershipError } = await supabase
      .from('user_organization_memberships')
      .insert({
        user_id: userId,
        organization_id: orgId,
        role: 'member'
      })
      .select()
      .single();

    if (membershipError) {
      console.error('❌ Reassign User API: Failed to create membership:', membershipError);
      return NextResponse.json(
        { error: 'Failed to create membership', details: membershipError.message },
        { status: 500 }
      );
    }

    console.log('✅ Reassign User API: User reassigned successfully');
    return NextResponse.json({
      success: true,
      message: 'User reassigned successfully',
      user: updatedProfile,
      membership: newMembership
    });

  } catch (error) {
    console.error('❌ Reassign User API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Reassignment failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 