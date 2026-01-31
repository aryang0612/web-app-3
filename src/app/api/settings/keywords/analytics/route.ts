import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';

// ============================================================================
// KEYWORD USAGE ANALYTICS
// ============================================================================

interface KeywordStats {
  id: string;
  keyword: string;
  category: string;
  matchType: string;
  usageCount: number;
  lastUsed: string | null;
  effectiveness: number;
  accuracy: number;
  createdAt: string;
  updatedAt: string;
}

interface AnalyticsResponse {
  overview: {
    totalKeywords: number;
    activeKeywords: number;
    totalUsage: number;
    averageEffectiveness: number;
    mostUsedKeyword: string | null;
    leastUsedKeywords: number;
  };
  topPerformingKeywords: KeywordStats[];
  categoryBreakdown: {
    [categoryCode: string]: {
      categoryName: string;
      keywordCount: number;
      totalUsage: number;
      averageEffectiveness: number;
    };
  };
  usageTrends: {
    dailyUsage: { date: string; count: number; }[];
    weeklyUsage: { week: string; count: number; }[];
    monthlyUsage: { month: string; count: number; }[];
  };
  recommendations: {
    keywordsToOptimize: string[];
    keywordsToRemove: string[];
    suggestedImprovements: string[];
  };
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Keyword Analytics API: Starting analytics request');
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const timeRange = searchParams.get('timeRange') || '30d';
    const category = searchParams.get('category');
    const includeInactive = searchParams.get('includeInactive') === 'true';
    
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

    const { data: { user }, error: authError } = await supabase.auth.getUser();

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

    // Build base query
    let query = authenticatedSupabase
      .from('user_categorization_rules')
      .select('*')
      .eq('user_id', user.id);

    // Apply filters
    if (!includeInactive) {
      query = query.eq('is_active', true);
    }

    if (category) {
      query = query.eq('category_code', category);
    }

    // Fetch keywords
    const { data: keywords, error: keywordsError } = await query;

    if (keywordsError) {
      console.error('❌ Failed to fetch keywords:', keywordsError);
      return NextResponse.json({ error: 'Failed to fetch keywords' }, { status: 500 });
    }

    console.log(`✅ Fetched ${keywords?.length || 0} keywords for analytics`);

    // Generate analytics
    const analytics = await generateAnalytics(keywords || [], timeRange, authenticatedSupabase);

    return NextResponse.json(analytics);

  } catch (error) {
    console.error('❌ Keyword Analytics API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// ANALYTICS GENERATOR
// ============================================================================

async function generateAnalytics(
  keywords: any[],
  timeRange: string,
  supabase: any
): Promise<AnalyticsResponse> {
  console.log('🔍 Generating keyword analytics');
  
  // Calculate overview stats
  const totalKeywords = keywords.length;
  const activeKeywords = keywords.filter(k => k.is_active).length;
  const totalUsage = keywords.reduce((sum, k) => sum + (k.usage_count || 0), 0);
  const averageEffectiveness = keywords.length > 0 ? 
    keywords.reduce((sum, k) => sum + calculateEffectiveness(k), 0) / keywords.length : 0;
  
  // Find most used keyword
  const mostUsedKeyword = keywords.reduce((max, k) => 
    (k.usage_count || 0) > (max?.usage_count || 0) ? k : max, null);
  
  // Count unused keywords
  const leastUsedKeywords = keywords.filter(k => (k.usage_count || 0) === 0).length;

  // Transform keywords to stats format
  const keywordStats: KeywordStats[] = keywords.map(k => ({
    id: k.id,
    keyword: k.keyword,
    category: k.category_code,
    matchType: k.match_type,
    usageCount: k.usage_count || 0,
    lastUsed: k.updated_at,
    effectiveness: calculateEffectiveness(k),
    accuracy: calculateAccuracy(k),
    createdAt: k.created_at,
    updatedAt: k.updated_at
  }));

  // Sort by effectiveness for top performers
  const topPerformingKeywords = keywordStats
    .sort((a, b) => b.effectiveness - a.effectiveness)
    .slice(0, 10);

  // Generate category breakdown
  const categoryBreakdown = generateCategoryBreakdown(keywordStats);

  // Generate usage trends (simulated for now)
  const usageTrends = generateUsageTrends(keywordStats, timeRange);

  // Generate recommendations
  const recommendations = generateRecommendations(keywordStats);

  return {
    overview: {
      totalKeywords,
      activeKeywords,
      totalUsage,
      averageEffectiveness: Math.round(averageEffectiveness * 100) / 100,
      mostUsedKeyword: mostUsedKeyword?.keyword || null,
      leastUsedKeywords
    },
    topPerformingKeywords,
    categoryBreakdown,
    usageTrends,
    recommendations
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function calculateEffectiveness(keyword: any): number {
  // Effectiveness based on usage count and recency
  const usageCount = keyword.usage_count || 0;
  const daysSinceCreated = keyword.created_at ? 
    Math.max(1, Math.floor((Date.now() - new Date(keyword.created_at).getTime()) / (1000 * 60 * 60 * 24))) : 1;
  
  // Higher usage and more recent creation = higher effectiveness
  return Math.min(100, (usageCount / daysSinceCreated) * 10);
}

function calculateAccuracy(keyword: any): number {
  // Simulated accuracy - in real implementation, this would be based on user feedback
  const usageCount = keyword.usage_count || 0;
  const baseAccuracy = 85; // Base accuracy percentage
  
  // Higher usage generally indicates higher accuracy
  return Math.min(100, baseAccuracy + (usageCount * 0.5));
}

function generateCategoryBreakdown(keywordStats: KeywordStats[]): { [categoryCode: string]: any } {
  const categoryMap: { [categoryCode: string]: any } = {};
  
  // Category code to name mapping (simplified)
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

  keywordStats.forEach(stat => {
    const categoryCode = stat.category;
    
    if (!categoryMap[categoryCode]) {
      categoryMap[categoryCode] = {
        categoryName: categoryNames[categoryCode] || `Category ${categoryCode}`,
        keywordCount: 0,
        totalUsage: 0,
        averageEffectiveness: 0
      };
    }
    
    categoryMap[categoryCode].keywordCount++;
    categoryMap[categoryCode].totalUsage += stat.usageCount;
    categoryMap[categoryCode].averageEffectiveness += stat.effectiveness;
  });

  // Calculate averages
  Object.keys(categoryMap).forEach(categoryCode => {
    const category = categoryMap[categoryCode];
    category.averageEffectiveness = Math.round((category.averageEffectiveness / category.keywordCount) * 100) / 100;
  });

  return categoryMap;
}

function generateUsageTrends(keywordStats: KeywordStats[], timeRange: string): any {
  // Simulated usage trends - in real implementation, this would query actual transaction data
  const now = new Date();
  const days = timeRange === '7d' ? 7 : timeRange === '90d' ? 90 : 30;
  
  const dailyUsage = [];
  const weeklyUsage = [];
  const monthlyUsage = [];

  // Generate daily usage (last 30 days)
  for (let i = days - 1; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - i);
    
    // Simulate usage based on keyword effectiveness
    const simulatedUsage = Math.floor(Math.random() * 50) + 
      keywordStats.reduce((sum, stat) => sum + stat.usageCount, 0) / days;
    
    dailyUsage.push({
      date: date.toISOString().split('T')[0],
      count: Math.floor(simulatedUsage)
    });
  }

  // Generate weekly usage (last 12 weeks)
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now);
    date.setDate(date.getDate() - (i * 7));
    
    const weekStart = new Date(date);
    weekStart.setDate(date.getDate() - date.getDay());
    
    const simulatedUsage = Math.floor(Math.random() * 200) + 
      keywordStats.reduce((sum, stat) => sum + stat.usageCount, 0) / 12;
    
    weeklyUsage.push({
      week: weekStart.toISOString().split('T')[0],
      count: Math.floor(simulatedUsage)
    });
  }

  // Generate monthly usage (last 12 months)
  for (let i = 11; i >= 0; i--) {
    const date = new Date(now);
    date.setMonth(date.getMonth() - i);
    
    const simulatedUsage = Math.floor(Math.random() * 500) + 
      keywordStats.reduce((sum, stat) => sum + stat.usageCount, 0) / 12;
    
    monthlyUsage.push({
      month: date.toISOString().substring(0, 7),
      count: Math.floor(simulatedUsage)
    });
  }

  return {
    dailyUsage,
    weeklyUsage,
    monthlyUsage
  };
}

function generateRecommendations(keywordStats: KeywordStats[]): any {
  // Keywords with low effectiveness that could be optimized
  const keywordsToOptimize = keywordStats
    .filter(stat => stat.effectiveness < 20 && stat.usageCount > 0)
    .map(stat => stat.keyword)
    .slice(0, 5);

  // Keywords with no usage that could be removed
  const keywordsToRemove = keywordStats
    .filter(stat => stat.usageCount === 0)
    .map(stat => stat.keyword)
    .slice(0, 5);

  // General suggestions
  const suggestedImprovements = [
    'Consider using more specific keywords for better matching accuracy',
    'Review keywords with zero usage and remove if not needed',
    'Add keywords for frequently occurring transactions',
    'Use regex patterns for complex transaction descriptions',
    'Group similar keywords for better organization'
  ].filter((_, index) => index < 3); // Show top 3 suggestions

  return {
    keywordsToOptimize,
    keywordsToRemove,
    suggestedImprovements
  };
}

// ============================================================================
// USAGE TRACKING HELPER (for future integration)
// ============================================================================

async function trackKeywordUsage(keywordId: string, supabase: any): Promise<void> {
  try {
    // Increment usage count and update last used timestamp
    await supabase
      .from('user_categorization_rules')
      .update({
        usage_count: supabase.raw('usage_count + 1'),
        updated_at: new Date().toISOString()
      })
      .eq('id', keywordId);
  } catch (error) {
    console.error('❌ Failed to track keyword usage:', error);
  }
} 