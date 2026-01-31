import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) { throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL'); }
  const key = supabaseServiceKey || supabaseAnonKey;
  if (!key) { throw new Error('Missing Supabase keys'); }
  const supabase = createClient(supabaseUrl, key);
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) { return { supabase, user }; }
    } catch (error) { console.error('Failed to verify auth token:', error); }
  }
  return { supabase, user: null };
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Test API: Starting database connectivity test');
    
    // Check environment variables
    console.log('🔍 Test API: Environment check:', {
      hasSupabaseUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
      hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      serviceKeyLength: process.env.SUPABASE_SERVICE_ROLE_KEY?.length || 0,
      anonKeyLength: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.length || 0
    });
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Test API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }
    console.log('✅ Test API: User authenticated:', user.email);

    // Test 1: Check if profiles table exists and has expected columns
    console.log('🔍 Test API: Checking profiles table structure...');
    const { data: profileTest, error: profileTestError } = await supabase
      .from('profiles')
      .select('user_id, email, org_id, status')
      .eq('user_id', user.id)
      .limit(1);

    console.log('🔍 Test API: Profile test result:', { profileTest, profileTestError });

    // Test 2: Check if user has org_id
    if (profileTest && profileTest.length > 0) {
      const userProfile = profileTest[0];
      console.log('🔍 Test API: User profile:', userProfile);
      
      if (userProfile.org_id) {
        // Test 3: Check if we can query team members
        console.log('🔍 Test API: Testing team member query...');
        const { data: teamTest, error: teamTestError } = await supabase
          .from('profiles')
          .select('user_id, email, full_name, role')
          .eq('org_id', userProfile.org_id)
          .eq('status', 'active');

        console.log('🔍 Test API: Team test result:', { teamTest, teamTestError });
        
        return NextResponse.json({
          success: true,
          userProfile,
          teamMembers: teamTest || [],
          teamError: teamTestError
        });
      } else {
        return NextResponse.json({
          success: false,
          error: 'User not assigned to organization',
          userProfile
        });
      }
    } else {
      return NextResponse.json({
        success: false,
        error: 'Failed to fetch user profile',
        profileError: profileTestError
      });
    }

  } catch (error) {
    console.error('❌ Test API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  console.log('🚀 Test API: POST endpoint called');
  return NextResponse.json({ message: 'Test API POST working' });
} 