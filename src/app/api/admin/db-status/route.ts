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
      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      if (!error && user) {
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

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 DB Status API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ DB Status API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ DB Status API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ DB Status API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ DB Status API: Admin access confirmed');

    const status = {
      profiles: { exists: false, error: null as string | null, count: 0 },
      organizations: { exists: false, error: null as string | null, count: 0 },
      memberships: { exists: false, error: null as string | null, count: 0 },
      authUsers: { accessible: false, error: null as string | null, count: 0 }
    };

    // Test profiles table
    try {
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id')
        .limit(1);
      
      if (error) {
        status.profiles.error = error.message;
      } else {
        status.profiles.exists = true;
        // Get count
        const { count } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });
        status.profiles.count = count || 0;
      }
    } catch (err) {
      status.profiles.error = err instanceof Error ? err.message : 'Unknown error';
    }

    // Test organizations table
    try {
      const { data: orgs, error } = await supabase
        .from('organizations')
        .select('id')
        .limit(1);
      
      if (error) {
        status.organizations.error = error.message;
      } else {
        status.organizations.exists = true;
        // Get count
        const { count } = await supabase
          .from('organizations')
          .select('*', { count: 'exact', head: true });
        status.organizations.count = count || 0;
      }
    } catch (err) {
      status.organizations.error = err instanceof Error ? err.message : 'Unknown error';
    }

    // Test memberships table
    try {
      const { data: memberships, error } = await supabase
        .from('user_organization_memberships')
        .select('id')
        .limit(1);
      
      if (error) {
        status.memberships.error = error.message;
      } else {
        status.memberships.exists = true;
        // Get count
        const { count } = await supabase
          .from('user_organization_memberships')
          .select('*', { count: 'exact', head: true });
        status.memberships.count = count || 0;
      }
    } catch (err) {
      status.memberships.error = err instanceof Error ? err.message : 'Unknown error';
    }

    // Test auth users
    try {
      const { data: authUsers, error } = await supabase.auth.admin.listUsers();
      
      if (error) {
        status.authUsers.error = error.message;
      } else {
        status.authUsers.accessible = true;
        status.authUsers.count = authUsers.users?.length || 0;
      }
    } catch (err) {
      status.authUsers.error = err instanceof Error ? err.message : 'Unknown error';
    }

    console.log('✅ DB Status API: Status check complete');
    return NextResponse.json({ status });

  } catch (error) {
    console.error('❌ DB Status API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Database status check failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 