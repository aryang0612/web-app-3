import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

async function createSupabaseServerClient(request: NextRequest) {
  // Use anon key for JWT verification
  const key = supabaseAnonKey;
  if (!key) {
    throw new Error('Missing Supabase anon key');
  }
  const supabase = createClient(supabaseUrl, key);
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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; accountId: string }> }
) {
  try {
    const { accountId } = await params;
    console.log('🔍 Get Transactions API: Starting GET request for account ID:', accountId);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Get Transactions API: No authenticated user');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    console.log('✅ Get Transactions API: User authenticated:', user.email);

    // Get transactions for the account
    const { data: transactions, error: transactionsError } = await supabase
      .from('client_transactions')
      .select('*')
      .eq('account_id', accountId)
      .order('date', { ascending: false });

    if (transactionsError) {
      console.error('❌ Get Transactions API: Failed to fetch transactions:', transactionsError);
      return NextResponse.json({ error: 'Failed to fetch transactions' }, { status: 500 });
    }

    console.log('✅ Get Transactions API: Success - Returning transactions:', transactions?.length);
    return NextResponse.json({ transactions });

  } catch (error) {
    console.error('❌ Get Transactions API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; accountId: string }> }
) {
  try {
    const { accountId } = await params;
    const body = await request.json();
    console.log('🔍 Create Transaction API: Starting POST request for account ID:', accountId);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Create Transaction API: No authenticated user');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    console.log('✅ Create Transaction API: User authenticated:', user.email);

    // Create the transaction
    const { data: transaction, error: createError } = await supabase
      .from('client_transactions')
      .insert({
        account_id: accountId,
        date: body.date,
        description: body.description,
        amount: body.amount,
        type: body.type,
        category: body.category,
        reference: body.reference,
        notes: body.notes,
        is_reconciled: false
      })
      .select()
      .single();

    if (createError) {
      console.error('❌ Create Transaction API: Failed to create transaction:', createError);
      return NextResponse.json({ error: 'Failed to create transaction' }, { status: 500 });
    }

    console.log('✅ Create Transaction API: Success - Transaction created:', transaction.id);
    return NextResponse.json({ transaction });

  } catch (error) {
    console.error('❌ Create Transaction API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; accountId: string }> }
) {
  try {
    const { accountId } = await params;
    const { searchParams } = new URL(request.url);
    const transactionId = searchParams.get('transactionId');
    const body = await request.json();
    
    console.log('🔍 Update Transaction API: Starting PUT request for transaction ID:', transactionId);
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.log('❌ Update Transaction API: No authenticated user');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    if (!transactionId) {
      console.log('❌ Update Transaction API: Transaction ID is required');
      return NextResponse.json({ error: 'Transaction ID is required' }, { status: 400 });
    }

    console.log('✅ Update Transaction API: User authenticated:', user.email);

    // Update the transaction
    const { data: transaction, error: updateError } = await supabase
      .from('client_transactions')
      .update({
        date: body.date,
        description: body.description,
        amount: body.amount,
        type: body.type,
        category: body.category,
        reference: body.reference,
        notes: body.notes,
        is_reconciled: body.is_reconciled,
        reconciled_at: body.is_reconciled ? new Date().toISOString() : null,
        reconciled_by: body.is_reconciled ? user.id : null
      })
      .eq('id', transactionId)
      .eq('account_id', accountId)
      .select()
      .single();

    if (updateError) {
      console.error('❌ Update Transaction API: Failed to update transaction:', updateError);
      return NextResponse.json({ error: 'Failed to update transaction' }, { status: 500 });
    }

    console.log('✅ Update Transaction API: Success - Transaction updated:', transaction.id);
    return NextResponse.json({ transaction });

  } catch (error) {
    console.error('❌ Update Transaction API: Unexpected error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 