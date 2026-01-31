import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '../../../../lib/supabase';

export async function POST(request: NextRequest) {
  try {
    console.log('🔗 File mapping API: Starting request');
    
    // Parse request body
    const body = await request.json();
    const { fileId, accountId, fileName, userId, forceUserIdAuth } = body;
    
    console.log('📁 File mapping data:', { 
      fileId, 
      accountId, 
      fileName, 
      userId: userId ? '[REDACTED]' : undefined,
      forceUserIdAuth: !!forceUserIdAuth
    });
    
    // Validate required fields
    if (!fileId || !accountId || !fileName) {
      console.log('❌ Missing required fields');
      return NextResponse.json(
        { success: false, error: 'Missing required fields: fileId, accountId, fileName' },
        { status: 400 }
      );
    }
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Get authenticated user from token or fallback to userId
    let authenticatedUserId: string | undefined;
    
    // If forceUserIdAuth is true, prioritize the provided userId
    if (forceUserIdAuth && userId) {
      authenticatedUserId = userId;
      console.log('⚠️ Using provided userId as requested by forceUserIdAuth flag');
    } else {
      try {
        const { data: { user }, error: authError } = await supabase.auth.getUser();
        
        if (!authError && user) {
          authenticatedUserId = user.id;
          console.log('✅ Authenticated via token:', user.email);
        } else if (userId) {
          // Fallback to userId from request if provided
          authenticatedUserId = userId;
          console.log('⚠️ Using provided userId as fallback authentication');
        } else {
          console.log('❌ Authentication failed:', authError?.message);
          return NextResponse.json(
            { success: false, error: 'Authentication required' },
            { status: 401 }
          );
        }
      } catch (authError) {
        // Last resort fallback
        if (userId) {
          authenticatedUserId = userId;
          console.log('⚠️ Auth error occurred. Using provided userId as fallback authentication');
        } else {
          console.log('❌ Authentication error:', authError);
          return NextResponse.json(
            { success: false, error: 'Authentication required' },
            { status: 401 }
          );
        }
      }
    }
    
    // Verify the account belongs to the user if we have an authenticated user ID
    if (authenticatedUserId) {
      try {
        console.log(`🔍 Verifying account ${accountId} belongs to user ${authenticatedUserId.substring(0, 5)}...`);
        
        const { data: account, error: accountError } = await supabase
          .from('internal_accounts')
          .select('id, account_name')
          .eq('id', accountId)
          .eq('user_id', authenticatedUserId)
          .single();
          
        if (accountError || !account) {
          console.log('❌ Account verification failed:', accountError?.message);
          
          // Additional diagnostic info
          if (accountError?.code) {
            console.log('Error code:', accountError.code);
          }
          
          // Check if we're in bootstrap mode and should override auth checks
          if (forceUserIdAuth === true) {
            console.log('⚠️ OVERRIDE: Using forceUserIdAuth to bypass account ownership verification');
            
            // Just try to get the basic account info without checking ownership
            const { data: anyAccount, error: anyAccountError } = await supabase
              .from('internal_accounts')
              .select('id, account_name')
              .eq('id', accountId)
              .single();
              
            if (anyAccountError || !anyAccount) {
              return NextResponse.json(
                { success: false, error: 'Account does not exist' },
                { status: 404 }
              );
            }
            
            console.log('✅ Account found (ownership check bypassed):', anyAccount.account_name);
            
            // Insert or update file mapping using the provided account
            const { data: mapping, error: mappingError } = await supabase
              .from('file_to_account_mapping')
              .upsert({
                file_id: fileId,
                account_id: accountId,
                user_id: authenticatedUserId,
                file_name: fileName,
                updated_at: new Date().toISOString()
              }, {
                onConflict: 'file_id,user_id'
              })
              .select()
              .single();
              
            if (mappingError) {
              console.log('❌ Failed to save mapping:', mappingError.message);
              return NextResponse.json(
                { success: false, error: 'Failed to save file mapping' },
                { status: 500 }
              );
            }
            
            console.log('✅ File mapping saved successfully (override mode)');
            
            return NextResponse.json({
              success: true,
              data: {
                fileId: mapping.file_id,
                accountId: mapping.account_id,
                fileName: mapping.file_name,
                accountName: anyAccount.account_name,
                createdAt: mapping.created_at,
                updatedAt: mapping.updated_at
              }
            });
          }
          
          // Try to check if the account exists at all
          const { data: anyAccount } = await supabase
            .from('internal_accounts')
            .select('id, user_id')
            .eq('id', accountId)
            .single();
            
          if (anyAccount) {
            console.log(`⚠️ Account exists but belongs to user ${anyAccount.user_id.substring(0, 5)}, not ${authenticatedUserId.substring(0, 5)}`);
            return NextResponse.json(
              { success: false, error: 'Account not found or access denied' },
              { status: 403 }
            );
          }
          
          return NextResponse.json(
            { success: false, error: 'Account not found or access denied' },
            { status: 404 }
          );
        }
        
        console.log('✅ Account verified:', account.account_name);
        
        // Insert or update file mapping
        const { data: mapping, error: mappingError } = await supabase
          .from('file_to_account_mapping')
          .upsert({
            file_id: fileId,
            account_id: accountId,
            user_id: authenticatedUserId,
            file_name: fileName,
            updated_at: new Date().toISOString()
          }, {
            onConflict: 'file_id,user_id'
          })
          .select()
          .single();
          
        if (mappingError) {
          console.log('❌ Failed to save mapping:', mappingError.message);
          return NextResponse.json(
            { success: false, error: 'Failed to save file mapping' },
            { status: 500 }
          );
        }
        
        console.log('✅ File mapping saved successfully');
        
        return NextResponse.json({
          success: true,
          data: {
            fileId: mapping.file_id,
            accountId: mapping.account_id,
            fileName: mapping.file_name,
            accountName: account.account_name,
            createdAt: mapping.created_at,
            updatedAt: mapping.updated_at
          }
        });
      } catch (dbError) {
        console.error('💥 Database error:', dbError);
        return NextResponse.json(
          { success: false, error: 'Database error occurred' },
          { status: 500 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }
  } catch (error) {
    console.error('💥 File mapping API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    console.log('📂 File mapping API: Getting mappings');
    
    // Get query parameters
    const { searchParams } = new URL(request.url);
    const fileId = searchParams.get('fileId');
    
    // Initialize Supabase client
    const supabase = getSupabaseClient();
    
    if (!supabase) {
      console.log('❌ Supabase client not available');
      return NextResponse.json(
        { success: false, error: 'Database connection failed' },
        { status: 500 }
      );
    }
    
    // Get authenticated user
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    
    if (authError || !user) {
      console.log('❌ Authentication failed:', authError?.message);
      return NextResponse.json(
        { success: false, error: 'Authentication required' },
        { status: 401 }
      );
    }
    
    // Build query
    let query = supabase
      .from('file_to_account_mapping')
      .select(`
        file_id,
        account_id,
        file_name,
        created_at,
        updated_at,
        internal_accounts!inner(
          id,
          account_name,
          account_type,
          bank_name
        )
      `)
      .eq('user_id', user.id);
    
    // Filter by file ID if provided
    if (fileId) {
      query = query.eq('file_id', fileId);
    }
    
    const { data: mappings, error: mappingsError } = await query;
    
    if (mappingsError) {
      console.log('❌ Failed to fetch mappings:', mappingsError.message);
      return NextResponse.json(
        { success: false, error: 'Failed to fetch file mappings' },
        { status: 500 }
      );
    }
    
    console.log(`✅ Found ${mappings?.length || 0} file mappings`);
    
    return NextResponse.json({
      success: true,
      data: mappings || []
    });
    
  } catch (error) {
    console.error('💥 File mapping GET API error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
} 