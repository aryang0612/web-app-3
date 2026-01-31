import { NextRequest, NextResponse } from 'next/server';
import { GoogleSearchService } from '../../../lib/googleSearchService';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { description } = body;

    if (!description) {
      return NextResponse.json({ error: 'Description is required' }, { status: 400 });
    }

    console.log('🔍 Testing Google search for:', description);

    const googleSearchService = GoogleSearchService.getInstance();
    
    if (!googleSearchService.isAvailable()) {
      return NextResponse.json({ 
        error: 'Google Search API not configured',
        available: false,
        apiKey: !!process.env.GOOGLE_SEARCH_API_KEY,
        searchEngineId: !!process.env.GOOGLE_SEARCH_ENGINE_ID
      });
    }

    console.log('✅ Google Search API is available');
    
    const merchantInfo = await googleSearchService.searchMerchantInfo(description);
    
    if (merchantInfo) {
      console.log('✅ Found merchant info:', merchantInfo);
      return NextResponse.json({
        success: true,
        merchantInfo,
        description
      });
    } else {
      console.log('❌ No merchant info found');
      return NextResponse.json({
        success: false,
        message: 'No merchant information found',
        description
      });
    }

  } catch (error) {
    console.error('❌ Error testing Google search:', error);
    return NextResponse.json({ 
      error: 'Failed to test Google search',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 