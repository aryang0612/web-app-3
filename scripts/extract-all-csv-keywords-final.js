const fs = require('fs');
const path = require('path');

// Function to parse CSV line properly
function parseCSVLine(line) {
  const result = [];
  let current = '';
  let inQuotes = false;
  
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    
    if (char === '"') {
      inQuotes = !inQuotes;
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  
  result.push(current.trim());
  return result;
}

// Function to escape regex special characters
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Function to escape strings for JavaScript
function escapeString(str) {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

// CSV files to process
const csvFiles = [
  'public/keywords_with_account_codes_Alberta.csv',
  'public/keywords_with_account_codes_British_Columbia.csv',
  'public/keywords_with_account_codes_Ontario.csv',
  'public/keywords_with_account_codes_Saskatchewan.csv'
];

// Set to store unique keywords
const uniqueKeywords = new Set();
const keywordData = [];

console.log('🔍 Extracting keywords from CSV files...');

// Process each CSV file
csvFiles.forEach(filePath => {
  if (fs.existsSync(filePath)) {
    console.log(`📁 Processing: ${filePath}`);
    const content = fs.readFileSync(filePath, 'utf8');
    const lines = content.split('\n');
    
    // Skip header line
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      try {
        const parts = parseCSVLine(line);
        if (parts.length >= 4) {
          const description = parts[0].trim();
          const category = parts[3].trim();
          const accountCode = parts[4] ? parts[4].trim() : '';
          
          if (description && category && accountCode) {
            const keyword = description.toUpperCase();
            if (!uniqueKeywords.has(keyword)) {
              uniqueKeywords.add(keyword);
              keywordData.push({
                keyword: keyword,
                category: category,
                accountCode: accountCode
              });
            }
          }
        }
      } catch (error) {
        console.log(`⚠️  Error parsing line ${i + 1}: ${error.message}`);
      }
    }
  } else {
    console.log(`❌ File not found: ${filePath}`);
  }
});

console.log(`✅ Found ${keywordData.length} unique keywords`);

// Generate the csvKeywords array
let csvKeywordsArray = 'const csvKeywords = [\n';

keywordData.forEach((kw, index) => {
  const escapedKeyword = escapeString(kw.keyword);
  csvKeywordsArray += `  { keyword: '${escapedKeyword}', category: '${kw.category}', accountCode: '${kw.accountCode}' }`;
  if (index < keywordData.length - 1) {
    csvKeywordsArray += ',';
  }
  csvKeywordsArray += '\n';
});

csvKeywordsArray += '];';

// Write to a file
const outputFile = 'scripts/all-csv-keywords-complete.txt';
fs.writeFileSync(outputFile, csvKeywordsArray);

console.log(`✅ Generated ${keywordData.length} keywords`);
console.log(`📄 Output saved to: ${outputFile}`);
console.log(`\n📊 Summary:`);
console.log(`- Total unique keywords: ${keywordData.length}`);

// Count by category
const categoryCount = {};
keywordData.forEach(kw => {
  categoryCount[kw.category] = (categoryCount[kw.category] || 0) + 1;
});

console.log(`- Categories found:`);
Object.entries(categoryCount).forEach(([category, count]) => {
  console.log(`  • ${category}: ${count} keywords`);
}); 