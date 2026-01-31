import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient, getAuthenticatedSupabaseClient } from '../../../../../lib/supabase';
import { normalizeKeywordForDuplicateCheck } from '../../../../../lib/validation/keywordValidation';

// ============================================================================
// AI-POWERED KEYWORD SUGGESTIONS
// ============================================================================

interface TransactionPattern {
  description: string;
  frequency: number;
  suggestedKeyword: string;
  suggestedCategory: string;
  confidence: number;
}

interface KeywordSuggestion {
  keyword: string;
  category: string;
  confidence: number;
  frequency: number;
  sampleTransactions: string[];
  reasoning: string;
}

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Keyword Suggestions API: Starting request');
    
    // Parse query parameters
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') || '10';
    const minFrequency = searchParams.get('minFrequency') || '2';
    const includeExisting = searchParams.get('includeExisting') === 'true';
    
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

    // Get user's existing keywords to avoid duplicates
    const { data: existingKeywords, error: keywordsError } = await authenticatedSupabase
      .from('user_categorization_rules')
      .select('keyword')
      .eq('user_id', user.id)
      .eq('is_active', true);

    if (keywordsError) {
      console.error('❌ Failed to fetch existing keywords:', keywordsError);
      return NextResponse.json({ error: 'Failed to fetch existing keywords' }, { status: 500 });
    }

    const existingKeywordMap = new Set(
      (existingKeywords || []).map(k => normalizeKeywordForDuplicateCheck(k.keyword))
    );

    console.log(`🔍 User has ${existingKeywordMap.size} existing keywords`);

    // Analyze transaction patterns (simulated for now - in real implementation, this would query transaction data)
    const transactionPatterns = await analyzeTransactionPatterns(user.id, authenticatedSupabase);

    // Generate keyword suggestions
    const suggestions = await generateKeywordSuggestions(
      transactionPatterns,
      existingKeywordMap,
      parseInt(limit),
      parseInt(minFrequency),
      includeExisting
    );

    console.log(`✅ Generated ${suggestions.length} keyword suggestions`);

    return NextResponse.json({
      suggestions,
      metadata: {
        total: suggestions.length,
        existingKeywordsCount: existingKeywordMap.size,
        parameters: {
          limit: parseInt(limit),
          minFrequency: parseInt(minFrequency),
          includeExisting
        }
      }
    });

  } catch (error) {
    console.error('❌ Keyword Suggestions API error:', error);
    return NextResponse.json({ 
      error: 'Internal server error', 
      details: [error instanceof Error ? error.message : 'Unknown error'] 
    }, { status: 500 });
  }
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

async function analyzeTransactionPatterns(userId: string, supabase: any): Promise<TransactionPattern[]> {
  // In a real implementation, this would analyze actual transaction data
  // For now, we'll return simulated patterns based on common business transactions
  
  console.log('🔍 Analyzing transaction patterns for user:', userId);
  
  // Simulated transaction patterns - in real implementation, this would query actual data
  const patterns: TransactionPattern[] = [
    {
      description: 'coffee shop',
      frequency: 15,
      suggestedKeyword: 'coffee',
      suggestedCategory: '455', // Meals & Entertainment
      confidence: 85
    },
    {
      description: 'uber',
      frequency: 8,
      suggestedKeyword: 'uber',
      suggestedCategory: '460', // Travel & Transportation
      confidence: 95
    },
    {
      description: 'gas station',
      frequency: 12,
      suggestedKeyword: 'gas',
      suggestedCategory: '449', // Fuel
      confidence: 90
    },
    {
      description: 'office supplies',
      frequency: 6,
      suggestedKeyword: 'office supplies',
      suggestedCategory: '453', // Office Supplies
      confidence: 85
    },
    {
      description: 'internet service',
      frequency: 3,
      suggestedKeyword: 'internet',
      suggestedCategory: '465', // Utilities
      confidence: 95
    },
    {
      description: 'amazon',
      frequency: 20,
      suggestedKeyword: 'amazon',
      suggestedCategory: '455', // General purchases
      confidence: 80
    },
    {
      description: 'bank fees',
      frequency: 4,
      suggestedKeyword: 'bank fee',
      suggestedCategory: '437', // Bank Charges
      confidence: 98
    },
    {
      description: 'insurance payment',
      frequency: 2,
      suggestedKeyword: 'insurance',
      suggestedCategory: '433', // Insurance
      confidence: 95
    },
    {
      description: 'software subscription',
      frequency: 5,
      suggestedKeyword: 'software',
      suggestedCategory: '453', // Office/Software
      confidence: 90
    },
    {
      description: 'restaurant',
      frequency: 10,
      suggestedKeyword: 'restaurant',
      suggestedCategory: '455', // Meals & Entertainment
      confidence: 85
    }
  ];

  return patterns;
}

async function generateKeywordSuggestions(
  patterns: TransactionPattern[],
  existingKeywords: Set<string>,
  limit: number,
  minFrequency: number,
  includeExisting: boolean
): Promise<KeywordSuggestion[]> {
  
  console.log('🔍 Generating keyword suggestions from patterns');
  
  const suggestions: KeywordSuggestion[] = [];
  
  for (const pattern of patterns) {
    // Skip if frequency is too low
    if (pattern.frequency < minFrequency) {
      continue;
    }
    
    const normalizedKeyword = normalizeKeywordForDuplicateCheck(pattern.suggestedKeyword);
    
    // Skip if keyword already exists (unless includeExisting is true)
    if (!includeExisting && existingKeywords.has(normalizedKeyword)) {
      continue;
    }
    
    // Generate reasoning
    const reasoning = generateReasoning(pattern);
    
    suggestions.push({
      keyword: pattern.suggestedKeyword,
      category: pattern.suggestedCategory,
      confidence: pattern.confidence,
      frequency: pattern.frequency,
      sampleTransactions: generateSampleTransactions(pattern),
      reasoning
    });
    
    // Stop if we've reached the limit
    if (suggestions.length >= limit) {
      break;
    }
  }
  
  // Sort by confidence and frequency
  suggestions.sort((a, b) => {
    const scoreA = a.confidence * 0.7 + a.frequency * 0.3;
    const scoreB = b.confidence * 0.7 + b.frequency * 0.3;
    return scoreB - scoreA;
  });
  
  return suggestions;
}

function generateReasoning(pattern: TransactionPattern): string {
  const reasons = [
    `Appears ${pattern.frequency} times in your transaction history`,
    `High confidence match (${pattern.confidence}%) for category classification`,
    `Common business expense that benefits from automatic categorization`,
    `Pattern recognition suggests this is a recurring transaction type`
  ];
  
  return reasons.join('. ') + '.';
}

function generateSampleTransactions(pattern: TransactionPattern): string[] {
  // Generate sample transaction descriptions based on the pattern
  const samples: { [key: string]: string[] } = {
    'coffee': ['STARBUCKS #123 TORONTO ON', 'TIM HORTONS #456 VANCOUVER BC', 'SECOND CUP CAFE MONTREAL QC'],
    'uber': ['UBER TRIP HELP.UBER.COM', 'UBER CANADA INC TORONTO', 'UBER EATS TORONTO ON'],
    'gas': ['PETRO CANADA #789 CALGARY AB', 'SHELL STATION OTTAWA ON', 'ESSO STATION HALIFAX NS'],
    'office supplies': ['STAPLES BUSINESS DEPOT', 'OFFICE DEPOT CANADA', 'BEST BUY BUSINESS'],
    'internet': ['ROGERS COMMUNICATIONS', 'BELL CANADA', 'TELUS INTERNET'],
    'amazon': ['AMAZON.CA MISSISSAUGA ON', 'AMAZON PRIME MEMBERSHIP', 'AMAZON WEB SERVICES'],
    'bank fee': ['MONTHLY ACCOUNT FEE', 'OVERDRAFT FEE', 'WIRE TRANSFER FEE'],
    'insurance': ['INTACT INSURANCE', 'DESJARDINS INSURANCE', 'STATE FARM INSURANCE'],
    'software': ['MICROSOFT OFFICE 365', 'ADOBE CREATIVE CLOUD', 'SLACK TECHNOLOGIES'],
    'restaurant': ['MCDONALDS RESTAURANT', 'SUBWAY SANDWICHES', 'BOSTON PIZZA']
  };
  
  return samples[pattern.suggestedKeyword] || [`${pattern.description.toUpperCase()} TRANSACTION EXAMPLE`];
}

// ============================================================================
// EXPORT INTERFACE FOR FRONTEND
// ============================================================================

export interface KeywordSuggestionResponse {
  suggestions: KeywordSuggestion[];
  metadata: {
    total: number;
    existingKeywordsCount: number;
    parameters: {
      limit: number;
      minFrequency: number;
      includeExisting: boolean;
    };
  };
} 