// ============================================================================
// KEYWORD VALIDATION UTILITY
// ============================================================================

export interface KeywordValidationResult {
  isValid: boolean;
  errors: string[];
  sanitizedKeyword?: string;
}

export interface KeywordCreateData {
  keyword: string;
  accountCode: string;
  confidence?: number;
  matchType?: 'contains' | 'exact' | 'starts_with' | 'ends_with' | 'regex' | 'fuzzy';
}

export interface KeywordUpdateData {
  keyword?: string;
  accountCode?: string;
  confidence?: number;
  matchType?: 'contains' | 'exact' | 'starts_with' | 'ends_with' | 'regex' | 'fuzzy';
}

// ============================================================================
// VALIDATION FUNCTIONS
// ============================================================================

/**
 * Validates and sanitizes a keyword string
 */
export function validateKeyword(keyword: string): KeywordValidationResult {
  const errors: string[] = [];
  
  // Check if keyword exists
  if (!keyword || typeof keyword !== 'string') {
    errors.push('Keyword is required and must be a string');
    return { isValid: false, errors };
  }
  
  // Trim whitespace
  const trimmedKeyword = keyword.trim();
  
  // Check minimum length
  if (trimmedKeyword.length < 2) {
    errors.push('Keyword must be at least 2 characters long');
  }
  
  // Check maximum length
  if (trimmedKeyword.length > 255) {
    errors.push('Keyword cannot exceed 255 characters');
  }
  
  // Check for empty string after trim
  if (trimmedKeyword.length === 0) {
    errors.push('Keyword cannot be empty or contain only whitespace');
  }
  
  // Check for valid characters (letters, numbers, spaces, hyphens, periods, apostrophes)
  const validCharacterRegex = /^[a-zA-Z0-9\s\-\.'\u00C0-\u017F]+$/;
  if (!validCharacterRegex.test(trimmedKeyword)) {
    errors.push('Keyword contains invalid characters. Only letters, numbers, spaces, hyphens, periods, and apostrophes are allowed');
  }
  
  // Check for excessive consecutive spaces
  if (/\s{3,}/.test(trimmedKeyword)) {
    errors.push('Keyword cannot contain more than 2 consecutive spaces');
  }
  
  // Check for leading/trailing special characters
  if (/^[-.'"]|[-.'"]$/.test(trimmedKeyword)) {
    errors.push('Keyword cannot start or end with special characters');
  }
  
  // Sanitize: convert to lowercase and normalize spaces
  const sanitizedKeyword = trimmedKeyword.toLowerCase().replace(/\s+/g, ' ');
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedKeyword: errors.length === 0 ? sanitizedKeyword : undefined
  };
}

/**
 * Validates account code
 */
export function validateAccountCode(accountCode: string): KeywordValidationResult {
  const errors: string[] = [];
  
  if (!accountCode || typeof accountCode !== 'string') {
    errors.push('Account code is required and must be a string');
    return { isValid: false, errors };
  }
  
  const trimmedCode = accountCode.trim();
  
  // Check if empty after trim
  if (trimmedCode.length === 0) {
    errors.push('Account code cannot be empty');
  }
  
  // Check format (3-digit number)
  if (!/^\d{3}$/.test(trimmedCode)) {
    errors.push('Account code must be a 3-digit number');
  }
  
  // Check for valid account code ranges (basic business account codes)
  const accountNum = parseInt(trimmedCode);
  if (accountNum < 100 || accountNum > 999) {
    errors.push('Account code must be between 100 and 999');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedKeyword: errors.length === 0 ? trimmedCode : undefined
  };
}

/**
 * Validates confidence score
 */
export function validateConfidence(confidence: number): KeywordValidationResult {
  const errors: string[] = [];
  
  if (confidence === undefined || confidence === null) {
    // Confidence is optional, return valid with default
    return { isValid: true, errors: [], sanitizedKeyword: '95' };
  }
  
  if (typeof confidence !== 'number' || isNaN(confidence)) {
    errors.push('Confidence must be a number');
    return { isValid: false, errors };
  }
  
  if (confidence < 0 || confidence > 100) {
    errors.push('Confidence must be between 0 and 100');
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedKeyword: errors.length === 0 ? Math.round(confidence).toString() : undefined
  };
}

/**
 * Validates match type
 */
export function validateMatchType(matchType: string): KeywordValidationResult {
  const errors: string[] = [];
  
  if (!matchType) {
    // Match type is optional, return valid with default
    return { isValid: true, errors: [], sanitizedKeyword: 'contains' };
  }
  
  const validMatchTypes = ['contains', 'exact', 'starts_with', 'ends_with', 'regex', 'fuzzy'];
  
  if (!validMatchTypes.includes(matchType)) {
    errors.push(`Match type must be one of: ${validMatchTypes.join(', ')}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedKeyword: errors.length === 0 ? matchType : undefined
  };
}

/**
 * Validates regex pattern (for regex match type)
 */
export function validateRegexPattern(pattern: string): KeywordValidationResult {
  const errors: string[] = [];
  
  if (!pattern) {
    errors.push('Regex pattern is required for regex match type');
    return { isValid: false, errors };
  }
  
  try {
    new RegExp(pattern);
  } catch (error) {
    errors.push(`Invalid regex pattern: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
  
  return {
    isValid: errors.length === 0,
    errors,
    sanitizedKeyword: errors.length === 0 ? pattern : undefined
  };
}

/**
 * Comprehensive validation for keyword creation
 */
export function validateKeywordCreate(data: KeywordCreateData): {
  isValid: boolean;
  errors: string[];
  sanitizedData?: {
    keyword: string;
    accountCode: string;
    confidence: number;
    matchType: string;
  };
} {
  const allErrors: string[] = [];
  
  // Validate keyword
  const keywordValidation = validateKeyword(data.keyword);
  if (!keywordValidation.isValid) {
    allErrors.push(...keywordValidation.errors);
  }
  
  // Validate account code
  const accountCodeValidation = validateAccountCode(data.accountCode);
  if (!accountCodeValidation.isValid) {
    allErrors.push(...accountCodeValidation.errors);
  }
  
  // Validate confidence
  const confidenceValidation = validateConfidence(data.confidence || 95);
  if (!confidenceValidation.isValid) {
    allErrors.push(...confidenceValidation.errors);
  }
  
  // Validate match type
  const matchTypeValidation = validateMatchType(data.matchType || 'contains');
  if (!matchTypeValidation.isValid) {
    allErrors.push(...matchTypeValidation.errors);
  }
  
  // Special validation for regex match type
  if (data.matchType === 'regex') {
    const regexValidation = validateRegexPattern(data.keyword);
    if (!regexValidation.isValid) {
      allErrors.push(...regexValidation.errors);
    }
  }
  
  const isValid = allErrors.length === 0;
  
  return {
    isValid,
    errors: allErrors,
    sanitizedData: isValid ? {
      keyword: keywordValidation.sanitizedKeyword!,
      accountCode: accountCodeValidation.sanitizedKeyword!,
      confidence: parseInt(confidenceValidation.sanitizedKeyword!),
      matchType: matchTypeValidation.sanitizedKeyword!
    } : undefined
  };
}

/**
 * Comprehensive validation for keyword updates
 */
export function validateKeywordUpdate(data: KeywordUpdateData): {
  isValid: boolean;
  errors: string[];
  sanitizedData?: Partial<{
    keyword: string;
    accountCode: string;
    confidence: number;
    matchType: string;
  }>;
} {
  const allErrors: string[] = [];
  const sanitizedData: any = {};
  
  // Only validate fields that are provided
  if (data.keyword !== undefined) {
    const keywordValidation = validateKeyword(data.keyword);
    if (!keywordValidation.isValid) {
      allErrors.push(...keywordValidation.errors);
    } else {
      sanitizedData.keyword = keywordValidation.sanitizedKeyword;
    }
  }
  
  if (data.accountCode !== undefined) {
    const accountCodeValidation = validateAccountCode(data.accountCode);
    if (!accountCodeValidation.isValid) {
      allErrors.push(...accountCodeValidation.errors);
    } else {
      sanitizedData.accountCode = accountCodeValidation.sanitizedKeyword;
    }
  }
  
  if (data.confidence !== undefined) {
    const confidenceValidation = validateConfidence(data.confidence);
    if (!confidenceValidation.isValid) {
      allErrors.push(...confidenceValidation.errors);
    } else {
      sanitizedData.confidence = parseInt(confidenceValidation.sanitizedKeyword!);
    }
  }
  
  if (data.matchType !== undefined) {
    const matchTypeValidation = validateMatchType(data.matchType);
    if (!matchTypeValidation.isValid) {
      allErrors.push(...matchTypeValidation.errors);
    } else {
      sanitizedData.matchType = matchTypeValidation.sanitizedKeyword;
    }
  }
  
  const isValid = allErrors.length === 0;
  
  return {
    isValid,
    errors: allErrors,
    sanitizedData: isValid ? sanitizedData : undefined
  };
}

// ============================================================================
// DUPLICATE PREVENTION
// ============================================================================

/**
 * Normalizes keyword for duplicate checking
 */
export function normalizeKeywordForDuplicateCheck(keyword: string): string {
  return keyword.toLowerCase().trim().replace(/\s+/g, ' ');
}

/**
 * Checks if two keywords are considered duplicates
 */
export function areKeywordsDuplicate(keyword1: string, keyword2: string): boolean {
  return normalizeKeywordForDuplicateCheck(keyword1) === normalizeKeywordForDuplicateCheck(keyword2);
} 