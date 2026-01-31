const fs = require('fs');
const path = require('path');

// Import the processing and integration modules
const { processAllCSVs } = require('./process-csv-keywords-efficient');
const { integrateKeywordsToEngine } = require('./integrate-keywords-to-engine');

// Configuration
const config = {
  // Default output filename
  defaultOutputFile: 'scripts/processed-keywords-output.txt',
  // Default backup filename
  defaultBackupFile: 'scripts/engine-backup.ts',
  // Chunk size for processing
  chunkSize: 100,
  // Progress update interval
  progressInterval: 50
};

// Function to validate file paths
function validatePaths() {
  const csvFiles = [
    'public/keywords_with_account_codes_Alberta.csv',
    'public/keywords_with_account_codes_British_Columbia.csv',
    'public/keywords_with_account_codes_Ontario.csv',
    'public/keywords_with_account_codes_Saskatchewan.csv'
  ];
  
  const missingFiles = [];
  csvFiles.forEach(file => {
    if (!fs.existsSync(file)) {
      missingFiles.push(file);
    }
  });
  
  if (missingFiles.length > 0) {
    console.log('❌ Missing CSV files:');
    missingFiles.forEach(file => console.log(`  - ${file}`));
    return false;
  }
  
  if (!fs.existsSync('src/lib/unifiedCategorizationEngine.ts')) {
    console.log('❌ Engine file not found: src/lib/unifiedCategorizationEngine.ts');
    return false;
  }
  
  return true;
}

// Function to generate timestamped filename
function generateTimestampedFilename(baseName, extension = 'txt') {
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  const base = path.basename(baseName, path.extname(baseName));
  return `${base}-${timestamp}.${extension}`;
}

// Function to show processing options
function showProcessingOptions() {
  console.log(`
🔄 Processing Options:
  1. Process CSVs only (generate output file)
  2. Integrate to engine only (use existing output file)
  3. Process CSVs and integrate to engine (full workflow)
  4. Process CSVs with custom filename and integrate
  5. Show help
  6. Exit

Enter your choice (1-6):`);
}

// Function to handle CSV processing only
function handleCSVProcessingOnly() {
  console.log('\n📝 CSV Processing Only');
  console.log('='.repeat(30));
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Enter custom output filename (or press Enter for default): ', (filename) => {
    rl.close();
    
    const outputFile = filename.trim() || config.defaultOutputFile;
    console.log(`\n🚀 Starting CSV processing with output: ${outputFile}`);
    
    try {
      processAllCSVs(outputFile);
      console.log('\n✅ CSV processing completed successfully!');
    } catch (error) {
      console.error(`❌ CSV processing failed: ${error.message}`);
    }
  });
}

// Function to handle engine integration only
function handleEngineIntegrationOnly() {
  console.log('\n🔧 Engine Integration Only');
  console.log('='.repeat(30));
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Enter input filename (or press Enter for default): ', (filename) => {
    rl.close();
    
    const inputFile = filename.trim() || config.defaultOutputFile;
    console.log(`\n🚀 Starting engine integration with input: ${inputFile}`);
    
    try {
      integrateKeywordsToEngine(inputFile);
      console.log('\n✅ Engine integration completed successfully!');
    } catch (error) {
      console.error(`❌ Engine integration failed: ${error.message}`);
    }
  });
}

// Function to handle full workflow
function handleFullWorkflow() {
  console.log('\n🔄 Full Workflow: Process CSVs and Integrate to Engine');
  console.log('='.repeat(55));
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Enter custom output filename (or press Enter for default): ', (filename) => {
    rl.close();
    
    const outputFile = filename.trim() || config.defaultOutputFile;
    console.log(`\n🚀 Starting full workflow with output: ${outputFile}`);
    
    try {
      // Step 1: Process CSVs
      console.log('\n📊 STEP 1: Processing CSV files...');
      processAllCSVs(outputFile);
      
      // Step 2: Integrate to engine
      console.log('\n🔧 STEP 2: Integrating to engine...');
      integrateKeywordsToEngine(outputFile);
      
      console.log('\n🎉 Full workflow completed successfully!');
      console.log(`📁 Output file: ${outputFile}`);
      console.log(`⚙️  Engine updated: src/lib/unifiedCategorizationEngine.ts`);
      console.log(`💾 Backup created: src/lib/unifiedCategorizationEngine.backup.ts`);
      
    } catch (error) {
      console.error(`❌ Full workflow failed: ${error.message}`);
    }
  });
}

// Function to handle custom filename workflow
function handleCustomFilenameWorkflow() {
  console.log('\n🎯 Custom Filename Workflow');
  console.log('='.repeat(30));
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  rl.question('Enter custom output filename: ', (filename) => {
    rl.close();
    
    if (!filename.trim()) {
      console.log('❌ Filename cannot be empty');
      return;
    }
    
    const outputFile = filename.trim();
    console.log(`\n🚀 Starting custom workflow with output: ${outputFile}`);
    
    try {
      // Step 1: Process CSVs
      console.log('\n📊 STEP 1: Processing CSV files...');
      processAllCSVs(outputFile);
      
      // Step 2: Integrate to engine
      console.log('\n🔧 STEP 2: Integrating to engine...');
      integrateKeywordsToEngine(outputFile);
      
      console.log('\n🎉 Custom workflow completed successfully!');
      console.log(`📁 Output file: ${outputFile}`);
      console.log(`⚙️  Engine updated: src/lib/unifiedCategorizationEngine.ts`);
      console.log(`💾 Backup created: src/lib/unifiedCategorizationEngine.backup.ts`);
      
    } catch (error) {
      console.error(`❌ Custom workflow failed: ${error.message}`);
    }
  });
}

// Function to show help
function showHelp() {
  console.log(`
📋 CSV Keyword Processor & Engine Integrator

This tool provides an efficient way to process CSV keyword files and integrate them
into the categorization engine without timeouts.

FEATURES:
✅ Efficient chunked processing to avoid timeouts
✅ Custom output file naming
✅ Progress tracking and detailed reporting
✅ Automatic backup of engine files
✅ Duplicate removal across all CSV files
✅ Memory-efficient processing
✅ Full workflow automation

CSV FILES PROCESSED:
• keywords_with_account_codes_Alberta.csv
• keywords_with_account_codes_British_Columbia.csv
• keywords_with_account_codes_Ontario.csv
• keywords_with_account_codes_Saskatchewan.csv

OUTPUT FORMAT:
• JavaScript array with keyword objects
• Includes category, account code, and source information
• Properly escaped for use in TypeScript files

ENGINE INTEGRATION:
• Automatically backs up original engine file
• Updates CSV keywords section
• Maintains existing system patterns
• Provides detailed integration summary

USAGE EXAMPLES:
• Use default filenames for quick processing
• Specify custom filenames for organization
• Process CSVs only for data extraction
• Integrate only for engine updates
• Full workflow for complete automation

For more detailed help, run individual scripts:
• node scripts/process-csv-keywords-efficient.js --help
• node scripts/integrate-keywords-to-engine.js --help
`);
}

// Main interactive function
function runInteractive() {
  console.log('🚀 CSV Keyword Processor & Engine Integrator');
  console.log('='.repeat(50));
  
  // Validate paths first
  if (!validatePaths()) {
    console.log('\n❌ Please fix the missing files and try again.');
    return;
  }
  
  console.log('✅ All required files found');
  console.log('✅ Ready to process');
  
  const readline = require('readline');
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  function showMenu() {
    showProcessingOptions();
    
    rl.question('', (choice) => {
      switch (choice.trim()) {
        case '1':
          handleCSVProcessingOnly();
          break;
        case '2':
          handleEngineIntegrationOnly();
          break;
        case '3':
          handleFullWorkflow();
          break;
        case '4':
          handleCustomFilenameWorkflow();
          break;
        case '5':
          showHelp();
          showMenu();
          break;
        case '6':
          console.log('\n👋 Goodbye!');
          rl.close();
          break;
        default:
          console.log('\n❌ Invalid choice. Please enter 1-6.');
          showMenu();
          break;
      }
    });
  }
  
  showMenu();
}

// Command line interface
function main() {
  const args = process.argv.slice(2);
  
  // Check for command line arguments
  if (args.length > 0) {
    if (args[0] === '--help' || args[0] === '-h') {
      showHelp();
      return;
    } else if (args[0] === '--interactive' || args[0] === '-i') {
      runInteractive();
      return;
    } else if (args[0] === '--process-only' || args[0] === '-p') {
      const outputFile = args[1] || config.defaultOutputFile;
      console.log(`🚀 Processing CSVs only with output: ${outputFile}`);
      processAllCSVs(outputFile);
      return;
    } else if (args[0] === '--integrate-only' || args[0] === '-e') {
      const inputFile = args[1] || config.defaultOutputFile;
      console.log(`🚀 Integrating to engine only with input: ${inputFile}`);
      integrateKeywordsToEngine(inputFile);
      return;
    } else if (args[0] === '--full' || args[0] === '-f') {
      const outputFile = args[1] || config.defaultOutputFile;
      console.log(`🚀 Full workflow with output: ${outputFile}`);
      processAllCSVs(outputFile);
      integrateKeywordsToEngine(outputFile);
      return;
    } else {
      console.log('❌ Unknown argument. Use --help for usage information.');
      return;
    }
  }
  
  // Default to interactive mode
  runInteractive();
}

// Run if called directly
if (require.main === module) {
  main();
}

module.exports = {
  runInteractive,
  handleCSVProcessingOnly,
  handleEngineIntegrationOnly,
  handleFullWorkflow,
  handleCustomFilenameWorkflow,
  config
}; 