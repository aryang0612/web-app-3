import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET() {
  try {
    // Server-side access to service role key
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    
    if (!supabaseUrl || !serviceKey) {
      console.error('❌ Missing Supabase credentials for global keywords API');
      return NextResponse.json({ error: 'Missing credentials' }, { status: 500 });
    }

    // Create service role client (bypasses RLS)
    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    console.log('🔍 [API] Fetching global keywords with service role...');
    
    const { data, error } = await supabase
      .from('global_categorization_patterns')
      .select('*')
      .eq('is_active', true);

    if (error) {
      console.error('❌ [API] Failed to load global keywords:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const allKeywords = data || [];
    console.log(`✅ [API] Loaded ${allKeywords.length} global keywords`);
    
    // Transform keywords for client use
    const transformedKeywords = allKeywords.map((keyword: any) => ({
      ...keyword,
      priority: Math.max(keyword.priority || 0, 150),
      confidence: Math.max(keyword.confidence || 0, 95)
    }));

    return NextResponse.json({ 
      keywords: transformedKeywords,
      count: transformedKeywords.length 
    });
    
  } catch (error) {
    console.error('❌ [API] Error in global keywords API:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}