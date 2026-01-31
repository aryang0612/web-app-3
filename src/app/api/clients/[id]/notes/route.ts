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
    console.log('🔍 Get Notes API: Starting GET request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Get Notes API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Get Notes API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Get notes for this client
    const { data: notes, error: notesError } = await supabase
      .from('client_notes')
      .select('*')
      .eq('client_id', id)
      .order('created_at', { ascending: false });

    if (notesError) {
      console.error('❌ Get Notes API: Failed to fetch notes:', notesError);
      return NextResponse.json({ error: 'Failed to fetch notes' }, { status: 500 });
    }

    console.log('✅ Get Notes API: Success - Returning notes');
    return NextResponse.json({ notes: notes || [] });

  } catch (error) {
    console.error('❌ Get Notes API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('🔍 Create Note API: Starting POST request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Create Note API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    const body = await request.json();
    const { title, content, type } = body;

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Create Note API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Create new note
    const { data: note, error: noteError } = await supabase
      .from('client_notes')
      .insert({
        client_id: id,
        title,
        content,
        type: type || 'general',
        created_by: user.id,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (noteError) {
      console.error('❌ Create Note API: Failed to create note:', noteError);
      return NextResponse.json({ error: 'Failed to create note' }, { status: 500 });
    }

    console.log('✅ Create Note API: Success - Note created');
    return NextResponse.json({ note });

  } catch (error) {
    console.error('❌ Create Note API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const noteId = searchParams.get('noteId');
    
    console.log('🔍 Delete Note API: Starting DELETE request for client ID:', id, 'note ID:', noteId);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Delete Note API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    if (!noteId) {
      console.log('❌ Delete Note API: Note ID is required');
      return NextResponse.json({ error: 'Note ID is required' }, { status: 400 });
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Delete Note API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Delete the note
    const { error: deleteError } = await supabase
      .from('client_notes')
      .delete()
      .eq('id', noteId)
      .eq('client_id', id);

    if (deleteError) {
      console.error('❌ Delete Note API: Failed to delete note:', deleteError);
      return NextResponse.json({ error: 'Failed to delete note' }, { status: 500 });
    }

    console.log('✅ Delete Note API: Success - Note deleted');
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('❌ Delete Note API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 