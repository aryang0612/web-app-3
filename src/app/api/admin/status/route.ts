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
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });
    }
    
    // Check if user is admin
    const adminEmails = ['aryan@ledgrly.ai', 'mehrab@ledgrly.ai'];
    const isAdmin = adminEmails.includes(user.email || '');
    
    if (!isAdmin) {
      return NextResponse.json({ error: 'Not authorized' }, { status: 403 });
    }
    
    return NextResponse.json({
      status: 'success',
      user: {
        id: user.id,
        email: user.email,
        isAdmin: true
      },
      message: 'Admin access confirmed'
    });
    
  } catch (error) {
    console.error('Admin status check error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 