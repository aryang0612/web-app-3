const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing Supabase environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function setupStoragePolicies() {
  try {
    console.log('🔧 Setting up storage policies for profile pictures...');
    
    // Note: These policies need to be created manually in the Supabase dashboard
    // because the RPC function might not be available
    
    console.log('📋 Please create the following policies in your Supabase dashboard:');
    console.log('');
    console.log('1. Go to Storage > profile-pictures > Policies');
    console.log('2. Click "New Policy"');
    console.log('3. Create these policies:');
    console.log('');
    
    console.log('Policy 1: "Allow authenticated users to upload profile pictures"');
    console.log('- Operation: INSERT');
    console.log('- Target roles: authenticated');
    console.log('- Using expression: bucket_id = \'profile-pictures\' AND (storage.foldername(name))[1] = auth.uid()::text');
    console.log('');
    
    console.log('Policy 2: "Allow public read access to profile pictures"');
    console.log('- Operation: SELECT');
    console.log('- Target roles: public');
    console.log('- Using expression: bucket_id = \'profile-pictures\'');
    console.log('');
    
    console.log('Policy 3: "Allow users to update their own profile pictures"');
    console.log('- Operation: UPDATE');
    console.log('- Target roles: authenticated');
    console.log('- Using expression: bucket_id = \'profile-pictures\' AND (storage.foldername(name))[1] = auth.uid()::text');
    console.log('');
    
    console.log('Policy 4: "Allow users to delete their own profile pictures"');
    console.log('- Operation: DELETE');
    console.log('- Target roles: authenticated');
    console.log('- Using expression: bucket_id = \'profile-pictures\' AND (storage.foldername(name))[1] = auth.uid()::text');
    console.log('');
    
    console.log('💡 Quick setup:');
    console.log('1. Go to Supabase Dashboard > Storage > profile-pictures');
    console.log('2. Click "Policies" tab');
    console.log('3. Click "New Policy" > "Create a policy from scratch"');
    console.log('4. Set to allow authenticated users to upload images');
    console.log('');
    
  } catch (error) {
    console.error('💥 Error:', error);
  }
}

setupStoragePolicies(); 