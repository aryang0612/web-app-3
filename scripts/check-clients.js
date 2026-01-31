require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

async function checkClients() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  
  if (!supabaseUrl || !supabaseServiceKey) {
    console.log('❌ Missing environment variables');
    console.log('NEXT_PUBLIC_SUPABASE_URL:', !!supabaseUrl);
    console.log('SUPABASE_SERVICE_ROLE_KEY:', !!supabaseServiceKey);
    return;
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  try {
    console.log('🔍 Checking clients table...');
    
    // Check if clients table exists
    const { data: clients, error } = await supabase
      .from('clients')
      .select('id, name, organization_id, created_at')
      .limit(10);

    if (error) {
      console.log('❌ Error accessing clients table:', error.message);
      return;
    }

    console.log('✅ Clients found:', clients.length);
    
    if (clients.length === 0) {
      console.log('📝 No clients found. You need to create a client first.');
      console.log('💡 Go to http://localhost:3011/clients and click "Create Client"');
    } else {
      console.log('📋 Existing clients:');
      clients.forEach(client => {
        console.log(`  - ID: ${client.id}, Name: ${client.name}, Org: ${client.organization_id}`);
      });
    }

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

checkClients(); 