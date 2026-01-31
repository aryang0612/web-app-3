const fs = require('fs');
const path = require('path');

// Configuration
const config = {
  // Input file from the efficient processor
  inputFile: 'scripts/processed-keywords-output.txt',
  // Engine file to update
  engineFile: 'src/lib/unifiedCategorizationEngine.ts',
  // Backup the original engine file
  backupFile: 'src/lib/unifiedCategorizationEngine.backup.ts',
  // Chunk size for processing
  chunkSize: 50,
  // Progress update interval
  progressInterval: 25
};

// Function to escape strings for JavaScript
function escapeString(str) {
  return str.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r');
}

// Function to escape regex special characters
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Function to read and parse the processed keywords file
function readProcessedKeywords(inputFile) {
  console.log(`📖 Reading processed keywords from: ${inputFile}`);
  
  if (!fs.existsSync(inputFile)) {
    throw new Error(`Input file not found: ${inputFile}`);
  }
  
  const content = fs.readFileSync(inputFile, 'utf8');
  
  // Extract the csvKeywords array from the file
  const arrayMatch = content.match(/const csvKeywords = \[([\s\S]*?)\];/);
  if (!arrayMatch) {
    throw new Error('Could not find csvKeywords array in input file');
  }
  
  const arrayContent = arrayMatch[1];
  
  // Parse the array content
  const keywords = [];
  const lines = arrayContent.split('\n');
  
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('//')) continue;
    
    // Extract keyword data using regex
    const keywordMatch = trimmed.match(/keyword: '([^']+)'/);
    const categoryMatch = trimmed.match(/category: '([^']+)'/);
    const accountCodeMatch = trimmed.match(/accountCode: '([^']+)'/);
    const sourceMatch = trimmed.match(/source: '([^']+)'/);
    
    if (keywordMatch && categoryMatch && accountCodeMatch) {
      keywords.push({
        keyword: keywordMatch[1],
        category: categoryMatch[1],
        accountCode: accountCodeMatch[1],
        source: sourceMatch ? sourceMatch[1] : 'unknown'
      });
    }
  }
  
  console.log(`✅ Parsed ${keywords.length} keywords from input file`);
  return keywords;
}

// Function to generate engine patterns from keywords
function generateEnginePatterns(keywords) {
  console.log('🔄 Generating engine patterns...');
  
  let patternsCode = '';
  let processedCount = 0;
  
  // Process in chunks to avoid memory issues
  const chunks = [];
  for (let i = 0; i < keywords.length; i += config.chunkSize) {
    chunks.push(keywords.slice(i, i + config.chunkSize));
  }
  
  chunks.forEach((chunk, chunkIndex) => {
    console.log(`📝 Processing chunk ${chunkIndex + 1}/${chunks.length}...`);
    
    chunk.forEach((kw, index) => {
      const id = `csv_keyword_${processedCount + 1}`;
      const pattern = escapeRegex(kw.keyword);
      const escapedMerchant = escapeString(kw.keyword);
      const escapedCategory = escapeString(kw.category);
      const escapedAccountCode = escapeString(kw.accountCode);
      const escapedSource = escapeString(kw.source);
      
      patternsCode += `      { \n`;
      patternsCode += `        id: '${id}',\n`;
      patternsCode += `        pattern: /${pattern}/i,\n`;
      patternsCode += `        merchant: '${escapedMerchant}', \n`;
      patternsCode += `        accountCode: '${escapedAccountCode}', \n`;
      patternsCode += `        confidence: 95, \n`;
      patternsCode += `        priority: 110, \n`;
      patternsCode += `        category: '${escapedCategory}',\n`;
      patternsCode += `        source: '${escapedSource}',\n`;
      patternsCode += `        active: true\n`;
      patternsCode += `      },\n`;
      
      processedCount++;
    });
  });
  
  console.log(`✅ Generated ${processedCount} engine patterns`);
  return patternsCode;
}

// Function to backup the original engine file
function backupEngineFile() {
  console.log(`💾 Creating backup: ${config.backupFile}`);
  
  if (!fs.existsSync(config.engineFile)) {
    throw new Error(`Engine file not found: ${config.engineFile}`);
  }
  
  fs.copyFileSync(config.engineFile, config.backupFile);
  console.log('✅ Backup created successfully');
}

// Function to update the engine file
function updateEngineFile(patternsCode) {
  console.log(`🔄 Updating engine file: ${config.engineFile}`);
  
  const engineContent = fs.readFileSync(config.engineFile, 'utf8');
  
  // Find the CSV section markers
  const csvSectionStart = engineContent.indexOf('      // =============================================================================\n      // CSV KEYWORDS');
  const csvSectionEnd = engineContent.indexOf('    ];', csvSectionStart);
  
  if (csvSectionStart === -1) {
    throw new Error('Could not find CSV section start marker');
  }
  
  if (csvSectionEnd === -1) {
    throw new Error('Could not find CSV section end marker');
  }
  
  // Create the new CSV section
  const newCSVSection = `      // =============================================================================\n      // CSV KEYWORDS - EXTRACTED FROM PROVINCIAL CSV FILES\n      // =============================================================================\n      \n      // Auto-generated from CSV files - Total patterns: ${patternsCode.split('id:').length - 1}\n      // Generated on: ${new Date().toISOString()}\n      // Source: ${config.inputFile}\n${patternsCode}`;
  
  // Replace the CSV section
  const beforeCSV = engineContent.substring(0, csvSectionStart);
  const afterCSV = engineContent.substring(csvSectionEnd);
  
  const newContent = beforeCSV + newCSVSection + afterCSV;
  
  // Write the updated file
  fs.writeFileSync(config.engineFile, newContent);
  console.log('✅ Engine file updated successfully');
}

// Function to generate integration summary
function generateIntegrationSummary(keywords, patternsCode) {
  const categoryCount = {};
  const sourceCount = {};
  
  keywords.forEach(kw => {
    categoryCount[kw.category] = (categoryCount[kw.category] || 0) + 1;
    sourceCount[kw.source] = (sourceCount[kw.source] || 0) + 1;
  });

  console.log('\n📊 INTEGRATION SUMMARY');
  console.log('='.repeat(50));
  console.log(`Total keywords integrated: ${keywords.length}`);
  console.log(`Engine patterns generated: ${patternsCode.split('id:').length - 1}`);
  console.log(`Engine file updated: ${config.engineFile}`);
  console.log(`Backup created: ${config.backupFile}`);
  
  console.log(`\n📁 By Source:`);
  Object.entries(sourceCount).forEach(([source, count]) => {
    console.log(`  • ${source}: ${count} keywords`);
  });
  
  console.log(`\n📂 By Category:`);
  Object.entries(categoryCount).forEach(([category, count]) => {
    console.log(`  • ${category}: ${count} keywords`);
  });
  
  // Show some sample patterns
  console.log(`\n🔍 Sample Patterns (first 5):`);
  const patternLines = patternsCode.split('\n').filter(line => line.includes('id:'));
  patternLines.slice(0, 5).forEach((line, index) => {
    const idMatch = line.match(/id: '([^']+)'/);
    const merchantMatch = line.match(/merchant: '([^']+)'/);
    if (idMatch && merchantMatch) {
      console.log(`  ${index + 1}. ${idMatch[1]}: ${merchantMatch[1]}`);
    }
  });
}

// Main integration function
function integrateKeywordsToEngine(inputFile = null) {
  const startTime = Date.now();
  const inputFilePath = inputFile || config.inputFile;
  
  console.log('🚀 Starting keyword integration to engine...');
  console.log(`📁 Input file: ${inputFilePath}`);
  console.log(`⚙️  Engine file: ${config.engineFile}`);
  console.log('');

  try {
    // Read processed keywords
    const keywords = readProcessedKeywords(inputFilePath);
    
    // Generate engine patterns
    const patternsCode = generateEnginePatterns(keywords);
    
    // Backup original engine file
    backupEngineFile();
    
    // Update engine file
    updateEngineFile(patternsCode);
    
    // Generate summary
    generateIntegrationSummary(keywords, patternsCode);
    
    const endTime = Date.now();
    const duration = (endTime - startTime) / 1000;
    console.log(`\n⏱️  Total integration time: ${duration.toFixed(2)} seconds`);
    console.log('🎉 Integration complete!');
    
  } catch (error) {
    console.error(`❌ Integration failed: ${error.message}`);
    process.exit(1);
  }
}

// Command line interface
function main() {
  const args = process.argv.slice(2);
  let inputFile = null;
  
  // Parse command line arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--input' || args[i] === '-i') {
      inputFile = args[i + 1];
      i++; // Skip next argument
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
📋 Keyword Integration Tool

Usage: node integrate-keywords-to-engine.js [options]

Options:
  -i, --input <filename>     Specify custom input filename
  -h, --help                 Show this help message

Examples:
  node integrate-keywords-to-engine.js
  node integrate-keywords-to-engine.js --input my-keywords.txt
  node integrate-keywords-to-engine.js -i custom-output.js

Features:
  ✅ Integrates processed keywords into categorization engine
  ✅ Creates backup of original engine file
  ✅ Efficient chunked processing
  ✅ Progress tracking
  ✅ Detailed integration summary
  ✅ Error handling and validation
`);
      return;
    }
  }
  
  // Start integration
  integrateKeywordsToEngine(inputFile);
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  integrateKeywordsToEngine,
  readProcessedKeywords,
  generateEnginePatterns,
  config
}; 