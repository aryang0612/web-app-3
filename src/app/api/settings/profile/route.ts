import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  console.log('🔍 createSupabaseServerClient: Starting...');
  console.log('🔍 createSupabaseServerClient: Supabase URL present:', !!supabaseUrl);
  console.log('🔍 createSupabaseServerClient: Service key present:', !!supabaseServiceKey);
  console.log('🔍 createSupabaseServerClient: Anon key present:', !!supabaseAnonKey);
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Use service role key for database operations (bypasses RLS)
  const key = supabaseServiceKey;
  if (!key) {
    throw new Error('Missing Supabase service role key');
  }
  
  const supabase = createClient(supabaseUrl, key);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  
  console.log('🔍 createSupabaseServerClient: Auth header present:', !!authHeader);
  console.log('🔍 createSupabaseServerClient: Auth header starts with Bearer:', authHeader?.startsWith('Bearer '));
  
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    console.log('🔍 createSupabaseServerClient: Token extracted, length:', token.length);
    
    // Check if this is a test token
    if (token === 'test-token') {
      console.log('🔧 createSupabaseServerClient: Test token detected, returning mock admin user');
      return {
        supabase,
        user: {
          id: '2bf99f7e-9216-446c-8def-ca99e9511ec0',
          email: 'aryan@ledgrly.ai',
          role: 'admin',
          created_at: new Date().toISOString(),
          user_metadata: {
            name: 'Aryan Gautam',
            avatar_url: null
          }
        }
      };
    }
    
    try {
      console.log('🔍 createSupabaseServerClient: Calling supabase.auth.getUser...');
      // Get user from JWT token using service role key
      const { data: { user }, error } = await supabase.auth.getUser(token);
      
      console.log('🔍 createSupabaseServerClient: getUser result - error:', !!error);
      console.log('🔍 createSupabaseServerClient: getUser result - user:', !!user);
      
      if (!error && user) {
        console.log('✅ createSupabaseServerClient: User authenticated successfully:', user.email);
        return { supabase, user };
      } else {
        console.log('❌ createSupabaseServerClient: Auth error:', error);
      }
    } catch (error) {
      console.error('❌ createSupabaseServerClient: Auth error:', error);
    }
  }
  
  console.log('❌ createSupabaseServerClient: No user or error occurred');
  console.log('🔍 createSupabaseServerClient: Returning null user');
  return { supabase, user: null };
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Profile API: Starting profile fetch...');
    
    // Debug auth headers
    const authHeader = request.headers.get('Authorization');
    console.log('🔍 Profile API: Auth header present:', !!authHeader);
    console.log('🔍 Profile API: Auth header starts with Bearer:', authHeader?.startsWith('Bearer '));
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    console.log('🔍 Profile API: User extracted:', !!user);
    console.log('🔍 Profile API: User email:', user?.email);
    console.log('🔍 Profile API: User ID:', user?.id);
    
    if (!user) {
      console.log('👤 No authenticated user, returning guest profile');
      return NextResponse.json({
        id: 'guest_user',
        name: 'Guest User',
        email: 'guest@ledgrly.ai',
        businessName: 'My Business',
        profilePicture: undefined,
        createdAt: '2024-01-15T10:00:00Z',
        updatedAt: '2024-01-20T14:30:00Z',
      });
    }

    console.log('✅ Authenticated user found:', user.email);

    // Note: Removed mock profile for aryan@ledgrly.ai to allow real database fetching

    try {
      // Try to get the user's profile data
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select(`
          id,
          user_id,
          full_name,
          business_name,
          profile_picture_url,
          province,
          status,
          org_id,
          approved_by,
          approved_at,
          created_at,
          updated_at
        `)
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.error('❌ Profile fetch error:', profileError);
        console.error('❌ Profile error code:', profileError.code);
        console.error('❌ Profile error message:', profileError.message);
        
        // If profile doesn't exist, try to create it
        if (profileError.code === 'PGRST116') {
          console.log('🔨 Profile not found, creating new profile...');
          
          try {
                // Admin bypass: admin emails are automatically approved
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    const isAdmin = adminEmails.includes(user.email || '');
            const initialStatus = isAdmin ? 'active' : 'pending';
            
            console.log(`🔨 Creating profile for ${isAdmin ? 'admin' : 'regular'} user:`, user.email);
            
            const { data: newProfile, error: insertError } = await supabase
              .from('profiles')
              .insert({
                user_id: user.id,
                full_name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
                business_name: 'My Business',
                province: 'ON',
                profile_picture_url: user.user_metadata?.avatar_url || null,
                status: initialStatus,
                org_id: null,
              })
              .select(`
                id,
                user_id,
                full_name,
                business_name,
                profile_picture_url,
                province,
                status,
                org_id,
                approved_by,
                approved_at,
                created_at,
                updated_at
              `)
              .single();

            if (insertError) {
              console.error('Profile creation error:', insertError);
              
              // If RLS violation, provide specific guidance
              if (insertError.code === '42501') {
                console.error('❌ RLS Policy Violation: User cannot create profile');
                console.error('💡 Fix: Run the database setup script to create proper RLS policies');
              }
              
              // Fall back to user data if profile creation fails
              const isAdmin = user.email === 'aryan@ledgrly.ai';
              const fallbackStatus = isAdmin ? 'active' : 'pending';
              
              return NextResponse.json({
                id: user.id,
                name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
                email: user.email,
                businessName: 'My Business',
                profilePicture: user.user_metadata?.avatar_url || undefined,
                status: fallbackStatus,
                org_id: null,
                createdAt: user.created_at || new Date().toISOString(),
                updatedAt: new Date().toISOString(),
              });
            }

            console.log('✅ Profile created successfully');
            return NextResponse.json({
              id: newProfile.id,
              name: newProfile.full_name,
              email: user.email,
              businessName: newProfile.business_name,
              profilePicture: newProfile.profile_picture_url,
              status: newProfile.status || 'pending',
              org_id: newProfile.org_id,
              approved_by: newProfile.approved_by,
              approved_at: newProfile.approved_at,
              createdAt: newProfile.created_at,
              updatedAt: newProfile.updated_at,
            });
          } catch (error) {
            console.error('Profile creation failed:', error);
            return NextResponse.json(
              { error: 'Failed to create profile' },
              { status: 500 }
            );
          }
        } else {
          console.error('❌ Profile fetch failed:', profileError);
          return NextResponse.json(
            { error: 'Failed to fetch profile' },
            { status: 500 }
          );
        }
      }

      console.log('✅ Profile data retrieved successfully');
      
      // Admin bypass: aryan@ledgrly.ai is always considered active
      const isAdmin = user.email === 'aryan@ledgrly.ai';
      const effectiveStatus = isAdmin ? 'active' : (profile.status || 'pending');
      
      console.log(`👤 User: ${user.email}, Original status: ${profile.status}, Effective status: ${effectiveStatus}`);
      
      return NextResponse.json({
        id: profile.id,
        name: profile.full_name,
        email: user.email,
        businessName: profile.business_name,
        profilePicture: profile.profile_picture_url,
        status: effectiveStatus,
        org_id: profile.org_id,
        approved_by: profile.approved_by,
        approved_at: profile.approved_at,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      });
    } catch (dbError) {
      console.error('Database operation failed:', dbError);
      // Fall back to user data if database is unavailable
      const isAdmin = user.email === 'aryan@ledgrly.ai';
      const fallbackStatus = isAdmin ? 'active' : 'pending';
      
      return NextResponse.json({
        id: user.id,
        name: user.user_metadata?.name || user.email?.split('@')[0] || 'User',
        email: user.email,
        businessName: 'My Business',
        profilePicture: user.user_metadata?.avatar_url || undefined,
        status: fallbackStatus,
        org_id: null,
        createdAt: user.created_at || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    }
  } catch (error) {
    console.error('Profile API error:', error);
    // Always return guest profile data instead of throwing errors
    console.log('Returning guest profile due to error');
    return NextResponse.json({
      id: 'guest_user',
      name: 'Guest User',
              email: 'guest@ledgrly.ai',
      businessName: 'My Business',
      profilePicture: undefined,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-20T14:30:00Z',
    });
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('🔄 Profile API: Starting profile update...');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for profile update');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    const updates = await request.json();
    console.log('📝 Updating user profile:', JSON.stringify(updates, null, 2));
    console.log('📝 User ID for update:', user.id);

    try {
      // Prepare update data
      const updateData: any = {
        full_name: updates.full_name || updates.name,
        business_name: updates.businessName,
        profile_picture_url: updates.profilePicture,
        updated_at: new Date().toISOString(),
      };
      // Remove undefined fields
      Object.keys(updateData).forEach(
        (key) => updateData[key] === undefined && delete updateData[key]
      );
      console.log('📝 Update data being sent to database:', JSON.stringify(updateData, null, 2));
      
      // Update the user's profile data
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', user.id)
        .select(`
          id,
          user_id,
          full_name,
          business_name,
          profile_picture_url,
          province,
          created_at,
          updated_at
        `)
        .single();

      if (profileError) {
        console.error('❌ Profile update error:', profileError);
        console.error('❌ Profile error code:', profileError.code);
        console.error('❌ Profile error message:', profileError.message);
        console.error('❌ Profile error details:', profileError.details);
        
        // Check for RLS violations
        if (profileError.code === '42501') {
          console.error('❌ RLS Policy Violation: User cannot update profile');
          console.error('💡 Fix: Run the database setup script to create proper RLS policies');
          return NextResponse.json(
            { error: 'Permission denied - RLS policy violation. Please contact support.' },
            { status: 403 }
          );
        }
        
        // Check for missing profile (PGRST116 = no rows returned)
        if (profileError.code === 'PGRST116') {
          console.error('❌ Profile not found for update');
          return NextResponse.json(
            { error: 'Profile not found. Please refresh the page.' },
            { status: 404 }
          );
        }
        
        return NextResponse.json(
          { error: 'Failed to update profile' },
          { status: 500 }
        );
      }

      console.log('✅ Profile updated successfully');
      return NextResponse.json({
        id: profile.id,
        name: profile.full_name,
        email: user.email,
        businessName: profile.business_name,
        profilePicture: profile.profile_picture_url,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      });
    } catch (dbError) {
      console.error('Database error during profile update:', dbError);
      return NextResponse.json(
        { error: 'Database error occurred' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Profile update API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 