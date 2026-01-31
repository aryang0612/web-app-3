import { NextRequest, NextResponse } from 'next/server';
import { UnifiedCategorizationEngine } from '../../../lib/unifiedCategorizationEngine';
import { ChartOfAccounts } from '../../../lib/chartOfAccounts';
import { openAIClient } from '../../../lib/openaiClient';
import { getCurrentUser, getSupabaseClient } from '../../../lib/supabase';
import { GoogleSearchService } from '../../../lib/googleSearchService';
import fs from 'fs';
import path from 'path';

// Enhanced categorization cache
interface CachedCategorizationResult {
  result: {
    accountCode: string;
    confidence: number;
    reasoning: string;
    suggestedKeyword?: string;
    source: string;
  };
  timestamp: number;
}

const categorizationCache = new Map<string, CachedCategorizationResult>();
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes (shorter for testing)

// Custom keyword matching function
async function checkUserCustomKeywords(description: string, userId: string | null): Promise<{
  accountCode: string;
  confidence: number;
  reasoning: string;
  source: string;
  keywordMatch?: string;
} | null> {
  if (!userId) {
    console.log('⚠️ No user ID found - skipping custom keyword check');
    return null;
  }

  try {
    const supabase = getSupabaseClient();
    if (!supabase) {
      console.log('⚠️ No Supabase client - skipping custom keyword check');
      return null;
    }

    // Fetch user's custom keywords from user_categorization_rules table
    const { data: keywords, error } = await supabase
      .from('user_categorization_rules')
      .select('*')
      .eq('user_id', userId)
      .order('confidence', { ascending: false }); // Prioritize high-confidence keywords

    if (error) {
      console.error('❌ Error fetching custom keywords:', error);
      return null;
    }

    if (!keywords || keywords.length === 0) {
      console.log('📝 No custom keywords found for user');
      return null;
    }

    console.log(`🔍 Checking against ${keywords.length} custom keywords...`);

    // Check each keyword for a match
    const descriptionLower = description.toLowerCase();
    
    for (const keyword of keywords) {
      const keywordLower = keyword.keyword.toLowerCase();
      
      // Simple contains match (can be enhanced with fuzzy matching later)
      if (descriptionLower.includes(keywordLower)) {
        console.log(`✅ Custom keyword match found: "${keyword.keyword}" -> ${keyword.account_code} (${keyword.confidence}%)`);
        
        return {
          accountCode: keyword.account_code,
          confidence: keyword.confidence,
          reasoning: `Matched custom keyword: "${keyword.keyword}". This transaction was automatically categorized based on your personal categorization rules.`,
          source: 'user-keyword',
          keywordMatch: keyword.keyword
        };
      }
    }

    console.log('❌ No custom keyword matches found');
    return null;
    
  } catch (error) {
    console.error('❌ Error checking custom keywords:', error);
    return null;
  }
}

// Manual environment loading function
function loadEnvManually() {
  try {
    const envPath = path.join(process.cwd(), '.env.local');
    if (fs.existsSync(envPath)) {
      const envContent = fs.readFileSync(envPath, 'utf8');
      const lines = envContent.split('\n');
      lines.forEach((line: string) => {
        const trimmedLine = line.trim();
        if (trimmedLine && !trimmedLine.startsWith('#') && trimmedLine.includes('=')) {
          const [key, ...valueParts] = trimmedLine.split('=');
          if (key && valueParts.length > 0) {
            const value = valueParts.join('=').trim();
            // Only set if not already in process.env
            if (!process.env[key.trim()]) {
              process.env[key.trim()] = value;
            }
          }
        }
      });
    }
  } catch (error) {
    console.error('❌ Error manually loading environment:', error);
  }
}

export async function POST(request: NextRequest) {
  // Environment check
  if (!process.env.OPENAI_API_KEY) {
    loadEnvManually();
  }

  try {
    const body = await request.json();
    
    // Validate that we have a proper request body
    if (!body || typeof body !== 'object') {
      console.error('❌ Invalid request body:', body);
      return NextResponse.json(
        { error: 'Invalid request body' },
        { status: 400 }
      );
    }
    
    // Handle both flat and nested transaction formats
    let description, amount, category, province;
    
    if (body.transaction) {
      // Nested format from frontend
      description = body.transaction.description;
      amount = body.transaction.amount;
      category = body.category;
      province = body.province || 'ON'; // Default to Ontario if not specified
    } else {
      // Flat format from direct API calls
      description = body.description;
      amount = body.amount;
      category = body.category;
      province = body.province || 'ON'; // Default to Ontario if not specified
    }

    // Initialize Chart of Accounts for the specified province
    const chartOfAccounts = ChartOfAccounts.getInstance(province);
    await chartOfAccounts.waitForInitialization();

    // Check if this is an AI button click (no category provided OR forceAI is true)
    if (!category || body.forceAI) {
      // Check cache first for performance (include province in cache key)
      const cacheKey = `${description}_${amount}_${province}`;
      const cachedResult = categorizationCache.get(cacheKey);
      
      // Skip cache if clearCache is requested
      if (cachedResult && (Date.now() - cachedResult.timestamp < CACHE_DURATION) && !body.clearCache) {
        console.log('🔄 Using cached result for:', description);
        return NextResponse.json({
          ...cachedResult.result,
          reasoning: cachedResult.result.reasoning || 'Previously categorized with AI', // Ensure reasoning is included
          source: cachedResult.result.source || 'cached'
        });
      }
      
      console.log('🤖 AI button clicked - checking user keywords first...');
      console.log(`📝 Transaction details: "${description}" (${amount})`);
      console.log(`🏛️ Province: ${province}`);
      
      // Get current user for custom keyword checking
      let currentUser = null;
      let userId = null;
      
      // Try to get user from Authorization header first
      const authHeader = request.headers.get('authorization');
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        const supabase = getSupabaseClient();
        if (supabase) {
          const { data: { user }, error: authError } = await supabase.auth.getUser(token);
          if (!authError && user) {
            currentUser = user;
            userId = user.id;
            console.log(`✅ Authenticated user found via header: ${user.email}`);
          }
        }
      }
      
      // Fallback to getCurrentUser() if no header auth
      if (!currentUser) {
        currentUser = await getCurrentUser();
        userId = currentUser?.id;
        
                 if (userId) {
           console.log(`✅ Authenticated user found via session: ${currentUser?.email}`);
         } else {
           console.log('⚠️ No authenticated user found');
         }
      }
      
      // First, check for user custom keywords
      const customKeywordResult = await checkUserCustomKeywords(description, userId || null);
      
      if (customKeywordResult) {
        console.log('🏷️ Using custom keyword result:', customKeywordResult);
        
        // Cache the custom keyword result
        categorizationCache.set(cacheKey, {
          result: customKeywordResult,
          timestamp: Date.now()
        });
        
        return NextResponse.json(customKeywordResult);
      }
      
      // If no custom keyword match, proceed with ChatGPT as before
      console.log('🤖 No custom keyword match - calling ChatGPT for reasoning...');
      
      // Try to get merchant information from Google search first
      let merchantInfo = null;
      const googleSearchService = GoogleSearchService.getInstance();
      
      if (googleSearchService.isAvailable()) {
        console.log('🔍 Attempting Google search for merchant information...');
        merchantInfo = await googleSearchService.searchMerchantInfo(description);
        
        if (merchantInfo) {
          console.log(`✅ Found merchant info: ${merchantInfo.name} (${merchantInfo.businessType}) - ${merchantInfo.description}`);
        } else {
          console.log('❌ No merchant information found via Google search');
        }
      } else {
        console.log('⚠️ Google Search API not configured - proceeding without merchant research');
      }
      
      // AI Button should ALWAYS go to ChatGPT for reasoning
      const openaiKey = process.env.OPENAI_API_KEY;
      if (!openaiKey || openaiKey.length < 10) {
        console.warn('⚠️ No OpenAI API key found, falling back to unified engine');
        
        const unifiedEngine = UnifiedCategorizationEngine.getInstance(province, userId || undefined);
        await unifiedEngine.initialize();
        const transaction = {
          id: Date.now().toString(),
          description,
          originalDescription: description,
          amount,
          date: new Date().toISOString().split('T')[0]
        };
        const result = await unifiedEngine.categorizeTransaction(transaction);
        
        return NextResponse.json({
          accountCode: result.accountCode || '453',
          confidence: result.confidence || 30,
          reasoning: result.reasoning || 'No AI key available, using pattern matching',
          suggestedKeyword: result.suggestedKeyword,
          source: result.source || 'local'
        });
      }

      console.log('🤖 Calling ChatGPT for categorization...');
      
      try {
        // Import OpenAI client
        const { openAIClient } = await import('../../../lib/openaiClient');
        
        // Get all accounts for the specified province
        const accounts = chartOfAccounts.getAllAccounts();
        const accountsList = accounts.map((acc: any) => `${acc.code} - ${acc.name}`).join('\n');

        // Build the prompt for OpenAI
        const prompt = `You are an expert Canadian accountant analyzing business transactions for proper categorization.

TRANSACTION TO ANALYZE:
Description: "${description}"
Amount: ${amount}
Province: ${province}

AVAILABLE ACCOUNT CODES FOR ${province}:
${accountsList}

TASK: Analyze this transaction and categorize it using ONLY the account codes from the list above.

ANALYSIS APPROACH:
1. **First, understand what the transaction actually is** - read the description carefully
2. **Consider the business context** - is this for business operations or personal use?
3. **Analyze the amount** - positive amounts are typically revenue, negative amounts are expenses
4. **Look for specific business patterns** - utilities, services, supplies, etc.
5. **Use the most specific and appropriate account code** - avoid generic categories when more specific ones exist

KEY PRINCIPLES:
- **Be intelligent and contextual** - don't rely on rigid rules, actually understand the transaction
- **Consider the business type** - what kind of business would make this transaction?
- **Use common sense** - if it looks like a utility bill, categorize it as a utility
- **Be consistent** - similar transactions should be categorized the same way
- **Avoid over-categorizing as "Supplies"** - only use supplies for actual office/business supplies

EXAMPLES OF GOOD CATEGORIZATION:
- "Hydro bill payment" → 442 (Electricity)
- "Gas station purchase" → 449 (Motor Vehicle Expenses) 
- "Office supplies from Staples" → 455 (Supplies and Small Tools)
- "Restaurant meal" → 420 (Entertainment)
- "Software subscription" → 485 (Subscriptions)
- "Legal consultation" → 441 (Legal expenses)
- "Insurance payment" → 433 (Insurance)
- "Internet service" → 489 (Telephone & Internet)
- "Customer payment" → 200 (Sales Revenue)
- "Bank fees" → 404 (Bank Charges)

RESPONSE FORMAT:
You must respond with EXACTLY this format:
ACCOUNT_CODE: [code]
CONFIDENCE: [0-100]%
REASONING: [clear explanation of why this account was chosen based on the actual transaction]`;

        const completion = await openAIClient.createChatCompletion([
          {
            role: 'system',
            content: 'You are an expert Canadian accountant with deep knowledge of business transaction categorization. You analyze transactions intelligently and provide clear, accurate categorization with detailed reasoning.'
          },
          {
            role: 'user',
            content: prompt
          }
        ], {
          model: 'gpt-4o', // Use the most advanced model
          maxTokens: 1000,
          temperature: 0.2 // Slightly higher for more creative analysis
        });

        if (completion.success && completion.response) {
          console.log('🤖 ChatGPT response:', completion.response);

          // Parse the response
          const lines = completion.response.split('\n');
          let accountCode = '';
          let confidence = 0;
          let reasoning = '';
          let suggestedKeyword = '';

          lines.forEach((line: string) => {
            if (line.startsWith('ACCOUNT_CODE:')) {
              accountCode = line.split(':')[1].trim();
            } else if (line.startsWith('CONFIDENCE:')) {
              confidence = parseInt(line.split(':')[1].replace('%', '').trim());
            } else if (line.startsWith('REASONING:')) {
              reasoning = line.split(':')[1].trim();
            } else if (line.startsWith('KEYWORD:')) {
              suggestedKeyword = line.split(':')[1].trim();
            }
          });

          // Validate that the account code exists in the province's chart of accounts
          const accountExists = chartOfAccounts.getAccount(accountCode);
          if (!accountExists) {
            console.warn(`⚠️ Account code ${accountCode} not found in ${province} chart of accounts. Using fallback.`);
            // Fall back to local categorization with correct province (using unified engine)
            const currentUser = await getCurrentUser();
            const userId = currentUser?.id;
            const unifiedEngine = UnifiedCategorizationEngine.getInstance(province, userId || undefined);
            await unifiedEngine.initialize();
            const transaction = {
              id: Date.now().toString(),
              description,
              originalDescription: description,
              amount,
              date: new Date().toISOString().split('T')[0]
            };
            const result = await unifiedEngine.categorizeTransaction(transaction);
            return NextResponse.json({
              accountCode: result.accountCode,
              confidence: result.confidence,
              reasoning: result.reasoning,
              suggestedKeyword: result.suggestedKeyword,
              source: result.source
            });
          }

          // CRITICAL VALIDATION: Ensure transaction amount and account type make logical sense
          const accountInfo = accountExists;
          const isNegativeAmount = amount < 0; // Outflow (money going out)
          const isPositiveAmount = amount > 0; // Inflow (money coming in)
          
          // Define account type validation rules
          const revenueAccounts = ['200', '220', '260', '270']; // Revenue accounts
          const expenseAccounts = ['300', '310', '312', '314', '315', '400', '404', '408', '412', '416', '420', '424', '429', '433', '437', '441', '442', '445', '447', '449', '453', '455', '461', '462', '465', '468', '469', '473', '485', '489', '493', '497', '501', '502', '505', '507', '508']; // Expense and cost accounts
          const transferAccounts = ['877']; // Special transfer accounts (can be either positive or negative)
          const assetLiabilityAccounts = ['610', '615', '620', '630', '640', '710', '711', '800', '820']; // Assets, liabilities, tax accounts

          let validationError = false;
          let correctedAccountCode = accountCode;
          let correctedReasoning = reasoning;

          // Check for logical inconsistencies
          if (isNegativeAmount && revenueAccounts.includes(accountCode)) {
            // Negative amount categorized as revenue - this is wrong!
            console.warn(`🚨 VALIDATION ERROR: Negative amount ($${amount}) categorized as Revenue account (${accountCode}). This is illogical!`);
            validationError = true;
            
            // Auto-correct to a more appropriate expense account
            if (description.toLowerCase().includes('fee') || description.toLowerCase().includes('charge')) {
              correctedAccountCode = '404'; // Bank Fees
              correctedReasoning = `Auto-corrected: Negative amount cannot be revenue. "${description}" appears to be a fee, categorized as Bank Fees (404).`;
            } else if (description.toLowerCase().includes('gas') || description.toLowerCase().includes('fuel')) {
              correctedAccountCode = '449'; // Motor Vehicle Expenses
              correctedReasoning = `Auto-corrected: Negative amount cannot be revenue. "${description}" appears to be fuel expense, categorized as Motor Vehicle Expenses (449).`;
            } else {
              correctedAccountCode = '455'; // General supplies as fallback
              correctedReasoning = `Auto-corrected: Negative amount cannot be revenue. "${description}" categorized as general business expense under Supplies and Small Tools (455).`;
            }
          } else if (isPositiveAmount && expenseAccounts.includes(accountCode)) {
            // Positive amount categorized as expense - this is wrong!
            console.warn(`🚨 VALIDATION ERROR: Positive amount ($${amount}) categorized as Expense account (${accountCode}). This is illogical!`);
            validationError = true;
            
            // Auto-correct to revenue account
            correctedAccountCode = '200'; // Sales Revenue
            correctedReasoning = `Auto-corrected: Positive amount cannot be an expense. "${description}" appears to be business income, categorized as Sales Revenue (200).`;
          }

          // Log validation results
          if (validationError) {
            console.log(`✅ VALIDATION CORRECTED: Original: ${accountCode} → Corrected: ${correctedAccountCode}`);
            confidence = Math.max(confidence - 20, 50); // Reduce confidence due to correction
          } else {
            console.log(`✅ VALIDATION PASSED: Amount $${amount} correctly categorized as ${accountInfo.type} account (${accountCode})`);
          }

          // Use the corrected reasoning without merchant research in the text
          let enhancedReasoning = correctedReasoning;

          const result = {
            accountCode: correctedAccountCode,
            confidence: Math.min(confidence, 100),
            reasoning: enhancedReasoning,
            suggestedKeyword,
            source: validationError ? 'chatgpt-corrected' : merchantInfo ? 'chatgpt-with-research' : 'chatgpt',
            merchantInfo: merchantInfo ? {
              name: merchantInfo.name,
              businessType: merchantInfo.businessType,
              description: merchantInfo.description,
              confidence: merchantInfo.confidence
            } : undefined
          };

          // Cache the result (include province in cache key)
          categorizationCache.set(cacheKey, {
            result,
            timestamp: Date.now()
          });

          console.log('✅ ChatGPT categorization successful:', result);
          return NextResponse.json(result);
        }
      } catch (error) {
        console.error('❌ ChatGPT API error:', error);
        // Fall back to local categorization with correct province (using unified engine)
        const currentUser = await getCurrentUser();
        const userId = currentUser?.id;
        const unifiedEngine = UnifiedCategorizationEngine.getInstance(province, userId || undefined);
        await unifiedEngine.initialize();
        const transaction = {
          id: Date.now().toString(),
          description,
          originalDescription: description,
          amount,
          date: new Date().toISOString().split('T')[0]
        };
        const result = await unifiedEngine.categorizeTransaction(transaction);
        return NextResponse.json({
          accountCode: result.accountCode,
          confidence: result.confidence,
          reasoning: result.reasoning,
          suggestedKeyword: result.suggestedKeyword,
          source: result.source
        });
      }
    }

    // If we get here, something went wrong
    console.error('❌ No categorization result available');
    return NextResponse.json(
      { error: 'No categorization result available' },
      { status: 500 }
    );

  } catch (error) {
    console.error('❌ API route error:', error);
    return NextResponse.json(
      { error: 'Failed to process categorization request' },
      { status: 500 }
    );
  }
} 