import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client that properly handles JWT tokens
async function createSupabaseServerClient(request: NextRequest) {
  try {
    console.log('🔍 Saved Session API: Creating Supabase server client');
    
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    
    console.log('🔍 Saved Session API: Environment check:', {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!supabaseServiceKey,
      hasAnonKey: !!supabaseAnonKey
    });
    
    if (!supabaseUrl) {
      throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
    }
    
    // Use service role key to bypass RLS for this endpoint
    const key = supabaseServiceKey || supabaseAnonKey;
    if (!key) {
      throw new Error('Missing Supabase keys');
    }
    
    const supabase = createClient(supabaseUrl, key);
    
    // Extract JWT token from Authorization header
    const authHeader = request.headers.get('Authorization');
    console.log('🔍 Saved Session API: Auth header present:', !!authHeader);
    
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      console.log('🔍 Saved Session API: Token length:', token.length);
      
      try {
        // Get user from JWT token
        const { data: { user }, error } = await supabase.auth.getUser(token);
        
        if (error) {
          console.error('❌ Saved Session API: Error getting user from token:', error);
          return { supabase, user: null };
        }
        
        if (user) {
          console.log('✅ Saved Session API: User found from token:', user.id);
          // Use the service role client (bypasses RLS) but still validate the user
          return { supabase, user };
        } else {
          console.log('⚠️ Saved Session API: No user found in token');
        }
      } catch (error) {
        console.error('❌ Saved Session API: Failed to verify auth token:', error);
      }
    } else {
      console.log('⚠️ Saved Session API: No valid Authorization header');
    }
    
    return { supabase, user: null };
  } catch (error) {
    console.error('❌ Saved Session API: Error creating Supabase client:', error);
    throw error;
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Saved Session API: Starting GET request');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Saved Session API: No user found, returning 401');
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    console.log('✅ Saved Session API: User authenticated:', user.id);

    // Get the user's profile to check saved session state
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('has_saved_session')
      .eq('user_id', user.id)
      .single();

    if (error) {
      console.error('❌ Saved Session API: Error fetching profile:', error);
      console.error('❌ Saved Session API: Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      
      // If the user doesn't exist in profiles table, create a default profile
      if (error.code === 'PGRST116') { // No rows returned
        console.log('⚠️ Saved Session API: User profile not found, creating default profile');
        
        const { data: newProfile, error: insertError } = await supabase
          .from('profiles')
          .insert({
            user_id: user.id,
            has_saved_session: false,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .select('has_saved_session')
          .single();
        
        if (insertError) {
          console.error('❌ Saved Session API: Error creating profile:', insertError);
          return NextResponse.json(
            { error: 'Failed to create profile', details: insertError.message },
            { status: 500 }
          );
        }
        
        console.log('✅ Saved Session API: Created default profile for user:', user.id);
        return NextResponse.json({
          hasSavedSession: newProfile?.has_saved_session || false
        });
      }
      
      return NextResponse.json(
        { error: 'Failed to fetch profile', details: error.message },
        { status: 500 }
      );
    }

    console.log('✅ Saved Session API: Retrieved saved session state:', {
      userId: user.id,
      hasSavedSession: profile?.has_saved_session || false
    });

    return NextResponse.json({
      hasSavedSession: profile?.has_saved_session || false
    });

  } catch (error) {
    console.error('❌ Saved Session API error:', error);
    console.error('❌ Saved Session API error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    console.log('🔍 Saved Session API: Starting PUT request');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { hasSavedSession } = await request.json();

    console.log('📝 Saved Session API: Updating saved session state:', {
      userId: user.id,
      hasSavedSession
    });

    // Update the user's profile with the new saved session state
    const { data, error } = await supabase
      .from('profiles')
      .update({ 
        has_saved_session: hasSavedSession,
        updated_at: new Date().toISOString()
      })
      .eq('user_id', user.id)
      .select();

    if (error) {
      console.error('❌ Saved Session API: Error updating profile:', error);
      return NextResponse.json(
        { error: 'Failed to update profile' },
        { status: 500 }
      );
    }

    console.log('✅ Saved Session API: Updated saved session state successfully');

    return NextResponse.json({
      success: true,
      hasSavedSession
    });

  } catch (error) {
    console.error('❌ Saved Session API error:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 