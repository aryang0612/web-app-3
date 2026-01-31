import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('🔍 Stats API - Supabase keys check:', {
    hasUrl: !!supabaseUrl,
    hasServiceKey: !!supabaseServiceKey,
    hasAnonKey: !!supabaseAnonKey,
    serviceKeyLength: supabaseServiceKey?.length || 0,
    anonKeyLength: supabaseAnonKey?.length || 0
  });
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Always use service key for admin operations
  const key = supabaseServiceKey || supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase keys');
  }
  
  console.log('🔍 Stats API - Using key type:', supabaseServiceKey ? 'service' : 'anon');
  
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

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Stats API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Stats API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Stats API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Stats API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Stats API: Admin access confirmed');

    // Get total users
    const { count: totalUsers, error: totalError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true });

    if (totalError) {
      console.error('❌ Stats API: Failed to get total users:', totalError);
    }

    // Get pending users
    const { count: pendingUsers, error: pendingError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'pending');

    if (pendingError) {
      console.error('❌ Stats API: Failed to get pending users:', pendingError);
    }

    // Get active users
    const { count: activeUsers, error: activeError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active');

    if (activeError) {
      console.error('❌ Stats API: Failed to get active users:', activeError);
    }

    // Get total organizations
    const { count: totalOrganizations, error: orgError } = await supabase
      .from('organizations')
      .select('*', { count: 'exact', head: true });

    if (orgError) {
      console.error('❌ Stats API: Failed to get organizations:', orgError);
    }

    // Get recent approvals (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const { count: recentApprovals, error: recentError } = await supabase
      .from('profiles')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'active')
      .gte('approved_at', sevenDaysAgo.toISOString());

    if (recentError) {
      console.error('❌ Stats API: Failed to get recent approvals:', recentError);
    }

    const stats = {
      totalUsers: totalUsers || 0,
      pendingUsers: pendingUsers || 0,
      activeUsers: activeUsers || 0,
      totalOrganizations: totalOrganizations || 0,
      recentApprovals: recentApprovals || 0,
    };

    console.log('✅ Stats API: Returning stats:', stats);
    return NextResponse.json(stats);
  } catch (error) {
    console.error('❌ Stats API error:', error);
    return NextResponse.json(
      { error: 'Failed to load admin stats' },
      { status: 500 }
    );
  }
} 