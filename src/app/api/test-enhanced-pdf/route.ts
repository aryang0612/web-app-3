import { NextRequest, NextResponse } from 'next/server';
import { testEnhancedPDFService, testBankDetection } from '../../../lib/test-enhanced-pdf';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Testing Enhanced PDF Service via API...');
    
    // Test the service
    const serviceTest = await testEnhancedPDFService();
    
    // Test bank detection
    testBankDetection();
    
    return NextResponse.json({
      success: true,
      serviceTest,
      message: 'Enhanced PDF Service tests completed',
      timestamp: new Date().toISOString()
    });
    
  } catch (error) {
    console.error('❌ Enhanced PDF Service API test failed:', error);
    
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error occurred',
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
} 