import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) { throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL'); }
  
  // Use anon key for JWT verification
  const key = supabaseAnonKey;
  if (!key) { throw new Error('Missing Supabase anon key'); }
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('🔍 Get Team API: Starting GET request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Get Team API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }
    console.log('✅ Get Team API: User authenticated:', user.email);

    // Get user's organization
    console.log('🔍 Get Team API: Fetching user profile...');
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    console.log('🔍 Get Team API: Profile result:', { profile, profileError });

    if (profileError) {
      console.error('❌ Get Team API: Profile error:', profileError);
      return NextResponse.json({ error: 'Failed to fetch user profile' }, { status: 500 });
    }

    if (!profile?.org_id) {
      console.log('❌ Get Team API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    console.log('🔍 Get Team API: User org_id:', profile.org_id);

    // Get all users in the same organization
    console.log('🔍 Get Team API: Fetching team members...');
    const { data: teamMembers, error: teamError } = await supabase
      .from('profiles')
      .select('user_id, email, full_name')
      .eq('org_id', profile.org_id)
      .eq('status', 'active');

    console.log('🔍 Get Team API: Team members result:', { teamMembers, teamError });

    if (teamError) {
      console.error('❌ Get Team API: Failed to fetch team members:', teamError);
      return NextResponse.json({ error: 'Failed to fetch team members' }, { status: 500 });
    }

    console.log('✅ Get Team API: Success - Returning team members:', teamMembers?.length || 0);
    return NextResponse.json({ 
      teamMembers: teamMembers || [],
      currentUserId: user.id
    });

  } catch (error) {
    console.error('❌ Get Team API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 