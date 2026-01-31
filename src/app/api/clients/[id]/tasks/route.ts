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
    console.log('🔍 Get Tasks API: Starting GET request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Get Tasks API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Get Tasks API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Get tasks for this client
    const { data: tasks, error: tasksError } = await supabase
      .from('client_tasks')
      .select('*')
      .eq('client_id', id)
      .order('created_at', { ascending: false });

    if (tasksError) {
      console.error('❌ Get Tasks API: Failed to fetch tasks:', tasksError);
      return NextResponse.json({ error: 'Failed to fetch tasks' }, { status: 500 });
    }

    console.log('✅ Get Tasks API: Success - Returning tasks');
    return NextResponse.json({ tasks: tasks || [] });

  } catch (error) {
    console.error('❌ Get Tasks API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    console.log('🔍 Create Task API: Starting POST request for client ID:', id);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Create Task API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    const body = await request.json();
    const { title, description, priority, assigned_to, due_date } = body;

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Create Task API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Create new task
    const { data: task, error: taskError } = await supabase
      .from('client_tasks')
      .insert({
        client_id: id,
        title,
        description,
        priority: priority || 'medium',
        assigned_to,
        due_date,
        created_by: user.id,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (taskError) {
      console.error('❌ Create Task API: Failed to create task:', taskError);
      return NextResponse.json({ error: 'Failed to create task' }, { status: 500 });
    }

    console.log('✅ Create Task API: Success - Task created');
    return NextResponse.json({ task });

  } catch (error) {
    console.error('❌ Create Task API: Unexpected error:', error);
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
    const taskId = searchParams.get('taskId');
    
    console.log('🔍 Delete Task API: Starting DELETE request for client ID:', id, 'task ID:', taskId);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) { 
      console.log('❌ Delete Task API: No authenticated user'); 
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 }); 
    }

    if (!taskId) {
      console.log('❌ Delete Task API: Task ID is required');
      return NextResponse.json({ error: 'Task ID is required' }, { status: 400 });
    }

    // Get user's organization
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('org_id')
      .eq('user_id', user.id)
      .single();

    if (profileError || !profile?.org_id) {
      console.log('❌ Delete Task API: User not assigned to organization');
      return NextResponse.json({ error: 'User not assigned to organization' }, { status: 403 });
    }

    // Delete the task
    const { error: deleteError } = await supabase
      .from('client_tasks')
      .delete()
      .eq('id', taskId)
      .eq('client_id', id);

    if (deleteError) {
      console.error('❌ Delete Task API: Failed to delete task:', deleteError);
      return NextResponse.json({ error: 'Failed to delete task' }, { status: 500 });
    }

    console.log('✅ Delete Task API: Success - Task deleted');
    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('❌ Delete Task API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 