import { EnhancedPDFService } from './enhancedPdfService';

// Test function to verify enhanced PDF service
export async function testEnhancedPDFService() {
  console.log('🧪 Testing Enhanced PDF Service...');
  
  try {
    const service = EnhancedPDFService.getInstance();
    
    // Test supported banks
    const supportedBanks = service.getSupportedBanks();
    console.log('✅ Supported banks:', supportedBanks);
    
    // Test bank parser info
    for (const bankType of supportedBanks) {
      const parser = service.getBankParser(bankType);
      if (parser) {
        console.log(`✅ ${bankType} parser:`, {
          name: parser.name,
          patterns: parser.patterns.length,
          dateFormats: parser.dateFormats,
          confidence: parser.confidence
        });
      }
    }
    
    console.log('✅ Enhanced PDF Service test completed successfully');
    return true;
    
  } catch (error) {
    console.error('❌ Enhanced PDF Service test failed:', error);
    return false;
  }
}

// Test bank detection with sample text
export function testBankDetection() {
  console.log('🧪 Testing Bank Detection...');
  
  const service = EnhancedPDFService.getInstance();
  
  const testCases = [
    {
      name: 'RBC Statement',
      text: 'Royal Bank of Canada\nYour RBC personal banking account statement\nAccount Activity Details'
    },
    {
      name: 'TD Statement',
      text: 'TD Canada Trust\nTD Business Banking\nTransaction Details'
    },
    {
      name: 'BMO Statement',
      text: 'Bank of Montreal\nBMO Business Banking\nTransaction History'
    },
    {
      name: 'Scotia Statement',
      text: 'Scotiabank\nScotiabank Business Banking\nTransaction Details'
    },
    {
      name: 'CIBC Statement',
      text: 'Canadian Imperial Bank of Commerce\nCIBC Business Banking\nTransaction History'
    },
    {
      name: 'Unknown Bank',
      text: 'Some random bank statement\nNo known patterns'
    }
  ];
  
  for (const testCase of testCases) {
    // Access the private method through reflection (for testing only)
    const detectBankType = (service as any).detectBankType;
    if (detectBankType) {
      const result = detectBankType.call(service, testCase.text);
      console.log(`✅ ${testCase.name}:`, result);
    }
  }
  
  console.log('✅ Bank Detection test completed');
} 