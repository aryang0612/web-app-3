import { Transaction } from './types';

export interface PDFExtractionResult {
  success: boolean;
  transactions: Transaction[];
  extractedText: string[];
  error?: string;
  confidence: number;
}

export interface PDFProcessingOptions {
  enableOCR: boolean;
  language: string;
  maxPages: number;
  confidenceThreshold: number;
}

export class PDFService {
  private static instance: PDFService;
  
  private constructor() {}
  
  static getInstance(): PDFService {
    if (!PDFService.instance) {
      PDFService.instance = new PDFService();
    }
    return PDFService.instance;
  }

  /**
   * Process PDF file and extract transactions
   */
  async processPDF(
    file: File, 
    options: PDFProcessingOptions = {
      enableOCR: true,
      language: 'eng',
      maxPages: 50,
      confidenceThreshold: 0.6
    }
  ): Promise<PDFExtractionResult> {
    try {
      // Validate file
      if (!file || !file.type.includes('pdf')) {
        throw new Error('Invalid PDF file');
      }

      // Check file size (max 50MB)
      if (file.size > 50 * 1024 * 1024) {
        throw new Error('File size too large. Maximum 50MB allowed.');
      }

      // Extract text from PDF
      const extractedText = await this.extractTextFromPDF(file, options);
      
      // Parse transactions from extracted text
      const transactions = this.parseTransactionsFromText(extractedText, file.name);
      
      return {
        success: true,
        transactions,
        extractedText,
        confidence: this.calculateConfidence(extractedText, transactions)
      };
      
    } catch (error) {
      console.error('PDF processing error:', error);
      return {
        success: false,
        transactions: [],
        extractedText: [],
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        confidence: 0
      };
    }
  }

  /**
   * Extract text from PDF using multiple methods
   */
  private async extractTextFromPDF(
    file: File, 
    options: PDFProcessingOptions
  ): Promise<string[]> {
    const arrayBuffer = await file.arrayBuffer();
    const extractedPages: string[] = [];

    try {
      console.log(`📄 Starting PDF text extraction for file: ${file.name} (${file.size} bytes)`);
      
      // Method 1: Try direct text extraction using PDF.js
      try {
        console.log('🔍 Attempting PDF.js text extraction...');
        const { getDocument } = await import('pdfjs-dist');
        
        // Set up PDF.js worker for client-side
        if (typeof window !== 'undefined') {
          const pdfjs = await import('pdfjs-dist');
                      // PDF.js v5 doesn't need explicit worker configuration in browser environment
            // The worker is automatically handled by the library
        }
        
        const pdf = await getDocument({ data: arrayBuffer }).promise;
        console.log(`📄 PDF loaded successfully. Pages: ${pdf.numPages}`);
        
        const numPages = Math.min(pdf.numPages, options.maxPages);
        
        for (let pageNum = 1; pageNum <= numPages; pageNum++) {
          try {
            console.log(`📄 Processing page ${pageNum}/${numPages}...`);
            const page = await pdf.getPage(pageNum);
            const textContent = await page.getTextContent();
            
            if (textContent && textContent.items && textContent.items.length > 0) {
              const pageText = textContent.items
                .map((item: any) => item.str)
                .join(' ');
              console.log(`✅ Page ${pageNum}: Extracted ${pageText.length} characters`);
              extractedPages.push(pageText);
            } else {
              console.log(`⚠️ Page ${pageNum}: No text content found, will try OCR`);
              extractedPages.push('');
            }
          } catch (pageError) {
            console.warn(`❌ Error extracting text from page ${pageNum}:`, pageError);
            extractedPages.push('');
          }
        }
      } catch (pdfError) {
        console.error('❌ PDF.js extraction failed:', pdfError);
        // Continue to OCR as fallback
      }

      // Method 2: Use OCR for pages with no text or low confidence
      if (options.enableOCR) {
        console.log('🔍 Attempting OCR processing...');
        await this.applyOCRToPages(file, extractedPages, options);
      }

      const totalExtracted = extractedPages.filter(text => text.trim().length > 0).length;
      console.log(`✅ PDF processing complete. Extracted text from ${totalExtracted}/${extractedPages.length} pages`);

    } catch (error) {
      console.error('❌ Error in PDF text extraction:', error);
      
      // Return a basic fallback instead of throwing
      console.log('🔄 Using fallback text extraction...');
      return [`PDF file: ${file.name} - Text extraction failed. Please try uploading a different format or contact support.`];
    }

    const filteredPages = extractedPages.filter(text => text.trim().length > 0);
    
    if (filteredPages.length === 0) {
      console.log('⚠️ No text extracted, providing fallback message');
      return [`PDF file: ${file.name} - No text could be extracted. This might be a scanned document or image-based PDF.`];
    }
    
    return filteredPages;
  }

  /**
   * Apply OCR to pages that need it
   */
  private async applyOCRToPages(
    file: File, 
    extractedPages: string[], 
    options: PDFProcessingOptions
  ): Promise<void> {
    try {
      console.log('🔍 Loading Tesseract.js for OCR...');
      const { createWorker } = await import('tesseract.js');
      
      for (let i = 0; i < extractedPages.length; i++) {
        if (!extractedPages[i] || extractedPages[i].trim().length < 50) {
          console.log(`🔍 Applying OCR to page ${i + 1}...`);
          try {
            const worker = await createWorker(options.language);
            console.log(`✅ Tesseract worker created for language: ${options.language}`);
            
            const { data: { text } } = await worker.recognize(file, {
              rectangle: { top: 0, left: 0, width: 0, height: 0 } // Process entire page
            });
            
            await worker.terminate();
            console.log(`✅ OCR completed for page ${i + 1}`);
            
            if (text && text.trim().length > 0) {
              console.log(`✅ Page ${i + 1}: OCR extracted ${text.length} characters`);
              extractedPages[i] = text;
            } else {
              console.log(`⚠️ Page ${i + 1}: OCR returned no text`);
            }
          } catch (ocrError) {
            console.warn(`❌ OCR failed for page ${i + 1}:`, ocrError);
          }
        } else {
          console.log(`✅ Page ${i + 1}: Skipping OCR (already has ${extractedPages[i].length} characters)`);
        }
      }
    } catch (error) {
      console.error('❌ OCR processing error:', error);
      // Don't throw error, continue with what we have
    }
  }

  /**
   * Preprocess RBC statement text before parsing
   */
  private preprocessRBCText(text: string): string {
    console.log('🔧 Preprocessing RBC statement text...');
    console.log('🔧 Raw text sample (first 500 chars):', text.substring(0, 500));
    
    // 1. Normalize line endings
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // 2. Remove header and footer sections
    const lines = processedText.split('\n');
    console.log('🔧 Total lines before filtering:', lines.length);
    
    // Find the transaction section (after "Account Activity Details")
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Account Activity Details') || line.includes('DateDescription')) {
        startIndex = i + 1;
        console.log(`🔧 Found transaction section start at line ${i}:`, line);
      }
      if (line.includes('Closing balance') || line.includes('Account Fees:')) {
        endIndex = i;
        console.log(`🔧 Found transaction section end at line ${i}:`, line);
        break;
      }
    }
    
    // Extract only the transaction section
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      console.log(`🔧 Extracted ${transactionLines.length} transaction lines`);
      console.log('🔧 Sample transaction lines:', transactionLines.slice(0, 5));
      processedText = transactionLines.join('\n');
    } else {
      console.log('🔧 Could not find transaction section, using all text');
    }
    
    // 3. Clean up common RBC formatting issues
    processedText = processedText
      .replace(/\s+/g, ' ') // Normalize multiple spaces to single space
      .replace(/\n\s+/g, '\n') // Remove leading spaces on lines
      .replace(/\s+\n/g, '\n') // Remove trailing spaces on lines
      .trim();
    
    // 4. Remove lines that are clearly not transactions
    const filteredLines = processedText.split('\n').filter(line => {
      const trimmedLine = line.trim();
      if (trimmedLine.length < 5) return false;
      if (trimmedLine.includes('Opening balance')) return false;
      if (trimmedLine.includes('Closing balance')) return false;
      if (trimmedLine.includes('Account Fees:')) return false;
      if (trimmedLine.includes('How to reach us:')) return false;
      if (trimmedLine.includes('www.rbcroyalbank.com')) return false;
      if (trimmedLine.includes('1-800-Royal')) return false;
      if (trimmedLine.includes('Business Account Statement')) return false;
      if (trimmedLine.includes('Account Summary')) return false;
      if (trimmedLine.includes('Account number:')) return false;
      if (trimmedLine.includes('DateDescription')) return false;
      if (trimmedLine.includes('Cheques & Debits')) return false;
      if (trimmedLine.includes('Deposits & Credits')) return false;
      if (trimmedLine.includes('Balance')) return false;
      return true;
    });
    
    console.log(`🔧 Filtered to ${filteredLines.length} potential transaction lines`);
    console.log('🔧 Sample filtered lines:', filteredLines.slice(0, 5));
    
    processedText = filteredLines.join('\n');
    
    console.log('🔧 Final preprocessed text sample:', processedText.substring(0, 500));
    return processedText;
  }

  /**
   * Parse transactions from extracted text using RBC-specific patterns
   */
  private parseTransactionsFromText(extractedPages: string[], sourceFileName: string): Transaction[] {
    const transactions: Transaction[] = [];
    const allText = extractedPages.join('\n');

    console.log('🔍 Starting RBC-specific transaction parsing...');
    console.log('🔍 Total extracted text length:', allText.length);
    console.log('🔍 Extracted text sample:', allText.substring(0, 1000));
    
    // Preprocess the text for RBC format
    const preprocessedText = this.preprocessRBCText(allText);
    
    // RBC-Specific Regex Pattern based on actual RBC statement format
    // Format: Date Description Amount Amount
    // Example: 06 Nov    Activity fee5.00-5.00
    // Example: 14 Nov    Reversed service fee5.000.00
    // Example: Misc Payment Shopify3,360.683,360.68
    const rbcPattern = /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))\s+(.+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi;
    
    // Alternative pattern for entries without explicit date
    const rbcNoDatePattern = /^([A-Za-z\s]+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)$/gm;
    
    console.log('🔍 Applying RBC pattern to preprocessed text...');
    console.log('🔍 Pattern:', rbcPattern.source);
    
    let match;
    const processedMatches = new Set<string>();
    let matchCount = 0;
    
    // Try the main RBC pattern first
    while ((match = rbcPattern.exec(preprocessedText)) !== null) {
      matchCount++;
      console.log(`🔍 Match ${matchCount}:`, match);
      
      const matchKey = `${match[0]}_${match.index}`;
      if (processedMatches.has(matchKey)) {
        console.log('🔍 Skipping duplicate match');
        continue;
      }
      processedMatches.add(matchKey);

      try {
        const transaction = this.createRBCTransactionFromMatch(match, sourceFileName);
        if (transaction) {
          transactions.push(transaction);
          console.log(`✅ Parsed transaction: ${transaction.date} - ${transaction.description} - $${transaction.amount}`);
        } else {
          console.log('❌ Failed to create transaction from match:', match);
        }
      } catch (error) {
        console.warn('Failed to parse RBC transaction from match:', match, error);
      }
    }

    // Try the no-date pattern for entries like "Misc Payment Shopify3,360.683,360.68"
    console.log('🔍 Trying RBC no-date pattern...');
    while ((match = rbcNoDatePattern.exec(preprocessedText)) !== null) {
      matchCount++;
      console.log(`🔍 No-date match ${matchCount}:`, match);
      
      const matchKey = `${match[0]}_${match.index}`;
      if (processedMatches.has(matchKey)) {
        console.log('🔍 Skipping duplicate match');
        continue;
      }
      processedMatches.add(matchKey);

      try {
        const [, description, debit, credit] = match;
        const parsedDate = new Date().toISOString().split('T')[0]; // Use current date
        const amount = parseFloat(credit.replace(/[$, ]/g, '')) || -parseFloat(debit.replace(/[$, ]/g, ''));
        
        if (!isNaN(amount)) {
          const transaction = {
            id: `rbc_nodate_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            date: parsedDate,
            description: description.trim(),
            originalDescription: description.trim(),
            amount: amount,
            source: sourceFileName
          };
          transactions.push(transaction);
          console.log(`✅ Parsed no-date transaction: ${parsedDate} - ${description.trim()} - $${amount}`);
        }
      } catch (error) {
        console.warn('Failed to parse RBC no-date transaction from match:', match, error);
      }
    }

    console.log(`🔍 Pattern matching complete. Found ${matchCount} matches, created ${transactions.length} transactions`);

    // Fallback: Try simpler patterns for RBC format
    if (transactions.length === 0) {
      console.log('⚠️ Main RBC pattern failed, trying simpler patterns...');
      const fallbackTransactions = this.parseWithRBCSimplePatterns(preprocessedText, sourceFileName);
      transactions.push(...fallbackTransactions);
    }

    // Additional debugging: Try line-by-line parsing
    if (transactions.length === 0) {
      console.log('⚠️ Simple patterns also failed, trying line-by-line parsing...');
      const lineTransactions = this.parseRBCOneLineAtATime(preprocessedText, sourceFileName);
      transactions.push(...lineTransactions);
    }

    console.log(`✅ RBC parsing complete. Found ${transactions.length} transactions`);
    return transactions;
  }

  /**
   * Create RBC transaction object from regex match
   */
  private createRBCTransactionFromMatch(
    match: RegExpExecArray, 
    sourceFileName: string
  ): Transaction | null {
    try {
      const [, date, description, debit, credit] = match;
      
      if (!date || !description) return null;

      // Parse amount: Credit is positive, Debit is negative
      let amount: number;
      if (credit && credit.trim() && parseFloat(credit.replace(/[$, ]/g, '')) > 0) {
        amount = parseFloat(credit.replace(/[$, ]/g, ''));
      } else if (debit && debit.trim() && parseFloat(debit.replace(/[$, ]/g, '')) > 0) {
        amount = -parseFloat(debit.replace(/[$, ]/g, ''));
      } else {
        return null; // No valid amount found
      }

      if (isNaN(amount)) return null;

      // Parse RBC date format (DD MMM)
      const parsedDate = this.parseRBCDate(date);
      if (!parsedDate) return null;

      return {
        id: `rbc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        date: parsedDate,
        description: description.trim(),
        originalDescription: description.trim(),
        amount: amount,
        source: sourceFileName
      };
    } catch (error) {
      console.warn('Error creating RBC transaction:', error);
      return null;
    }
  }

  /**
   * Parse RBC date format (DD MMM) to ISO format
   */
  private parseRBCDate(dateStr: string): string | null {
    try {
      const monthMap: { [key: string]: number } = {
        'Jan': 0, 'Feb': 1, 'Mar': 2, 'Apr': 3, 'May': 4, 'Jun': 5,
        'Jul': 6, 'Aug': 7, 'Sep': 8, 'Oct': 9, 'Nov': 10, 'Dec': 11
      };

      const parts = dateStr.trim().split(/\s+/);
      if (parts.length !== 2) return null;

      const day = parseInt(parts[0]);
      const month = monthMap[parts[1]];
      
      if (isNaN(day) || month === undefined) return null;

      // Assume current year for RBC statements
      const currentYear = new Date().getFullYear();
      const date = new Date(currentYear, month, day);
      
      // If the date is in the future, assume it's from last year
      if (date > new Date()) {
        date.setFullYear(currentYear - 1);
      }

      if (isNaN(date.getTime())) return null;
      
      return date.toISOString().split('T')[0];
    } catch {
      return null;
    }
  }

  /**
   * Parse using simpler RBC patterns
   */
  private parseWithRBCSimplePatterns(text: string, sourceFileName: string): Transaction[] {
    const transactions: Transaction[] = [];
    
    console.log('🔍 Trying simple RBC patterns...');
    
    // Pattern 1: Date Description Amount
    // Example: 06 Nov    Activity fee5.00
    const pattern1 = /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))\s+(.+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi;
    
    // Pattern 2: Description Amount (for entries without explicit date)
    // Example: Misc Payment Shopify3,360.68
    const pattern2 = /([A-Za-z\s]+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi;
    
    const patterns = [pattern1, pattern2];
    
    for (let i = 0; i < patterns.length; i++) {
      const pattern = patterns[i];
      let match;
      
      while ((match = pattern.exec(text)) !== null) {
        try {
          if (i === 0) {
            // Pattern 1: Has date
            const [, date, description, amount] = match;
            const parsedDate = this.parseRBCDate(date);
            const parsedAmount = parseFloat(amount.replace(/[$, ]/g, ''));
            
            if (parsedDate && !isNaN(parsedAmount)) {
              transactions.push({
                id: `rbc_simple1_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                date: parsedDate,
                description: description.trim(),
                originalDescription: description.trim(),
                amount: parsedAmount,
                source: sourceFileName
              });
              console.log(`✅ Simple pattern 1: ${parsedDate} - ${description.trim()} - $${parsedAmount}`);
            }
          } else {
            // Pattern 2: No date, use current date
            const [, description, amount] = match;
            const parsedAmount = parseFloat(amount.replace(/[$, ]/g, ''));
            
            if (!isNaN(parsedAmount) && description.trim().length > 3) {
              transactions.push({
                id: `rbc_simple2_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                date: new Date().toISOString().split('T')[0],
                description: description.trim(),
                originalDescription: description.trim(),
                amount: parsedAmount,
                source: sourceFileName
              });
              console.log(`✅ Simple pattern 2: ${description.trim()} - $${parsedAmount}`);
            }
          }
        } catch (error) {
          console.warn('Error in simple pattern parsing:', error);
        }
      }
    }
    
    return transactions;
  }

  /**
   * Parse RBC statement line by line
   */
  private parseRBCOneLineAtATime(text: string, sourceFileName: string): Transaction[] {
    const transactions: Transaction[] = [];
    const lines = text.split('\n');
    
    console.log('🔍 Parsing RBC statement line by line...');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      if (line.length < 10) continue;
      
      console.log(`🔍 Analyzing line ${i}:`, line);
      
      // Look for date pattern (DD MMM)
      const dateMatch = line.match(/(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))/);
      if (dateMatch) {
        console.log(`🔍 Found date in line ${i}:`, dateMatch[1]);
        
        // Look for amount pattern
        const amountMatch = line.match(/(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/g);
        if (amountMatch && amountMatch.length > 0) {
          console.log(`🔍 Found amounts in line ${i}:`, amountMatch);
          
          // Extract description (everything between date and first amount)
          const dateIndex = line.indexOf(dateMatch[1]);
          const firstAmountIndex = line.indexOf(amountMatch[0]);
          let description = '';
          
          if (firstAmountIndex > dateIndex) {
            description = line.substring(dateIndex + dateMatch[1].length, firstAmountIndex).trim();
          } else {
            description = line.substring(dateIndex + dateMatch[1].length).trim();
          }
          
          if (description) {
            console.log(`🔍 Extracted description:`, description);
            
            const parsedDate = this.parseRBCDate(dateMatch[1]);
            const amount = parseFloat(amountMatch[0].replace(/[$, ]/g, ''));
            
            if (parsedDate && !isNaN(amount)) {
              transactions.push({
                id: `rbc_line_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                date: parsedDate,
                description: description,
                originalDescription: description,
                amount: amount,
                source: sourceFileName
              });
              console.log(`✅ Line parsing: ${parsedDate} - ${description} - $${amount}`);
            }
          }
        }
      } else {
        // Try to parse lines without explicit date (like "Misc Payment Shopify3,360.683,360.68")
        const noDateMatch = line.match(/^([A-Za-z\s]+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)$/);
        if (noDateMatch) {
          console.log(`🔍 Found no-date transaction in line ${i}:`, noDateMatch);
          
          const [, description, debit, credit] = noDateMatch;
          const amount = parseFloat(credit.replace(/[$, ]/g, '')) || -parseFloat(debit.replace(/[$, ]/g, ''));
          
          if (!isNaN(amount) && description.trim().length > 3) {
            transactions.push({
              id: `rbc_nodate_line_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              date: new Date().toISOString().split('T')[0],
              description: description.trim(),
              originalDescription: description.trim(),
              amount: amount,
              source: sourceFileName
            });
            console.log(`✅ No-date line parsing: ${description.trim()} - $${amount}`);
          }
        }
      }
    }
    
    return transactions;
  }

  /**
   * Calculate confidence score for extraction
   */
  private calculateConfidence(extractedText: string[], transactions: Transaction[]): number {
    if (extractedText.length === 0) return 0;
    
    const textQuality = extractedText.reduce((sum, text) => {
      return sum + (text.length > 100 ? 1 : 0.5);
    }, 0) / extractedText.length;
    
    const transactionQuality = transactions.length > 0 ? 1 : 0;
    
    return Math.min(1, (textQuality + transactionQuality) / 2);
  }
}

export default PDFService.getInstance(); 