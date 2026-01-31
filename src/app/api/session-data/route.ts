import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Create a server-side Supabase client that properly handles JWT tokens
async function createSupabaseServerClient(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  if (!supabaseUrl) {
    throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL');
  }
  
  // Use anon key for JWT verification
  const key = supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase anon key');
  }
  
  const supabase = createClient(supabaseUrl, key);
  
  // Extract JWT token from Authorization header
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    try {
      // Get user from JWT token using anon key
      const { data: { user }, error } = await supabase.auth.getUser(token);
      if (!error && user) {
        // Create a new client with the user's JWT for RLS
        const userClient = createClient(supabaseUrl, key, {
          global: {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        });
        return { supabase: userClient, user };
      }
    } catch (error) {
      console.warn('Failed to verify auth token:', error);
    }
  }
  
  return { supabase, user: null };
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Session Data API: Starting GET request');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for session data access');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Authenticated user:', user.email);

    // Get session key from query parameters
    const { searchParams } = new URL(request.url);
    const sessionKey = searchParams.get('key');

    if (!sessionKey) {
      return NextResponse.json(
        { error: 'Session key is required' },
        { status: 400 }
      );
    }

    console.log('📋 Retrieving session data for key:', sessionKey);

    // Get session data from database
    const { data, error } = await supabase
      .from('user_session_data')
      .select('session_data')
      .eq('user_id', user.id)
      .eq('session_key', sessionKey)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No data found
        console.log('ℹ️ No session data found for key:', sessionKey);
        return NextResponse.json({ data: null });
      }
      console.error('❌ Database error:', error);
      return NextResponse.json(
        { error: 'Failed to retrieve session data' },
        { status: 500 }
      );
    }

    console.log('✅ Session data retrieved successfully');
    return NextResponse.json({ data: data.session_data });

  } catch (error) {
    console.error('❌ Session Data API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Session Data API: Starting POST request');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for session data access');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Authenticated user:', user.email);

    // Parse request body
    const body = await request.json();
    const { sessionKey, sessionData } = body;

    if (!sessionKey || !sessionData) {
      console.error('❌ Missing required fields:', { sessionKey: !!sessionKey, sessionData: !!sessionData });
      return NextResponse.json(
        { error: 'Session key and session data are required' },
        { status: 400 }
      );
    }

    console.log('💾 Saving session data for key:', sessionKey);
    console.log('📊 Session data size:', JSON.stringify(sessionData).length, 'characters');

    // Validate session data structure
    if (typeof sessionData !== 'object') {
      console.error('❌ Invalid session data format:', typeof sessionData);
      return NextResponse.json(
        { error: 'Session data must be an object' },
        { status: 400 }
      );
    }

    // Prepare data for database
    const insertData = {
      user_id: user.id,
      session_key: sessionKey,
      session_data: sessionData,
      updated_at: new Date().toISOString()
    };

    console.log('📝 Inserting data:', {
      user_id: insertData.user_id,
      session_key: insertData.session_key,
      data_size: JSON.stringify(insertData.session_data).length
    });

    // Upsert session data in database
    const { data, error } = await supabase
      .from('user_session_data')
      .upsert(insertData, {
        onConflict: 'user_id,session_key'
      })
      .select('id')
      .single();

    if (error) {
      console.error('❌ Database error details:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      });
      
      // Check for specific error types
      if (error.code === '42501') {
        console.error('❌ RLS Policy Violation - User cannot insert/update data');
        return NextResponse.json(
          { error: 'Permission denied - check RLS policies' },
          { status: 403 }
        );
      }
      
      if (error.code === '23505') {
        console.error('❌ Unique constraint violation');
        return NextResponse.json(
          { error: 'Session data already exists' },
          { status: 409 }
        );
      }
      
      return NextResponse.json(
        { error: 'Failed to save session data', details: error.message },
        { status: 500 }
      );
    }

    console.log('✅ Session data saved successfully, ID:', data.id);
    return NextResponse.json({ 
      success: true, 
      id: data.id 
    });

  } catch (error) {
    console.error('❌ Session Data API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('🔍 Session Data API: Starting DELETE request');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for session data access');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Authenticated user:', user.email);

    // Get parameters from query string
    const { searchParams } = new URL(request.url);
    const sessionKey = searchParams.get('key');
    const clearAll = searchParams.get('clearAll') === 'true';

    if (!sessionKey && !clearAll) {
      return NextResponse.json(
        { error: 'Session key or clearAll parameter is required' },
        { status: 400 }
      );
    }

    if (clearAll) {
      console.log('🗑️ Clearing all session data for user:', user.id);
      
      // Clear all session data for the user
      const { error } = await supabase
        .from('user_session_data')
        .delete()
        .eq('user_id', user.id);

      if (error) {
        console.error('❌ Database error details:', {
          code: error.code,
          message: error.message,
          details: error.details,
          hint: error.hint
        });
        
        return NextResponse.json(
          { error: 'Failed to clear session data', details: error.message },
          { status: 500 }
        );
      }

      console.log('✅ All session data cleared successfully for user:', user.id);
      return NextResponse.json({ success: true });
    }

    console.log('🗑️ Deleting session data for key:', sessionKey);

    // Delete specific session data
    const { error } = await supabase
      .from('user_session_data')
      .delete()
      .eq('user_id', user.id)
      .eq('session_key', sessionKey);

    if (error) {
      console.error('❌ Database error details:', {
        code: error.code,
        message: error.message,
        details: error.details,
        hint: error.hint
      });
      
      return NextResponse.json(
        { error: 'Failed to delete session data', details: error.message },
        { status: 500 }
      );
    }

    console.log('✅ Session data deleted successfully for key:', sessionKey);
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('❌ Session Data API error:', error);
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 