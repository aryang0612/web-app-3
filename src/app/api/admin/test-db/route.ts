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
    console.log('🔍 Test DB API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Test DB API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Test DB API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Test DB API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Test DB API: Admin access confirmed');

    // Test 1: Check profiles table
    console.log('🔍 Test DB API: Checking profiles table...');
    const { data: profiles, error: profilesError } = await supabase
      .from('profiles')
      .select('id, user_id, full_name, status, org_id')
      .limit(5);

    if (profilesError) {
      console.error('❌ Test DB API: Profiles table error:', profilesError);
      return NextResponse.json({
        error: 'Profiles table error',
        details: profilesError.message,
        code: profilesError.code
      }, { status: 500 });
    }

    console.log('✅ Test DB API: Profiles table accessible, found:', profiles?.length || 0);

    // Test 2: Check organizations table
    console.log('🔍 Test DB API: Checking organizations table...');
    const { data: organizations, error: orgsError } = await supabase
      .from('organizations')
      .select('id, name')
      .limit(5);

    if (orgsError) {
      console.error('❌ Test DB API: Organizations table error:', orgsError);
      return NextResponse.json({
        error: 'Organizations table error',
        details: orgsError.message,
        code: orgsError.code
      }, { status: 500 });
    }

    console.log('✅ Test DB API: Organizations table accessible, found:', organizations?.length || 0);

    // Test 3: Check auth users
    console.log('🔍 Test DB API: Checking auth users...');
    const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
    
    if (authError) {
      console.error('❌ Test DB API: Auth users error:', authError);
      return NextResponse.json({
        error: 'Auth users error',
        details: authError.message,
        code: authError.code
      }, { status: 500 });
    }

    console.log('✅ Test DB API: Auth users accessible, found:', authUsers.users?.length || 0);

    // Return test results
    return NextResponse.json({
      success: true,
      tests: {
        profiles: {
          count: profiles?.length || 0,
          sample: profiles?.[0] || null,
          hasStatus: profiles?.[0]?.status !== undefined,
          hasOrgId: profiles?.[0]?.org_id !== undefined
        },
        organizations: {
          count: organizations?.length || 0,
          sample: organizations?.[0] || null
        },
        authUsers: {
          count: authUsers.users?.length || 0,
          sample: authUsers.users?.[0]?.email || null
        }
      }
    });

  } catch (error) {
    console.error('❌ Test DB API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Database test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 