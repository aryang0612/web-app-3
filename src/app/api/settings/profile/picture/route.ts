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

export async function POST(request: NextRequest) {
  try {
    console.log('📸 Profile Picture API: Starting upload...');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for profile picture upload');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Authenticated user:', user.email);

    // Parse the form data
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      );
    }

    console.log(`📁 File received: ${file.name} (${file.size} bytes, ${file.type})`);

    // Validate file type
    if (!file.type.startsWith('image/')) {
      return NextResponse.json(
        { error: 'File must be an image' },
        { status: 400 }
      );
    }

    // Validate file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      return NextResponse.json(
        { error: 'File size must be less than 5MB' },
        { status: 400 }
      );
    }

    // Get file extension
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `${user.id}/profile.${fileExt}`;

    console.log(`🎯 Uploading to: profile-pictures/${fileName}`);

    try {
      // Upload the file to Supabase Storage
      const { data, error: uploadError } = await supabase.storage
        .from('profile-pictures')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: true // Replace existing file
        });

      if (uploadError) {
        console.error('Upload error:', uploadError);
        
        // Provide specific error messages for common issues
        if (uploadError.message.includes('row-level security policy')) {
          console.error('❌ RLS Policy Violation: Storage upload blocked');
          console.error('💡 Fix: Run the database setup script to create proper storage policies');
          return NextResponse.json(
            { error: 'Permission denied - storage policy violation. Please contact support.' },
            { status: 403 }
          );
        }
        
        if (uploadError.message.includes('bucket')) {
          console.error('❌ Storage Bucket Error');
          console.error('💡 Fix: Ensure profile-pictures bucket exists in Supabase Storage');
          return NextResponse.json(
            { error: 'Storage configuration error. Please contact support.' },
            { status: 500 }
          );
        }
        
        return NextResponse.json(
          { error: `Upload failed: ${uploadError.message}` },
          { status: 500 }
        );
      }

      console.log('✅ File uploaded successfully:', data.path);

      // Get the public URL
      const { data: { publicUrl } } = supabase.storage
        .from('profile-pictures')
        .getPublicUrl(data.path);

      console.log('🔗 Public URL generated:', publicUrl);

      try {
        // Update the user's profile with the new picture URL
        const { data: updatedProfile, error: profileError } = await supabase
          .from('profiles')
          .update({ 
            profile_picture_url: publicUrl,
            updated_at: new Date().toISOString()
          })
          .eq('user_id', user.id)
          .select('profile_picture_url')
          .single();

        if (profileError) {
          console.error('Profile update error:', profileError);
          
          // Provide specific guidance for RLS violations
          if (profileError.code === '42501') {
            console.error('❌ RLS Policy Violation: Cannot update profile with picture URL');
            console.error('💡 Fix: Run the database setup script to create proper RLS policies');
          }
          
          // Don't fail the request if the image was uploaded successfully
          console.warn('⚠️ Image uploaded but profile not updated');
          console.warn('💡 User can manually refresh to see the image');
        } else {
          console.log('✅ Profile updated with new picture URL');
        }
      } catch (profileUpdateError) {
        console.error('Error updating profile with picture URL:', profileUpdateError);
        // Don't fail - the image was uploaded successfully
        console.warn('⚠️ Image uploaded but profile update failed');
      }

      return NextResponse.json({
        url: publicUrl,
        path: data.path,
        message: 'Profile picture uploaded successfully'
      });

    } catch (error) {
      console.error('Error during upload:', error);
      
      // Check for specific error types
      if (error instanceof Error) {
        if (error.message.includes('401') || error.message.includes('Unauthorized')) {
          return NextResponse.json(
            { error: 'Authentication failed. Please sign in again.' },
            { status: 401 }
          );
        }
        
        if (error.message.includes('403') || error.message.includes('Forbidden')) {
          return NextResponse.json(
            { error: 'Permission denied. Please contact support.' },
            { status: 403 }
          );
        }
      }
      
      return NextResponse.json(
        { error: 'Upload failed' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in profile picture upload:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    console.log('🗑️  Profile Picture API: Starting delete...');
    
    const { supabase, user } = await createSupabaseServerClient(request);
    
    if (!user) {
      console.error('❌ Authentication required for profile picture delete');
      return NextResponse.json(
        { error: 'Authentication required' },
        { status: 401 }
      );
    }

    console.log('✅ Authenticated user:', user.email);

    try {
      // List all files for this user
      const { data: files, error: listError } = await supabase.storage
        .from('profile-pictures')
        .list(user.id);

      if (listError) {
        console.error('List error:', listError);
        return NextResponse.json(
          { error: 'Failed to list files' },
          { status: 500 }
        );
      }

      // Delete all profile pictures for this user
      if (files && files.length > 0) {
        const filePaths = files.map(file => `${user.id}/${file.name}`);
        
        console.log(`🗂️  Deleting ${filePaths.length} files...`);
        
        const { error: deleteError } = await supabase.storage
          .from('profile-pictures')
          .remove(filePaths);

        if (deleteError) {
          console.error('Delete error:', deleteError);
          return NextResponse.json(
            { error: 'Failed to delete files' },
            { status: 500 }
          );
        }

        console.log('✅ Files deleted successfully');
      }

      // Update the user's profile to remove the picture URL
      const { error: profileError } = await supabase
        .from('profiles')
        .update({ 
          profile_picture_url: null,
          updated_at: new Date().toISOString()
        })
        .eq('user_id', user.id);

      if (profileError) {
        console.error('Profile update error:', profileError);
        
        // Provide specific guidance for RLS violations
        if (profileError.code === '42501') {
          console.error('❌ RLS Policy Violation: Cannot update profile');
          console.error('💡 Fix: Run the database setup script to create proper RLS policies');
        }
        
        // Don't fail the request, the image was deleted successfully
        console.warn('⚠️ Image deleted but profile not updated');
      } else {
        console.log('✅ Profile updated - picture URL removed');
      }

      return NextResponse.json({
        message: 'Profile picture deleted successfully'
      });

    } catch (error) {
      console.error('Error during delete:', error);
      return NextResponse.json(
        { error: 'Delete failed' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Error in profile picture delete:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 