import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';
import { validateKeywordCreate } from '../../../../../lib/validation/keywordValidation';

// ============================================================================
// KEYWORD GROUPS API
// ============================================================================

interface KeywordGroup {
  id: string;
  name: string;
  description: string;
  color: string;
  keywords: string[];
  categoryCode: string;
  createdAt: string;
  updatedAt: string;
}

interface CreateGroupRequest {
  name: string;
  description?: string;
  color?: string;
  keywords: string[];
  categoryCode: string;
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Keyword Groups API: Starting GET request');
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('❌ Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Get user's keywords grouped by category
    const { data: keywords, error: keywordsError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .select('*')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .order('category_code, keyword');

    if (keywordsError) {
      console.error('❌ Failed to fetch keywords:', keywordsError);
      return NextResponse.json({ error: 'Failed to fetch keywords' }, { status: 500 });
    }

    console.log(`✅ Fetched ${keywords?.length || 0} keywords`);

    // Generate groups from keywords
    const groups = generateKeywordGroups(keywords || []);

    return NextResponse.json({
      groups,
      metadata: {
        totalGroups: groups.length,
        totalKeywords: keywords?.length || 0
      }
    });

  } catch (error) {
    console.error('❌ Keyword Groups API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    console.log('🔍 Keyword Groups API: Starting POST request');
    
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.error('❌ Supabase client not available');
      return NextResponse.json({ error: 'Database not available' }, { status: 503 });
    }

    // Authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.error('❌ No authorization header');
      return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);

    if (authError || !user) {
      console.error('❌ Authentication failed:', authError);
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    console.log(`✅ User authenticated: ${user.email}`);

    // Create authenticated client
    const authenticatedSupabase = await getAuthenticatedSupabaseClient();
    if (!authenticatedSupabase) {
      console.error('❌ Failed to create authenticated client');
      return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
    }

    // Parse request body
    const body = await request.json();
    const { name, description, color, keywords, categoryCode }: CreateGroupRequest = body;

    if (!name || !keywords || keywords.length === 0 || !categoryCode) {
      return NextResponse.json({ 
        error: 'Invalid input', 
        details: ['Name, keywords array, and category code are required'] 
      }, { status: 400 });
    }

    if (keywords.length > 50) {
      return NextResponse.json({ 
        error: 'Too many keywords', 
        details: ['Maximum 50 keywords allowed per group'] 
      }, { status: 400 });
    }

    console.log(`🔍 Creating group "${name}" with ${keywords.length} keywords`);

    // Validate all keywords first
    const validatedKeywords = [];
    const errors = [];

    for (const keyword of keywords) {
      const validation = validateKeywordCreate({
        keyword,
        accountCode: categoryCode,
        matchType: 'contains'
      });

      if (validation.isValid) {
        validatedKeywords.push(validation.sanitizedData!);
      } else {
        errors.push({
          keyword,
          errors: validation.errors
        });
      }
    }

    if (errors.length > 0) {
      return NextResponse.json({ 
        error: 'Validation failed', 
        details: [`${errors.length} keywords failed validation`],
        failedKeywords: errors 
      }, { status: 400 });
    }

    // Check for existing keywords
    const existingKeywords = await authenticatedSupabase
      .from('user_categorization_rules')
      .select('keyword')
      .eq('user_id', user.id)
      .eq('is_active', true)
      .in('keyword', validatedKeywords.map(k => k.keyword));

    if (existingKeywords.data && existingKeywords.data.length > 0) {
      return NextResponse.json({ 
        error: 'Duplicate keywords found', 
        details: ['Some keywords already exist'],
        duplicateKeywords: existingKeywords.data.map(k => k.keyword)
      }, { status: 409 });
    }

    // Create all keywords in the group
    const insertData = validatedKeywords.map(keyword => ({
      user_id: user.id,
      keyword: keyword.keyword,
      category_code: keyword.accountCode,
      match_type: keyword.matchType,
      usage_count: 0,
      is_active: true
    }));

    const { data: insertedKeywords, error: insertError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .insert(insertData)
      .select();

    if (insertError) {
      console.error('❌ Failed to create keywords:', insertError);
      return NextResponse.json({ 
        error: 'Failed to create keywords', 
        details: [insertError.message] 
      }, { status: 500 });
    }

    console.log(`✅ Created ${insertedKeywords?.length || 0} keywords for group "${name}"`);

    // Return the created group
    const group: KeywordGroup = {
      id: `group_${Date.now()}`,
      name,
      description: description || '',
      color: color || '#8B5CF6',
      keywords: validatedKeywords.map(k => k.keyword),
      categoryCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    return NextResponse.json({
      group,
      createdKeywords: insertedKeywords?.length || 0,
      message: `Group "${name}" created successfully with ${insertedKeywords?.length || 0} keywords`
    }, { status: 201 });

  } catch (error) {
    console.error('❌ Keyword Groups API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function generateKeywordGroups(keywords: any[]): KeywordGroup[] {
  const groups: KeywordGroup[] = [];
  
  // Group keywords by category
  const categorizedKeywords = keywords.reduce((acc, keyword) => {
    const category = keyword.category_code;
    if (!acc[category]) {
      acc[category] = [];
    }
    acc[category].push(keyword);
    return acc;
  }, {} as { [key: string]: any[] });

  // Create groups for each category
  Object.keys(categorizedKeywords).forEach(categoryCode => {
    const categoryKeywords = categorizedKeywords[categoryCode];
    
    // Get category name
    const categoryName = getCategoryName(categoryCode);
    
    // Create group
    groups.push({
      id: `group_${categoryCode}`,
      name: categoryName,
      description: `Keywords for ${categoryName} transactions`,
      color: getCategoryColor(categoryCode),
      keywords: categoryKeywords.map((k: any) => k.keyword),
      categoryCode,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });
  });

  return groups.sort((a, b) => a.name.localeCompare(b.name));
}

function getCategoryName(categoryCode: string): string {
  const categoryNames: { [code: string]: string } = {
    '200': 'Revenue',
    '310': 'Cost of Goods Sold',
    '400': 'Advertising & Marketing',
    '420': 'Meals & Entertainment',
    '433': 'Insurance',
    '437': 'Bank Charges',
    '449': 'Fuel',
    '453': 'Office Supplies',
    '455': 'General Purchases',
    '460': 'Travel & Transportation',
    '461': 'Rent',
    '465': 'Utilities'
  };
  
  return categoryNames[categoryCode] || `Category ${categoryCode}`;
}

function getCategoryColor(categoryCode: string): string {
  const categoryColors: { [code: string]: string } = {
    '200': '#10B981', // Green
    '310': '#F59E0B', // Amber
    '400': '#8B5CF6', // Purple
    '420': '#EF4444', // Red
    '433': '#3B82F6', // Blue
    '437': '#6B7280', // Gray
    '449': '#F97316', // Orange
    '453': '#06B6D4', // Cyan
    '455': '#84CC16', // Lime
    '460': '#EC4899', // Pink
    '461': '#14B8A6', // Teal
    '465': '#8B5CF6'  // Violet
  };
  
  return categoryColors[categoryCode] || '#6B7280';
}

// ============================================================================
// EXPORT INTERFACE FOR FRONTEND
// ============================================================================

export interface KeywordGroupsResponse {
  groups: KeywordGroup[];
  metadata: {
    totalGroups: number;
    totalKeywords: number;
  };
} 