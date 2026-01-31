# Provincial Keyword Integration

This document explains how to use the provincial keyword system to manage and utilize CSV keyword files for transaction categorization across different provinces.

## Overview

The provincial keyword system allows you to:

1. Load and manage province-specific keywords from CSV files
2. Use efficient data structures for fast keyword lookups (O(1) for exact matches)
3. Support multiple match types (exact, contains, regex, fuzzy)
4. Identify and manage ambiguous keywords
5. Integrate provincial keywords with the existing categorization engine

## CSV File Format

Keyword CSV files should follow this format:

```
keyword,account_code,match_type,confidence
"Home Depot",410,contains,95
"Costco",310,exact,100
"McDonalds|Wendy|Burger King",420,regex,90
```

Fields:
- `keyword`: The keyword pattern to match against transaction descriptions
- `account_code`: The account code to apply when the keyword matches
- `match_type`: Optional matching strategy (default: "contains")
  - `exact`: Exact match of the entire description
  - `contains`: Substring match (keyword appears anywhere in description)
  - `regex`: Regular expression pattern match
  - `fuzzy`: Fuzzy match (using Fuse.js)
- `confidence`: Optional confidence score (default: 95)

## File Naming Convention

The system extracts province information from the filename. Files should be named:

```
keywords_with_account_codes_[Province].csv
```

Examples:
- `keywords_with_account_codes_Ontario.csv`
- `keywords_with_account_codes_Alberta.csv`
- `keywords_with_account_codes_British_Columbia.csv`

## Usage in Code

### Loading Keywords

```typescript
import { loadProvincialKeywords } from '../lib/provinceKeywordIntegration';

const csvFilePaths = [
  'keywords_with_account_codes_Ontario.csv',
  'keywords_with_account_codes_Alberta.csv'
];

const result = await loadProvincialKeywords(csvFilePaths);
console.log(`Loaded ${result.totalKeywords} keywords`);
```

### Using Provincial Categorization

```typescript
import { categorizeWithProvince } from '../lib/provinceKeywordIntegration';

const transaction = {
  description: 'Home Depot Purchase',
  amount: -125.99
};

const result = await categorizeWithProvince(transaction, 'Ontario');
console.log(`Category: ${result.category}, Account: ${result.accountCode}`);
```

### Finding Ambiguous Keywords

```typescript
import { getAmbiguousKeywords } from '../lib/provinceKeywordIntegration';

const ambiguousKeywords = getAmbiguousKeywords();
console.log(`Found ${ambiguousKeywords.length} ambiguous keywords`);
```

## Command Line Interface

A command-line utility is available for managing keyword files:

```bash
# Install dependencies
npm install

# Run the keyword utility
npm run keywords load ./data

# Find ambiguous keywords
npm run keywords find-ambiguous
```

## Data Structures

The keyword store uses specialized data structures for efficient lookups:

1. **Exact Match Lookups**: Nested Maps for O(1) access
   - `province → (keyword → keyword object)`

2. **Contains Matches**: Arrays of keywords per province, sorted by length
   - Longer, more specific keywords are prioritized

3. **Regex Patterns**: Maps of compiled regex patterns
   - `province → (pattern → keyword object)`

4. **Fuzzy Search**: Fuse.js indices per province
   - Optimized for similarity scoring and fuzzy matching

## Performance Considerations

- Exact matches are checked first for O(1) performance
- Regular expressions are prioritized over contains matches
- Fuzzy matching is used as a last resort due to its higher computational cost
- Keywords are cached in memory for repeated lookups
- Ambiguous keywords are flagged for review to ensure accurate categorization

## Updating Keywords

To update or replace province-specific keywords:

```typescript
import { updateProvinceKeywords } from '../lib/provinceKeywordIntegration';
import { ProvinceKeyword } from '../lib/keywordStore';

const newKeywords: ProvinceKeyword[] = [
  {
    keyword: 'Amazon',
    accountCode: '453',
    province: 'Ontario',
    confidence: 95,
    matchType: 'contains'
  },
  // ...more keywords
];

await updateProvinceKeywords('Ontario', newKeywords);
```

## Integration with UnifiedCategorizationEngine

The provincial keyword system is integrated with the existing `UnifiedCategorizationEngine` with these prioritization rules:

1. User's personal rules (highest priority)
2. Province-specific keywords (high priority)
3. System patterns (medium priority)
4. Learned patterns (medium priority)
5. ChatGPT-based categorization (low priority)
6. Fallback categorization (lowest priority)

This ensures that province-specific categorization is given high priority while still respecting user-defined rules. 