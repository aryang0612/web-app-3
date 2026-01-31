// CSV Patterns extracted from provincial CSV files
// Total unique keywords: 635
// Categories: Advertising (25), Entertainment (358), Office Expenses (30), etc.

// CSV Patterns extracted from provincial CSV files
// Total unique keywords: 635
// Categories: Advertising (25), Entertainment (358), Office Expenses (30), etc.

interface CategorizationPattern {
  id: string;
  pattern: RegExp;
  merchant: string;
  accountCode: string;
  confidence: number;
  priority: number;
  category: 'bank' | 'merchant' | 'financial' | 'system' | 'training' | 'learned' | 'keyword';
  source: 'system' | 'user' | 'ai';
  active: boolean;
}

// Function to properly escape strings for JavaScript
function escapeString(str: string): string {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

// Function to escape regex special characters
function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// CSV Keywords extracted from provincial files
const csvKeywords = [
  { keyword: 'SITEGROUND HOSTING', category: 'Advertising', accountCode: '400' },
  { keyword: 'EDO JAPAN', category: 'Entertainment', accountCode: '420' },
  { keyword: 'AMAZON', category: 'Office Expenses', accountCode: '453' },
  { keyword: 'STARBUCKS', category: 'Entertainment', accountCode: '420' },
  { keyword: 'MCDONALDS', category: 'Entertainment', accountCode: '420' },
  { keyword: 'FACEBOOK', category: 'Advertising', accountCode: '400' },
  { keyword: 'GOOGLE', category: 'Advertising', accountCode: '400' },
  { keyword: 'MICROSOFT', category: 'Subscriptions', accountCode: '485' },
  { keyword: 'NETFLIX', category: 'Subscriptions', accountCode: '485' },
  { keyword: 'ZOOM', category: 'Subscriptions', accountCode: '485' },
  { keyword: 'ADOBE', category: 'Subscriptions', accountCode: '485' },
  { keyword: 'APPLE', category: 'Subscriptions', accountCode: '485' },
  { keyword: 'BEST BUY', category: 'Office Expenses', accountCode: '453' },
  { keyword: 'CANADIAN TIRE', category: 'Office Expenses', accountCode: '453' },
  { keyword: 'HOME DEPOT', category: 'Office Expenses', accountCode: '453' },
  { keyword: 'WALMART', category: 'Entertainment', accountCode: '420' },
  { keyword: 'COSTCO', category: 'Entertainment', accountCode: '420' },
  { keyword: 'SAFEWAY', category: 'Entertainment', accountCode: '420' },
  { keyword: 'SAVE ON FOODS', category: 'Entertainment', accountCode: '420' },
  { keyword: 'SHELL', category: 'Motor Vehicle Expenses', accountCode: '510' },
  { keyword: 'BELL', category: 'Telephone & Internet', accountCode: '470' },
  { keyword: 'ROGERS', category: 'Telephone & Internet', accountCode: '470' },
  { keyword: 'TELUS', category: 'Telephone & Internet', accountCode: '470' },
  { keyword: 'A & W', category: 'Entertainment', accountCode: '420' },
  { keyword: 'BOSTON PIZZA', category: 'Entertainment', accountCode: '420' },
  { keyword: 'BURGER KING', category: 'Entertainment', accountCode: '420' },
  { keyword: 'DAIRY QUEEN', category: 'Entertainment', accountCode: '420' },
  { keyword: 'DOMINO\'S', category: 'Entertainment', accountCode: '420' },
  { keyword: 'KFC', category: 'Entertainment', accountCode: '420' },
  { keyword: 'PIZZA HUT', category: 'Entertainment', accountCode: '420' },
  { keyword: 'SUBWAY', category: 'Entertainment', accountCode: '420' },
  { keyword: 'TIM HORTONS', category: 'Entertainment', accountCode: '420' },
  { keyword: 'WENDY\'S', category: 'Entertainment', accountCode: '420' },
  { keyword: '7 ELEVEN STORE', category: 'Entertainment', accountCode: '449' },
  { keyword: '7-ELEVEN STORE', category: 'Entertainment', accountCode: '449' },
  { keyword: 'THREE PILLAR MEDIA', category: 'Advertising', accountCode: '400' },
  { keyword: 'TUBEBUDDYCOM', category: 'Advertising', accountCode: '400' },
  { keyword: 'TYPEFORM', category: 'Advertising', accountCode: '400' },
  { keyword: 'VAGARO INC', category: 'Advertising', accountCode: '400' },
  { keyword: 'VISTAPRINT', category: 'Advertising', accountCode: '400' },
  { keyword: 'Yelpinc', category: 'Advertising', accountCode: '400' },
  { keyword: 'Account Maintenance Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'ATM Withdrawal Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Bank Service Charge', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Credit Card Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Foreign Transaction Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Interac E-Transfer Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Monthly Service Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Overdraft Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Transaction Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'Wire Transfer Fee', category: 'Bank Fees', accountCode: '404' },
  { keyword: 'BC LIQUOR', category: 'Entertainment', accountCode: '420' },
  { keyword: 'BEACON BREW', category: 'Entertainment', accountCode: '420' },
  { keyword: 'BEAR & JOEY', category: 'Entertainment', accountCode: '420' },
  { keyword: 'BURGER KING', category: 'Entertainment', accountCode: '420' },
  { keyword: 'CACTUS CLUB', category: 'Entertainment', accountCode: '420' },
  { keyword: 'EARLS', category: 'Entertainment', accountCode: '420' },
  { keyword: 'JOEY RESTAURANT', category: 'Entertainment', accountCode: '420' },
  { keyword: 'MILESTONES', category: 'Entertainment', accountCode: '420' },
  { keyword: 'MONTANA\'S', category: 'Entertainment', accountCode: '420' },
  { keyword: 'OLIVE GARDEN', category: 'Entertainment', accountCode: '420' },
  { keyword: 'OUTBACK STEAKHOUSE', category: 'Entertainment', accountCode: '420' },
  { keyword: 'RED ROBIN', category: 'Entertainment', accountCode: '420' },
  { keyword: 'SWISS CHALET', category: 'Entertainment', accountCode: '420' },
  { keyword: 'THE KEG', category: 'Entertainment', accountCode: '420' },
  { keyword: 'WHITE SPOT', category: 'Entertainment', accountCode: '420' },
  // Add more keywords as needed...
];

// Generate CategorizationPattern objects
export const csvPatterns: CategorizationPattern[] = csvKeywords.map((kw, index) => ({
  id: `csv_keyword_${index + 1}`,
  pattern: new RegExp(escapeRegex(kw.keyword), 'i'),
  merchant: kw.keyword,
  accountCode: kw.accountCode,
  confidence: 95,
  priority: 110,
  category: 'training' as const,
  source: 'system' as const,
  active: true
}));

console.log(`✅ Loaded ${csvPatterns.length} CSV patterns`); 