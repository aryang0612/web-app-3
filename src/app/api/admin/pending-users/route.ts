import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('🔍 Supabase keys check:', {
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
  
  console.log('🔍 Using key type:', supabaseServiceKey ? 'service' : 'anon');
  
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
    console.log('🔍 Pending Users API: Starting GET request');
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Pending Users API: No authenticated user');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Pending Users API: User authenticated:', user.email);

    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    if (!adminEmails.includes(user.email || '')) {
      console.log('❌ Pending Users API: User not admin:', user.email);
      return NextResponse.json(
        { error: 'Admin access required' },
        { status: 403 }
      );
    }

    console.log('✅ Pending Users API: Admin access confirmed');

          // First, check if profiles table exists and has the required columns
      try {
        const { data: tableCheck, error: tableError } = await supabase
          .from('profiles')
          .select('id, user_id, full_name, status, org_id')
          .limit(1);

        if (tableError) {
          console.error('❌ Pending Users API: Profiles table error:', tableError);
          return NextResponse.json({
            error: 'Database not set up. Please run the database setup script.',
            details: tableError.message,
            code: tableError.code,
            users: [] // Return empty array instead of empty object
          }, { status: 500 });
        }

      console.log('✅ Pending Users API: Profiles table accessible');

      // Get all users with their profiles
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select(`
          id,
          user_id,
          full_name,
          business_name,
          created_at,
          status,
          org_id,
          email
        `)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('❌ Pending Users API: Failed to fetch profiles:', error);
        return NextResponse.json(
          { error: 'Failed to fetch user profiles', details: error.message, users: [] },
          { status: 500 }
        );
      }

      console.log('✅ Pending Users API: Found profiles:', profiles?.length || 0);

      // Use emails from profiles table if available, otherwise try auth.users
      let usersWithEmails = profiles?.map(profile => ({
        ...profile,
        email: profile.email || 'User ID: ' + profile.user_id?.substring(0, 8) + '...'
      })) || [];
      
      console.log('✅ Pending Users API: Using emails from profiles table');
      
      // If no emails in profiles, try to get from auth.users
      const hasEmailsInProfiles = profiles?.some(p => p.email) || false;
      
      if (!hasEmailsInProfiles) {
        console.log('✅ Pending Users API: No emails in profiles, trying auth.users');
        
        try {
          const { data: authUsers, error: authError } = await supabase.auth.admin.listUsers();
          
          if (!authError && authUsers.users) {
            console.log('✅ Pending Users API: Found auth users:', authUsers.users.length);

            // Create a map of user_id to email from auth.users
            const userEmailMap = new Map();
            authUsers.users.forEach(authUser => {
              userEmailMap.set(authUser.id, authUser.email);
            });

            // Update emails if we have them from auth.users
            usersWithEmails = profiles?.map(profile => ({
              ...profile,
              email: userEmailMap.get(profile.user_id) || profile.email || 'Email not found'
            })) || [];
            
            console.log('✅ Pending Users API: Successfully mapped emails from auth.users');
          } else {
            console.error('❌ Pending Users API: Auth users error:', authError);
            console.log('⚠️ Using user ID as fallback');
          }
        } catch (error) {
          console.error('❌ Pending Users API: Admin operation failed:', error);
          console.log('⚠️ Using user ID as fallback');
        }
      }

      console.log('✅ Pending Users API: Returning users:', usersWithEmails.length);
      return NextResponse.json({ users: usersWithEmails });

    } catch (dbError) {
      console.error('❌ Pending Users API: Database setup error:', dbError);
      return NextResponse.json({
        error: 'Database not properly set up. Please run the database setup script.',
        details: dbError instanceof Error ? dbError.message : 'Unknown database error',
        users: [] // Return empty array instead of empty object
      }, { status: 500 });
    }

  } catch (error) {
    console.error('❌ Pending Users API: Top-level error:', error);
    return NextResponse.json(
      { error: 'Failed to load users', users: [] },
      { status: 500 }
    );
  }
} 