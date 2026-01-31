const fs = require('fs');
const path = require('path');

// Configuration
const config = {
  // CSV files to process
  csvFiles: [
    'public/keywords_with_account_codes_Alberta.csv',
    'public/keywords_with_account_codes_British_Columbia.csv',
    'public/keywords_with_account_codes_Ontario.csv',
    'public/keywords_with_account_codes_Saskatchewan.csv'
  ],
  // Chunk size for processing (to avoid timeouts)
  chunkSize: 100,
  // Default output filename
  defaultOutputFile: 'scripts/processed-keywords-output.txt',
  // Progress update interval
  progressInterval: 50
};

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

// Function to process CSV file in chunks
function processCSVFile(filePath, onProgress) {
  console.log(`📁 Processing: ${filePath}`);
  
  if (!fs.existsSync(filePath)) {
    console.log(`❌ File not found: ${filePath}`);
    return [];
  }

  const content = fs.readFileSync(filePath, 'utf8');
  const lines = content.split('\n');
  const keywordData = [];
  const uniqueKeywords = new Set();
  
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
              accountCode: accountCode,
              source: path.basename(filePath, '.csv')
            });
          }
        }
      }
    } catch (error) {
      console.log(`⚠️  Error parsing line ${i + 1}: ${error.message}`);
    }
    
    // Progress update
    if (i % config.progressInterval === 0) {
      onProgress && onProgress(i, lines.length - 1, filePath);
    }
  }
  
  console.log(`✅ Processed ${keywordData.length} unique keywords from ${filePath}`);
  return keywordData;
}

// Function to generate output content
function generateOutputContent(keywordData, outputFileName) {
  console.log('🔄 Generating output content...');
  
  // Generate the csvKeywords array
  let csvKeywordsArray = `// Auto-generated from CSV files\n`;
  csvKeywordsArray += `// Generated on: ${new Date().toISOString()}\n`;
  csvKeywordsArray += `// Total unique keywords: ${keywordData.length}\n`;
  csvKeywordsArray += `// Output file: ${outputFileName}\n\n`;
  csvKeywordsArray += 'const csvKeywords = [\n';

  // Process in chunks to avoid memory issues
  const chunks = [];
  for (let i = 0; i < keywordData.length; i += config.chunkSize) {
    chunks.push(keywordData.slice(i, i + config.chunkSize));
  }

  chunks.forEach((chunk, chunkIndex) => {
    console.log(`📝 Processing chunk ${chunkIndex + 1}/${chunks.length}...`);
    
    chunk.forEach((kw, index) => {
      const escapedKeyword = escapeString(kw.keyword);
      const escapedCategory = escapeString(kw.category);
      const escapedAccountCode = escapeString(kw.accountCode);
      const escapedSource = escapeString(kw.source);
      
      csvKeywordsArray += `  { keyword: '${escapedKeyword}', category: '${escapedCategory}', accountCode: '${escapedAccountCode}', source: '${escapedSource}' }`;
      
      const globalIndex = chunkIndex * config.chunkSize + index;
      if (globalIndex < keywordData.length - 1) {
        csvKeywordsArray += ',';
      }
      csvKeywordsArray += '\n';
    });
  });

  csvKeywordsArray += '];\n\n';
  
  // Add summary statistics
  const categoryCount = {};
  const sourceCount = {};
  
  keywordData.forEach(kw => {
    categoryCount[kw.category] = (categoryCount[kw.category] || 0) + 1;
    sourceCount[kw.source] = (sourceCount[kw.source] || 0) + 1;
  });

  csvKeywordsArray += '// Summary Statistics:\n';
  csvKeywordsArray += '// Categories:\n';
  Object.entries(categoryCount).forEach(([category, count]) => {
    csvKeywordsArray += `//   ${category}: ${count} keywords\n`;
  });
  
  csvKeywordsArray += '// Sources:\n';
  Object.entries(sourceCount).forEach(([source, count]) => {
    csvKeywordsArray += `//   ${source}: ${count} keywords\n`;
  });

  return csvKeywordsArray;
}

// Function to save output to file
function saveOutput(content, outputFile) {
  console.log(`💾 Saving output to: ${outputFile}`);
  
  // Create directory if it doesn't exist
  const outputDir = path.dirname(outputFile);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }
  
  fs.writeFileSync(outputFile, content);
  console.log(`✅ Output saved successfully!`);
}

// Function to generate summary report
function generateSummaryReport(keywordData, outputFile) {
  const categoryCount = {};
  const sourceCount = {};
  
  keywordData.forEach(kw => {
    categoryCount[kw.category] = (categoryCount[kw.category] || 0) + 1;
    sourceCount[kw.source] = (sourceCount[kw.source] || 0) + 1;
  });

  console.log('\n📊 SUMMARY REPORT');
  console.log('='.repeat(50));
  console.log(`Total unique keywords: ${keywordData.length}`);
  console.log(`Output file: ${outputFile}`);
  console.log(`\n📁 By Source:`);
  Object.entries(sourceCount).forEach(([source, count]) => {
    console.log(`  • ${source}: ${count} keywords`);
  });
  
  console.log(`\n📂 By Category:`);
  Object.entries(categoryCount).forEach(([category, count]) => {
    console.log(`  • ${category}: ${count} keywords`);
  });
  
  // Show some sample keywords
  console.log(`\n🔍 Sample Keywords (first 10):`);
  keywordData.slice(0, 10).forEach((kw, index) => {
    console.log(`  ${index + 1}. ${kw.keyword} (${kw.category}) - ${kw.accountCode}`);
  });
}

// Main processing function
function processAllCSVs(outputFileName = null) {
  const startTime = Date.now();
  const outputFile = outputFileName || config.defaultOutputFile;
  
  console.log('🚀 Starting efficient CSV keyword processing...');
  console.log(`📁 Output file: ${outputFile}`);
  console.log(`⚙️  Chunk size: ${config.chunkSize}`);
  console.log('');

  // Process all CSV files
  const allKeywordData = [];
  
  config.csvFiles.forEach((filePath, fileIndex) => {
    const progressCallback = (current, total, filename) => {
      const percentage = Math.round((current / total) * 100);
      process.stdout.write(`\r📊 Progress for ${path.basename(filename)}: ${percentage}% (${current}/${total})`);
    };
    
    const fileData = processCSVFile(filePath, progressCallback);
    allKeywordData.push(...fileData);
    
    console.log(`\n✅ Completed file ${fileIndex + 1}/${config.csvFiles.length}`);
  });

  // Remove duplicates across all files
  console.log('\n🔄 Removing duplicates across all files...');
  const uniqueKeywords = new Map();
  allKeywordData.forEach(kw => {
    if (!uniqueKeywords.has(kw.keyword)) {
      uniqueKeywords.set(kw.keyword, kw);
    }
  });
  
  const finalKeywordData = Array.from(uniqueKeywords.values());
  console.log(`✅ Final unique keywords: ${finalKeywordData.length}`);

  // Generate output content
  const outputContent = generateOutputContent(finalKeywordData, outputFile);
  
  // Save to file
  saveOutput(outputContent, outputFile);
  
  // Generate summary
  generateSummaryReport(finalKeywordData, outputFile);
  
  const endTime = Date.now();
  const duration = (endTime - startTime) / 1000;
  console.log(`\n⏱️  Total processing time: ${duration.toFixed(2)} seconds`);
  console.log('🎉 Processing complete!');
}

// Command line interface
function main() {
  const args = process.argv.slice(2);
  let outputFileName = null;
  
  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--output' || args[i] === '-o') {
      outputFileName = args[i + 1];
      i++; // Skip next argument
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
📋 CSV Keyword Processor - Efficient Version

Usage: node process-csv-keywords-efficient.js [options]

Options:
  -o, --output <filename>    Specify custom output filename
  -h, --help                 Show this help message

Examples:
  node process-csv-keywords-efficient.js
  node process-csv-keywords-efficient.js --output my-keywords.txt
  node process-csv-keywords-efficient.js -o custom-output.js

Features:
  ✅ Efficient chunked processing to avoid timeouts
  ✅ Custom output file naming
  ✅ Progress tracking
  ✅ Duplicate removal across all CSV files
  ✅ Detailed summary report
  ✅ Memory-efficient processing
`);
      return;
    }
  }
  
  // Start processing
  processAllCSVs(outputFileName);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  processAllCSVs,
  processCSVFile,
  generateOutputContent,
  config
}; 