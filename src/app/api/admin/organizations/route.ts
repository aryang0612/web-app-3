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

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Organizations API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Organizations API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Organizations API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Organizations API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Organizations API: Admin access confirmed');

    // First, check if organizations table exists
    try {
      const { data: tableCheck, error: tableError } = await supabase
        .from('organizations')
        .select('id')
        .limit(1);

      if (tableError) {
        console.error('❌ Organizations API: Table check failed:', tableError);
        return NextResponse.json(
          { error: 'Organizations table not found. Please run the database setup script.' },
          { status: 500 }
        );
      }

      console.log('✅ Organizations API: Table exists, fetching organizations');

      // Get organizations with user count
      const { data: organizations, error } = await supabase
        .from('organizations')
        .select(`
          id,
          name,
          industry,
          province,
          created_at,
          settings
        `)
        .order('name', { ascending: true });

      if (error) {
        console.error('❌ Organizations API: Failed to fetch organizations:', error);
        return NextResponse.json(
          { error: 'Failed to fetch organizations', details: error.message },
          { status: 500 }
        );
      }

      console.log('✅ Organizations API: Found organizations:', organizations?.length || 0);

      // Get user count for each organization
      const organizationsWithUserCount = await Promise.all(
        (organizations || []).map(async (org) => {
          try {
            const { count: userCount } = await supabase
              .from('user_organization_memberships')
              .select('*', { count: 'exact', head: true })
              .eq('organization_id', org.id);

            return {
              ...org,
              user_count: userCount || 0
            };
          } catch (countError) {
            console.error('❌ Organizations API: Failed to get user count for org:', org.id, countError);
            return {
              ...org,
              user_count: 0
            };
          }
        })
      );

      console.log('✅ Organizations API: Returning organizations with user counts');
      return NextResponse.json({ organizations: organizationsWithUserCount });
    } catch (error) {
      console.error('❌ Organizations API: Unexpected error:', error);
      return NextResponse.json(
        { error: 'Failed to load organizations', details: error instanceof Error ? error.message : 'Unknown error' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('❌ Organizations API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Failed to load organizations' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Organizations API: Starting POST request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Organizations API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Organizations API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Organizations API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    const { name, industry, province } = await request.json();

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return NextResponse.json(
        { error: 'Organization name is required' },
        { status: 400 }
      );
    }

    console.log('✅ Organizations API: Creating organization:', name);

    // Create new organization
    const { data: newOrganization, error } = await supabase
      .from('organizations')
      .insert({
        name: name.trim(),
        industry: industry || null,
        province: province || 'ON',
        settings: {}
      })
      .select()
      .single();

    if (error) {
      console.error('❌ Organizations API: Failed to create organization:', error);
      return NextResponse.json(
        { error: 'Failed to create organization', details: error.message },
        { status: 500 }
      );
    }

    console.log('✅ Organizations API: Organization created successfully');
    return NextResponse.json({
      organization: {
        ...newOrganization,
        user_count: 0
      }
    });
  } catch (error) {
    console.error('❌ Organizations API: Create organization error:', error);
    return NextResponse.json(
      { error: 'Failed to create organization' },
      { status: 500 }
    );
  }
} 