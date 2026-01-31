interface GoogleSearchResult {
  title: string;
  snippet: string;
  link: string;
}

interface MerchantInfo {
  name: string;
  businessType: string;
  description: string;
  confidence: number;
  source: string;
}

export class GoogleSearchService {
  private static instance: GoogleSearchService;
  private apiKey: string;
  private searchEngineId: string;

  private constructor() {
    this.apiKey = process.env.GOOGLE_SEARCH_API_KEY || '';
    this.searchEngineId = process.env.GOOGLE_SEARCH_ENGINE_ID || '';
  }

  public static getInstance(): GoogleSearchService {
    if (!GoogleSearchService.instance) {
      GoogleSearchService.instance = new GoogleSearchService();
    }
    return GoogleSearchService.instance;
  }

  /**
   * Extract merchant name from transaction description
   */
  private extractMerchantName(description: string): string {
    // Remove common transaction prefixes
    const prefixes = [
      'DEBIT CARD PURCHASE',
      'POS PURCHASE',
      'INTERAC E-TRANSFER',
      'ATM WITHDRAWAL',
      'BANK TRANSFER',
      'AUTOMATIC PAYMENT',
      'PRE-AUTHORIZED PAYMENT',
      'DIRECT DEBIT',
      'DIRECT DEPOSIT',
      'CREDIT CARD PURCHASE',
      'ONLINE PURCHASE',
      'PURCHASE',
      'PAYMENT',
      'TRANSFER',
      'DEPOSIT',
      'WITHDRAWAL'
    ];

    let merchantName = description.toUpperCase();
    
    // Remove prefixes
    for (const prefix of prefixes) {
      if (merchantName.includes(prefix)) {
        merchantName = merchantName.replace(prefix, '').trim();
        break;
      }
    }

    // Clean up common suffixes
    const suffixes = [
      'POS',
      'ATM',
      'ONLINE',
      'CARD',
      'PURCHASE',
      'PAYMENT',
      'TRANSACTION'
    ];

    for (const suffix of suffixes) {
      if (merchantName.endsWith(suffix)) {
        merchantName = merchantName.replace(new RegExp(`\\s*${suffix}$`), '').trim();
      }
    }

    // Remove extra spaces and clean up
    merchantName = merchantName.replace(/\s+/g, ' ').trim();
    
    // Special handling for businesses with numbers (like "TRIPLE 0 #513")
    if (merchantName.includes('#') || merchantName.includes('NO.') || merchantName.includes('NUMBER')) {
      // Keep the full merchant name including numbers
      return merchantName || description;
    }
    
    return merchantName || description;
  }

  /**
   * Search for merchant information using web search
   */
  async searchMerchantInfo(description: string): Promise<MerchantInfo | null> {
    try {
      const merchantName = this.extractMerchantName(description);
      
      if (!merchantName || merchantName.length < 3) {
        console.log('⚠️ Merchant name too short for search:', merchantName);
        return null;
      }

      console.log(`🔍 Searching web for merchant: "${merchantName}"`);

      // Try web search first for real merchant information
      const webInfo = await this.searchWebForMerchant(merchantName);
      if (webInfo) {
        console.log(`✅ Web search successful for "${merchantName}":`, webInfo);
        return webInfo;
      }

      // Fallback to pattern matching for known merchants
      const patternInfo = this.analyzeMerchantPattern(merchantName);
      if (patternInfo) {
        console.log(`✅ Pattern match found for "${merchantName}":`, patternInfo);
        return patternInfo;
      }

      // Final fallback to intelligent analysis
      const intelligentInfo = this.analyzeMerchantIntelligently(merchantName);
      if (intelligentInfo) {
        console.log(`✅ Intelligent analysis for "${merchantName}":`, intelligentInfo);
        return intelligentInfo;
      }

      console.log('❌ No merchant information found for:', merchantName);
      return null;

    } catch (error) {
      console.error('❌ Merchant analysis error:', error);
      return null;
    }
  }

  /**
   * Search web for merchant information using multiple APIs
   */
  private async searchWebForMerchant(merchantName: string): Promise<MerchantInfo | null> {
    try {
      // Try using SerpAPI (free tier available) or similar search API
      const searchQuery = encodeURIComponent(`${merchantName} restaurant business company`);
      
      // Method 1: Try DuckDuckGo API
      try {
        const ddgResponse = await fetch(`https://api.duckduckgo.com/?q=${searchQuery}&format=json&no_html=1&skip_disambig=1`);
        if (ddgResponse.ok) {
          const data = await ddgResponse.json();
          if (data.Abstract && data.Abstract.length > 0) {
            const businessType = this.analyzeBusinessTypeFromText(data.Abstract, merchantName);
            return {
              name: merchantName,
              businessType: businessType.type,
              description: data.Abstract.substring(0, 200) + '...',
              confidence: businessType.confidence,
              source: 'web_search'
            };
          }
        }
      } catch (error) {
        console.log('❌ DuckDuckGo API failed, trying alternative...');
      }

      // Method 2: Try using a free search API (SerpAPI free tier)
      try {
        const serpApiKey = process.env.SERP_API_KEY;
        if (serpApiKey) {
          const serpResponse = await fetch(`https://serpapi.com/search.json?engine=google&q=${searchQuery}&api_key=${serpApiKey}&num=3`);
          if (serpResponse.ok) {
            const data = await serpResponse.json();
            if (data.organic_results && data.organic_results.length > 0) {
              const firstResult = data.organic_results[0];
              const businessType = this.analyzeBusinessTypeFromText(firstResult.snippet, merchantName);
              return {
                name: merchantName,
                businessType: businessType.type,
                description: firstResult.snippet.substring(0, 200) + '...',
                confidence: businessType.confidence,
                source: 'web_search'
              };
            }
          }
        }
      } catch (error) {
        console.log('❌ SerpAPI failed, trying alternative...');
      }

            // Method 3: Try using a simple web scraping approach with better analysis
      try {
        const searchUrl = `https://www.google.com/search?q=${searchQuery}`;
        const response = await fetch(searchUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        });
        
        if (response.ok) {
          const html = await response.text();
          
          // Extract meaningful information from search results
          const extractedInfo = this.extractBusinessInfoFromHTML(html, merchantName);
          
          if (extractedInfo) {
            return extractedInfo;
          }
          
          // Fallback to simple text analysis
          const businessType = this.analyzeBusinessTypeFromText(html, merchantName);
          
          // Be more conservative - don't default to restaurant
          if (businessType.type === 'restaurant' && !merchantName.toLowerCase().includes('restaurant') && 
              !merchantName.toLowerCase().includes('cafe') && !merchantName.toLowerCase().includes('food')) {
            // If web search suggests restaurant but name doesn't indicate food, be more conservative
            return {
              name: merchantName,
              businessType: 'general_business',
              description: `Found information about ${merchantName} online`,
              confidence: 70,
              source: 'web_search'
            };
          }
          
          return {
            name: merchantName,
            businessType: businessType.type,
            description: `Found information about ${merchantName} online`,
            confidence: businessType.confidence,
            source: 'web_search'
          };
        }
      } catch (error) {
        console.log('❌ Web scraping failed');
      }

      return null;
    } catch (error) {
      console.error('❌ Web search error:', error);
      return null;
    }
  }

  /**
   * Analyze merchant intelligently based on name patterns and context
   */
  private analyzeMerchantIntelligently(merchantName: string): MerchantInfo | null {
    const normalizedName = merchantName.toLowerCase();
    
    // Analyze based on common business name patterns
    const analysis = this.analyzeBusinessNamePatterns(normalizedName);
    
    if (analysis) {
      return {
        name: merchantName,
        businessType: analysis.type,
        description: analysis.description,
        confidence: analysis.confidence,
        source: 'intelligent_analysis'
      };
    }

    return null;
  }

  /**
   * Analyze business name patterns to determine business type
   */
  private analyzeBusinessNamePatterns(merchantName: string): { type: string; description: string; confidence: number } | null {
    // Transportation patterns
    if (merchantName.includes('trans') || merchantName.includes('transport') || merchantName.includes('transit')) {
      return { type: 'transportation', description: 'Transportation or transit service', confidence: 85 };
    }
    
    // Banking patterns
    if (merchantName.includes('bank') || merchantName.includes('credit') || merchantName.includes('financial')) {
      return { type: 'banking', description: 'Banking or financial services', confidence: 90 };
    }
    
    // Insurance patterns
    if (merchantName.includes('ins') || merchantName.includes('insurance') || merchantName.includes('assurance')) {
      return { type: 'insurance', description: 'Insurance services', confidence: 90 };
    }
    
    // Gas station patterns
    if (merchantName.includes('gas') || merchantName.includes('fuel') || merchantName.includes('petrol')) {
      return { type: 'gas_station', description: 'Gas station or fuel service', confidence: 90 };
    }
    
    // Restaurant patterns
    if (merchantName.includes('restaurant') || merchantName.includes('cafe') || merchantName.includes('diner')) {
      return { type: 'restaurant', description: 'Restaurant or food service', confidence: 90 };
    }
    
    // Retail patterns
    if (merchantName.includes('store') || merchantName.includes('shop') || merchantName.includes('market')) {
      return { type: 'retail', description: 'Retail store or shopping center', confidence: 90 };
    }
    
    // Technology patterns
    if (merchantName.includes('tech') || merchantName.includes('digital') || merchantName.includes('software')) {
      return { type: 'technology', description: 'Technology or software company', confidence: 85 };
    }
    
    // Professional services patterns
    if (merchantName.includes('consulting') || merchantName.includes('services') || merchantName.includes('group')) {
      return { type: 'professional_services', description: 'Professional services or consulting', confidence: 80 };
    }
    
    // Automotive patterns
    if (merchantName.includes('auto') || merchantName.includes('car') || merchantName.includes('tire')) {
      return { type: 'automotive', description: 'Automotive service or parts', confidence: 85 };
    }
    
    // Entertainment patterns
    if (merchantName.includes('entertainment') || merchantName.includes('cinema') || merchantName.includes('theater')) {
      return { type: 'entertainment', description: 'Entertainment or recreation business', confidence: 85 };
    }
    
    // Utility patterns
    if (merchantName.includes('utility') || merchantName.includes('power') || merchantName.includes('energy')) {
      return { type: 'utilities', description: 'Utility or energy company', confidence: 90 };
    }
    
    // Telecommunications patterns
    if (merchantName.includes('tel') || merchantName.includes('phone') || merchantName.includes('wireless')) {
      return { type: 'telecommunications', description: 'Telecommunications or internet service', confidence: 90 };
    }
    
    // Generic business patterns
    if (merchantName.includes('corp') || merchantName.includes('inc') || merchantName.includes('ltd') || 
        merchantName.includes('company') || merchantName.includes('co')) {
      return { type: 'general_business', description: 'General business or corporation', confidence: 75 };
    }
    
    // Restaurant name patterns - be more specific
    if (merchantName.includes('restaurant') || merchantName.includes('cafe') || 
        merchantName.includes('diner') || merchantName.includes('grill') || merchantName.includes('kitchen') ||
        merchantName.includes('pizza') || merchantName.includes('burger') || merchantName.includes('subway') ||
        merchantName.includes('starbucks') || merchantName.includes('mcdonalds') || merchantName.includes('tim hortons')) {
      return { type: 'restaurant', description: 'Restaurant or food service business', confidence: 85 };
    }
    
    // Business/Technology companies - be more specific
    if (merchantName.includes('solutions') || merchantName.includes('systems') || merchantName.includes('technologies') ||
        merchantName.includes('software') || merchantName.includes('consulting') || merchantName.includes('services') ||
        merchantName.includes('enterprises') || merchantName.includes('corporation') || merchantName.includes('inc') ||
        merchantName.includes('ltd') || merchantName.includes('llc')) {
      return { type: 'technology', description: 'Technology or business services company', confidence: 90 };
    }
    
    // Location-based analysis (common in business names)
    if (merchantName.includes('thornhill')) {
      return { type: 'local_business', description: 'Local business in Thornhill area', confidence: 80 };
    }
    
    // Businesses with numbers (like "TRIPLE 0 #513")
    if (merchantName.includes('#') || /\d+/.test(merchantName)) {
      return { type: 'local_business', description: 'Local business or retail establishment', confidence: 75 };
    }
    
    // Default for unknown patterns
    return { type: 'general_business', description: 'General business or service provider', confidence: 70 };
  }

  /**
   * Extract business information from HTML search results
   */
  private extractBusinessInfoFromHTML(html: string, merchantName: string): MerchantInfo | null {
    try {
      const lowerHtml = html.toLowerCase();
      const lowerMerchant = merchantName.toLowerCase();
      
      // Look for specific business indicators in the HTML
      
      // Hardware/Tools stores
      if (lowerHtml.includes('hardware') || lowerHtml.includes('tools') || lowerHtml.includes('lumber') || 
          lowerHtml.includes('building supplies') || lowerHtml.includes('construction') || lowerHtml.includes('richelieu')) {
        return {
          name: merchantName,
          businessType: 'hardware_store',
          description: 'Hardware store or building supplies retailer',
          confidence: 85,
          source: 'web_search'
        };
      }
      
      // Restaurants - be more specific to avoid false positives
      if ((lowerHtml.includes('restaurant') || lowerHtml.includes('cafe') || lowerHtml.includes('dining') || 
          lowerHtml.includes('food') || lowerHtml.includes('menu') || lowerHtml.includes('kitchen')) &&
          !lowerHtml.includes('book') && !lowerHtml.includes('outlet') && !lowerHtml.includes('store')) {
        return {
          name: merchantName,
          businessType: 'restaurant',
          description: 'Restaurant or food service business',
          confidence: 85,
          source: 'web_search'
        };
      }
      
      // Gas stations
      if (lowerHtml.includes('gas station') || lowerHtml.includes('fuel') || lowerHtml.includes('petrol') || 
          lowerHtml.includes('shell') || lowerHtml.includes('esso') || lowerHtml.includes('petro-canada')) {
        return {
          name: merchantName,
          businessType: 'gas_station',
          description: 'Gas station or fuel service',
          confidence: 85,
          source: 'web_search'
        };
      }
      
      // Banks - be more specific to avoid false positives
      if ((lowerHtml.includes('bank') || lowerHtml.includes('financial') || lowerHtml.includes('credit union') || 
          lowerHtml.includes('rbc') || lowerHtml.includes('td') || lowerHtml.includes('bmo')) &&
          !lowerHtml.includes('book') && !lowerHtml.includes('outlet') && !lowerHtml.includes('store')) {
        return {
          name: merchantName,
          businessType: 'banking',
          description: 'Banking or financial services',
          confidence: 85,
          source: 'web_search'
        };
      }
      
      // Technology/Software companies
      if (lowerHtml.includes('software') || lowerHtml.includes('technology') || lowerHtml.includes('consulting') || 
          lowerHtml.includes('solutions') || lowerHtml.includes('systems') || lowerHtml.includes('services')) {
        return {
          name: merchantName,
          businessType: 'technology',
          description: 'Technology or business services company',
          confidence: 80,
          source: 'web_search'
        };
      }
      
      // Automotive services - check before general retail
      if (lowerHtml.includes('mr. lube') || lowerHtml.includes('mrlube') || lowerHtml.includes('oil change') || 
          lowerHtml.includes('lube') || lowerHtml.includes('automotive') || lowerHtml.includes('auto service') ||
          lowerHtml.includes('car service') || lowerHtml.includes('tire') || lowerHtml.includes('repair')) {
        return {
          name: merchantName,
          businessType: 'automotive',
          description: 'Automotive service or parts retailer',
          confidence: 90,
          source: 'web_search'
        };
      }
      
      // Bookstores - check before general retail
      if ((lowerHtml.includes('book') || lowerHtml.includes('books') || lowerHtml.includes('bookstore') || 
          lowerHtml.includes('literature') || lowerHtml.includes('publishing')) &&
          (lowerHtml.includes('book') || lowerHtml.includes('books') || lowerHtml.includes('bookstore'))) {
        return {
          name: merchantName,
          businessType: 'bookstore',
          description: 'Bookstore or book retailer',
          confidence: 90,
          source: 'web_search'
        };
      }
      
      // Retail stores
      if (lowerHtml.includes('retail') || lowerHtml.includes('store') || lowerHtml.includes('shop') || 
          lowerHtml.includes('mall') || lowerHtml.includes('outlet') || lowerHtml.includes('market')) {
        return {
          name: merchantName,
          businessType: 'retail',
          description: 'Retail store or shopping center',
          confidence: 80,
          source: 'web_search'
        };
      }
      
      return null;
    } catch (error) {
      console.error('❌ Error extracting business info from HTML:', error);
      return null;
    }
  }

  /**
   * Analyze business type from text description
   */
  private analyzeBusinessTypeFromText(text: string, merchantName: string): { type: string; confidence: number } {
    const lowerText = text.toLowerCase();
    const lowerMerchant = merchantName.toLowerCase();
    
    // Define business type patterns
    const patterns = [
      { keywords: ['restaurant', 'cafe', 'food', 'dining', 'kitchen', 'chef'], type: 'restaurant', confidence: 90 },
      { keywords: ['retail', 'store', 'shop', 'market', 'mall', 'outlet'], type: 'retail', confidence: 90 },
      { keywords: ['gas', 'fuel', 'petrol', 'station', 'shell', 'esso'], type: 'gas_station', confidence: 90 },
      { keywords: ['bank', 'financial', 'credit', 'loan', 'mortgage'], type: 'banking', confidence: 90 },
      { keywords: ['insurance', 'coverage', 'policy', 'premium'], type: 'insurance', confidence: 90 },
      { keywords: ['telecom', 'phone', 'internet', 'cable', 'wireless'], type: 'telecommunications', confidence: 90 },
      { keywords: ['utility', 'electric', 'water', 'gas', 'power'], type: 'utilities', confidence: 90 },
      { keywords: ['transport', 'transit', 'bus', 'train', 'taxi'], type: 'transportation', confidence: 85 },
      { keywords: ['auto', 'car', 'vehicle', 'tire', 'repair'], type: 'automotive', confidence: 85 },
      { keywords: ['entertainment', 'movie', 'theater', 'cinema', 'game'], type: 'entertainment', confidence: 85 },
      { keywords: ['technology', 'software', 'computer', 'digital', 'online'], type: 'technology', confidence: 85 },
      { keywords: ['professional', 'consulting', 'service', 'business'], type: 'professional_services', confidence: 80 }
    ];

    for (const pattern of patterns) {
      for (const keyword of pattern.keywords) {
        if (lowerText.includes(keyword) || lowerMerchant.includes(keyword)) {
          return { type: pattern.type, confidence: pattern.confidence };
        }
      }
    }

    // Default to general business if no specific pattern found
    return { type: 'general_business', confidence: 70 };
  }

  /**
   * Analyze merchant using pattern matching
   */
  private analyzeMerchantPattern(merchantName: string): MerchantInfo | null {
    const normalizedName = merchantName.toLowerCase();
    
    // Simple pattern matching for common business types
    const patterns = [
      // Bookstores
      { pattern: /book outlet|bookoutlet|chapters|indigo|coles|smithbooks|bookstore/, type: 'bookstore', description: 'Bookstore or book retailer' },
      // Restaurants and Food
      { pattern: /starbucks|mcdonalds|subway|tim hortons|pizza hut|dominos|kfc|burger king|wendys|a&w|dairy queen|boston pizza|earls|the keg|white spot|cactus club|milestones|montanas|olive garden|outback|red robin|swiss chalet|triple o|triple o's|triple os/, type: 'restaurant', description: 'Restaurant or food service business' },
      
      // Retail Stores
      { pattern: /walmart|costco|best buy|home depot|safeway|save on foods|7-eleven|shoppers drug mart|rexall|london drugs/, type: 'retail', description: 'Retail store or shopping center' },
      
      // Gas Stations
      { pattern: /shell|esso|petro-canada|mobil|chevron|petro canada/, type: 'gas_station', description: 'Gas station or fuel service' },
      
      // Telecommunications
      { pattern: /bell|rogers|telus|shaw|cogeco/, type: 'telecommunications', description: 'Telecommunications or internet service provider' },
      
      // Banking and Financial
      { pattern: /rbc|td|bmo|scotiabank|cibc|national bank|tangerine|pc financial/, type: 'banking', description: 'Banking or financial services' },
      
      // Online Services
      { pattern: /amazon|netflix|spotify|youtube|google|microsoft|apple|adobe|zoom|slack|dropbox|github/, type: 'technology', description: 'Technology or online service company' },
      
      // Insurance
      { pattern: /icbc|intact|cooperators|desjardins|sun life|manulife/, type: 'insurance', description: 'Insurance or financial services company' },
      
      // Utilities
      { pattern: /bc hydro|fortisbc|enmax|epcor/, type: 'utilities', description: 'Utility or energy company' },
      
      // Government Services
      { pattern: /service canada|revenue canada/, type: 'government', description: 'Government service or agency' },
      
      // Transportation
      { pattern: /uber|lyft|translink|bc transit|go transit|ttc/, type: 'transportation', description: 'Transportation or transit service' },
      
      // Automotive
      { pattern: /canadian tire|kal tire|fountain tire|goodyear|bridgestone|mr\.? lube|mrlube/, type: 'automotive', description: 'Automotive service or parts retailer' },
      
      // Entertainment
      { pattern: /cineplex|landmark|imax|dave and busters|chuck e cheese/, type: 'entertainment', description: 'Entertainment or recreation business' },
      
      // Professional Services
      { pattern: /kpmg|deloitte|ey|pwc|mckinsey|bain|bcg/, type: 'professional_services', description: 'Professional services or consulting firm' }
    ];

    for (const { pattern, type, description } of patterns) {
      if (pattern.test(normalizedName)) {
        return {
          name: merchantName,
          businessType: type,
          description: description,
          confidence: 85,
          source: 'pattern_matching'
        };
      }
    }

    return null;
  }



  /**
   * Analyze Google search results to determine business type
   */
  private analyzeSearchResults(results: any[], merchantName: string): MerchantInfo {
    const allText = results.map(result => 
      `${result.title} ${result.snippet}`
    ).join(' ').toLowerCase();

    // Define business type patterns
    const businessTypes = {
      'restaurant': ['restaurant', 'cafe', 'dining', 'food', 'meal', 'eat', 'kitchen', 'grill', 'pizza', 'burger', 'sandwich'],
      'retail': ['retail', 'store', 'shop', 'market', 'supermarket', 'grocery', 'convenience', 'pharmacy', 'clothing', 'electronics'],
      'gas_station': ['gas', 'fuel', 'petroleum', 'shell', 'esso', 'petro-canada', 'mobil', 'chevron', 'gasoline'],
      'banking': ['bank', 'credit union', 'financial', 'mortgage', 'loan', 'investment', 'insurance'],
      'utilities': ['utility', 'electricity', 'gas company', 'water', 'hydro', 'power', 'energy'],
      'telecommunications': ['telecom', 'phone', 'internet', 'cable', 'wireless', 'mobile', 'telephone'],
      'transportation': ['transport', 'transit', 'bus', 'train', 'taxi', 'uber', 'lyft', 'delivery'],
      'healthcare': ['medical', 'health', 'hospital', 'clinic', 'pharmacy', 'dental', 'doctor'],
      'automotive': ['auto', 'car', 'vehicle', 'tire', 'repair', 'dealership', 'mechanic'],
      'professional_services': ['law', 'legal', 'accounting', 'consulting', 'real estate', 'architecture', 'engineering'],
      'entertainment': ['entertainment', 'movie', 'theater', 'cinema', 'amusement', 'park', 'casino', 'gaming'],
      'hotel': ['hotel', 'motel', 'inn', 'resort', 'accommodation', 'lodging'],
      'supplies': ['supply', 'hardware', 'tools', 'equipment', 'industrial', 'construction', 'manufacturing']
    };

    // Score each business type based on keyword matches
    const scores: { [key: string]: number } = {};
    
    for (const [type, keywords] of Object.entries(businessTypes)) {
      scores[type] = 0;
      for (const keyword of keywords) {
        const regex = new RegExp(keyword, 'gi');
        const matches = allText.match(regex);
        if (matches) {
          scores[type] += matches.length;
        }
      }
    }

    // Find the business type with the highest score
    let bestType = 'unknown';
    let bestScore = 0;
    
    for (const [type, score] of Object.entries(scores)) {
      if (score > bestScore) {
        bestScore = score;
        bestType = type;
      }
    }

    // If no clear match, try to infer from the merchant name itself
    if (bestScore === 0) {
      const nameLower = merchantName.toLowerCase();
      
      if (nameLower.includes('gas') || nameLower.includes('fuel') || nameLower.includes('shell') || nameLower.includes('esso')) {
        bestType = 'gas_station';
      } else if (nameLower.includes('bank') || nameLower.includes('credit') || nameLower.includes('financial')) {
        bestType = 'banking';
      } else if (nameLower.includes('restaurant') || nameLower.includes('cafe') || nameLower.includes('food')) {
        bestType = 'restaurant';
      } else if (nameLower.includes('store') || nameLower.includes('shop') || nameLower.includes('market')) {
        bestType = 'retail';
      } else if (nameLower.includes('hotel') || nameLower.includes('motel') || nameLower.includes('inn')) {
        bestType = 'hotel';
      } else if (nameLower.includes('medical') || nameLower.includes('health') || nameLower.includes('clinic')) {
        bestType = 'healthcare';
      } else if (nameLower.includes('auto') || nameLower.includes('car') || nameLower.includes('tire')) {
        bestType = 'automotive';
      }
    }

    // Create a description based on the business type
    const businessDescriptions: { [key: string]: string } = {
      'restaurant': 'Food and dining establishment',
      'retail': 'Retail store or shopping establishment',
      'gas_station': 'Gas station or fuel provider',
      'banking': 'Financial institution or banking service',
      'utilities': 'Utility service provider',
      'telecommunications': 'Telecommunications or internet service',
      'transportation': 'Transportation or delivery service',
      'healthcare': 'Healthcare or medical service',
      'automotive': 'Automotive service or dealership',
      'professional_services': 'Professional service provider',
      'entertainment': 'Entertainment or recreation service',
      'hotel': 'Hotel or accommodation service',
      'supplies': 'Industrial supplies or equipment provider',
      'unknown': 'Unknown business type'
    };

    const confidence = bestScore > 0 ? Math.min(bestScore * 20, 90) : 30;
    
    return {
      name: merchantName,
      businessType: bestType,
      description: businessDescriptions[bestType] || 'Unknown business type',
      confidence: confidence,
      source: 'google_search'
    };
  }

  /**
   * Check if Google search is available
   */
  isAvailable(): boolean {
    return !!(this.apiKey && this.searchEngineId);
  }
} 