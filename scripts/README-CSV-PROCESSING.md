# CSV Keyword Processing Scripts

This directory contains efficient scripts for processing CSV keyword files and integrating them into the categorization engine without timeouts.

## 🚀 Quick Start

### Interactive Mode (Recommended)
```bash
node scripts/process-and-integrate-keywords.js
```

This will start an interactive menu where you can:
1. Process CSVs only
2. Integrate to engine only  
3. Process CSVs and integrate to engine (full workflow)
4. Process CSVs with custom filename and integrate
5. Show help
6. Exit

### Command Line Mode

#### Full Workflow (Process + Integrate)
```bash
# Use default filename
node scripts/process-and-integrate-keywords.js --full

# Use custom filename
node scripts/process-and-integrate-keywords.js --full my-custom-keywords.txt
```

#### Process CSVs Only
```bash
# Use default filename
node scripts/process-and-integrate-keywords.js --process-only

# Use custom filename
node scripts/process-and-integrate-keywords.js --process-only my-keywords.txt
```

#### Integrate to Engine Only
```bash
# Use default input file
node scripts/process-and-integrate-keywords.js --integrate-only

# Use custom input file
node scripts/process-and-integrate-keywords.js --integrate-only my-keywords.txt
```

## 📁 Individual Scripts

### 1. Efficient CSV Processor
**File:** `process-csv-keywords-efficient.js`

Processes all CSV files efficiently with chunked processing to avoid timeouts.

```bash
# Basic usage
node scripts/process-csv-keywords-efficient.js

# Custom output filename
node scripts/process-csv-keywords-efficient.js --output my-keywords.txt

# Show help
node scripts/process-csv-keywords-efficient.js --help
```

**Features:**
- ✅ Chunked processing to avoid timeouts
- ✅ Progress tracking
- ✅ Custom output file naming
- ✅ Duplicate removal across all files
- ✅ Memory-efficient processing
- ✅ Detailed summary report

### 2. Engine Integration Tool
**File:** `integrate-keywords-to-engine.js`

Integrates processed keywords into the categorization engine.

```bash
# Basic usage
node scripts/integrate-keywords-to-engine.js

# Custom input file
node scripts/integrate-keywords-to-engine.js --input my-keywords.txt

# Show help
node scripts/integrate-keywords-to-engine.js --help
```

**Features:**
- ✅ Automatic backup of original engine file
- ✅ Efficient chunked processing
- ✅ Progress tracking
- ✅ Detailed integration summary
- ✅ Error handling and validation

### 3. Master Workflow Script
**File:** `process-and-integrate-keywords.js`

Combines both processing and integration with interactive menu.

```bash
# Interactive mode (default)
node scripts/process-and-integrate-keywords.js

# Command line mode
node scripts/process-and-integrate-keywords.js --full my-keywords.txt

# Show help
node scripts/process-and-integrate-keywords.js --help
```

## 📊 CSV Files Processed

The scripts process these CSV files from the `public/` directory:
- `keywords_with_account_codes_Alberta.csv`
- `keywords_with_account_codes_British_Columbia.csv`
- `keywords_with_account_codes_Ontario.csv`
- `keywords_with_account_codes_Saskatchewan.csv`

## 🔧 Configuration

### Chunk Sizes
- **CSV Processing:** 100 keywords per chunk
- **Engine Integration:** 50 patterns per chunk
- **Progress Updates:** Every 50 lines

### Default Files
- **Output:** `scripts/processed-keywords-output.txt`
- **Engine Backup:** `src/lib/unifiedCategorizationEngine.backup.ts`
- **Engine File:** `src/lib/unifiedCategorizationEngine.ts`

## 📈 Output Format

The processed keywords are saved in JavaScript array format:

```javascript
// Auto-generated from CSV files
// Generated on: 2024-01-15T10:30:00.000Z
// Total unique keywords: 2548
// Output file: scripts/processed-keywords-output.txt

const csvKeywords = [
  { keyword: 'SITEGROUND HOSTING', category: 'Advertising', accountCode: '400', source: 'keywords_with_account_codes_Alberta' },
  { keyword: 'AMAZON', category: 'Office Expenses', accountCode: '310', source: 'keywords_with_account_codes_Ontario' },
  // ... more keywords
];

// Summary Statistics:
// Categories:
//   Advertising: 25 keywords
//   Office Expenses: 30 keywords
//   Entertainment: 358 keywords
// Sources:
//   keywords_with_account_codes_Alberta: 637 keywords
//   keywords_with_account_codes_British_Columbia: 637 keywords
//   keywords_with_account_codes_Ontario: 637 keywords
//   keywords_with_account_codes_Saskatchewan: 637 keywords
```

## 🔄 Engine Integration

When integrated into the engine, keywords become categorization patterns:

```typescript
{
  id: 'csv_keyword_1',
  pattern: /SITEGROUND HOSTING/i,
  merchant: 'SITEGROUND HOSTING',
  accountCode: '400',
  confidence: 95,
  priority: 110,
  category: 'Advertising',
  source: 'keywords_with_account_codes_Alberta',
  active: true
}
```

## ⚡ Performance Features

### Timeout Prevention
- **Chunked Processing:** Processes data in small chunks
- **Progress Tracking:** Shows real-time progress
- **Memory Management:** Efficient memory usage
- **Error Handling:** Graceful error recovery

### Efficiency Optimizations
- **Duplicate Removal:** Removes duplicates across all files
- **Streaming Processing:** Processes files line by line
- **Batch Operations:** Groups operations for better performance
- **Progress Feedback:** Regular progress updates

## 🛠️ Troubleshooting

### Common Issues

1. **Missing CSV Files**
   ```
   ❌ Missing CSV files:
     - public/keywords_with_account_codes_Alberta.csv
   ```
   **Solution:** Ensure all CSV files are in the `public/` directory.

2. **Engine File Not Found**
   ```
   ❌ Engine file not found: src/lib/unifiedCategorizationEngine.ts
   ```
   **Solution:** Ensure the engine file exists in the correct location.

3. **Permission Errors**
   ```
   ❌ EACCES: permission denied
   ```
   **Solution:** Check file permissions and ensure write access.

### Error Recovery

- **Backup Files:** Original engine file is automatically backed up
- **Validation:** Scripts validate all required files before processing
- **Error Messages:** Detailed error messages help identify issues
- **Graceful Exit:** Scripts exit cleanly on errors

## 📝 Examples

### Example 1: Quick Processing
```bash
# Start interactive mode
node scripts/process-and-integrate-keywords.js

# Choose option 3 (full workflow)
# Enter custom filename: my-keywords-2024.txt
# Wait for completion
```

### Example 2: Command Line Processing
```bash
# Process with custom filename
node scripts/process-csv-keywords-efficient.js --output custom-keywords.txt

# Integrate to engine
node scripts/integrate-keywords-to-engine.js --input custom-keywords.txt
```

### Example 3: Batch Processing
```bash
# Process multiple files with different names
node scripts/process-csv-keywords-efficient.js --output keywords-v1.txt
node scripts/process-csv-keywords-efficient.js --output keywords-v2.txt
node scripts/process-csv-keywords-efficient.js --output keywords-final.txt
```

## 🔄 Workflow Recommendations

### For Development
1. Use interactive mode for testing
2. Use custom filenames for different versions
3. Check the summary reports for validation

### For Production
1. Use command line mode for automation
2. Use descriptive filenames with timestamps
3. Verify backups before processing
4. Test integration on a copy first

### For Large Datasets
1. Monitor memory usage during processing
2. Use smaller chunk sizes if needed
3. Process during low-usage periods
4. Keep backups of all processed files

## 📞 Support

If you encounter issues:
1. Check the troubleshooting section above
2. Verify all required files exist
3. Check file permissions
4. Review error messages for specific issues
5. Use the `--help` flag for detailed usage information 