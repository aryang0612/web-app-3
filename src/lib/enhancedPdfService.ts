import { Transaction } from './types';

export interface PDFExtractionResult {
  success: boolean;
  transactions: Transaction[];
  extractedText: string[];
  error?: string;
  confidence: number;
  bankType?: string;
  processingTime?: number;
}

export interface PDFProcessingOptions {
  enableOCR: boolean;
  language: string;
  maxPages: number;
  confidenceThreshold: number;
  enablePreview?: boolean;
  forceBankType?: string;
}

export interface BankParser {
  name: string;
  patterns: RegExp[];
  dateFormats: string[];
  parseTransactions: (text: string, sourceFileName: string) => Transaction[];
  preprocessText?: (text: string) => string;
  confidence?: number;
}

export class EnhancedPDFService {
  private static instance: EnhancedPDFService;
  private bankParsers: Map<string, BankParser> = new Map();
  
  private constructor() {
    this.initializeBankParsers();
  }
  
  static getInstance(): EnhancedPDFService {
    if (!EnhancedPDFService.instance) {
      EnhancedPDFService.instance = new EnhancedPDFService();
    }
    return EnhancedPDFService.instance;
  }

  /**
   * Initialize bank-specific parsers
   */
  private initializeBankParsers(): void {
    // RBC Parser
    this.bankParsers.set('RBC', {
      name: 'Royal Bank of Canada',
      patterns: [
        /Royal Bank of Canada/i,
        /RBC AdvantageBanking/i,
        /Your RBC personal banking account statement/i,
        /RBC Business Banking/i,
        /RBC Online Banking/i
      ],
      dateFormats: ['DD MMM', 'DD/MM/YYYY', 'MM/DD/YYYY'],
      confidence: 0.9,
      preprocessText: this.preprocessRBCText.bind(this),
      parseTransactions: this.parseRBCTransactions.bind(this)
    });

    // TD Bank Parser
    this.bankParsers.set('TD', {
      name: 'TD Canada Trust',
      patterns: [
        /TD Canada Trust/i,
        /TD Business Banking/i,
        /TD Personal Banking/i,
        /TD Online Banking/i,
        /TD Bank Financial Group/i
      ],
      dateFormats: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'],
      confidence: 0.85,
      preprocessText: this.preprocessTDText.bind(this),
      parseTransactions: this.parseTDTransactions.bind(this)
    });

    // BMO Parser
    this.bankParsers.set('BMO', {
      name: 'Bank of Montreal',
      patterns: [
        /Bank of Montreal/i,
        /BMO Bank of Montreal/i,
        /BMO Business Banking/i,
        /BMO Personal Banking/i,
        /BMO Online Banking/i
      ],
      dateFormats: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'],
      confidence: 0.85,
      preprocessText: this.preprocessBMOText.bind(this),
      parseTransactions: this.parseBMOTransactions.bind(this)
    });

    // Scotia Bank Parser
    this.bankParsers.set('Scotia', {
      name: 'Scotiabank',
      patterns: [
        /Scotiabank/i,
        /Bank of Nova Scotia/i,
        /Scotiabank Business Banking/i,
        /Scotiabank Personal Banking/i,
        /Scotiabank Online Banking/i
      ],
      dateFormats: ['DD/MM/YYYY', 'MM/DD/YYYY', 'YYYY-MM-DD'],
      confidence: 0.85,
      preprocessText: this.preprocessScotiaText.bind(this),
      parseTransactions: this.parseScotiaTransactions.bind(this)
    });

    // CIBC Parser
    this.bankParsers.set('CIBC', {
      name: 'Canadian Imperial Bank of Commerce',
      patterns: [
        /Canadian Imperial Bank of Commerce/i,
        /CIBC Business Banking/i,
        /CIBC Personal Banking/i,
        /CIBC Online Banking/i,
        /CIBC Bank/i
      ],
      dateFormats: ['MM/DD/YYYY', 'DD/MM/YYYY', 'YYYY-MM-DD'],
      confidence: 0.85,
      preprocessText: this.preprocessCIBCText.bind(this),
      parseTransactions: this.parseCIBCTransactions.bind(this)
    });
  }

  /**
   * Detect bank type from PDF content
   */
  detectBankType(text: string): { bankType: string; confidence: number } {
    let bestMatch = { bankType: 'Unknown', confidence: 0 };

    console.log('🔍 Bank detection - checking text:', text.substring(0, 200));

    for (const [bankType, parser] of this.bankParsers) {
      for (const pattern of parser.patterns) {
        if (pattern.test(text)) {
          console.log(`✅ ${bankType} pattern matched:`, pattern.source);
          if (parser.confidence && parser.confidence > bestMatch.confidence) {
            bestMatch = { bankType, confidence: parser.confidence };
          }
        }
      }
    }

    // Fallback patterns for common bank identifiers
    if (bestMatch.bankType === 'Unknown') {
      const fallbackPatterns = [
        { pattern: /rbc|royal bank/i, bank: 'RBC', confidence: 0.8 },
        { pattern: /td canada|td bank/i, bank: 'TD', confidence: 0.8 },
        { pattern: /bmo|bank of montreal/i, bank: 'BMO', confidence: 0.8 },
        { pattern: /scotia|scotiabank/i, bank: 'Scotia', confidence: 0.8 },
        { pattern: /cibc|canadian imperial/i, bank: 'CIBC', confidence: 0.8 }
      ];

      for (const fallback of fallbackPatterns) {
        if (fallback.pattern.test(text)) {
          console.log(`✅ Fallback ${fallback.bank} pattern matched`);
          bestMatch = { bankType: fallback.bank, confidence: fallback.confidence };
          break;
        }
      }
    }

    console.log('🏦 Final bank detection result:', bestMatch);
    return bestMatch;
  }

  /**
   * Process PDF file with enhanced bank detection and parsing
   */
  async processPDF(
    file: File, 
    options: PDFProcessingOptions = {
      enableOCR: true,
      language: 'eng',
      maxPages: 50,
      confidenceThreshold: 0.6,
      enablePreview: false
    }
  ): Promise<PDFExtractionResult> {
    const startTime = Date.now();
    
    try {
      console.log(`🚀 Enhanced PDF processing started for: ${file.name}`);
      
      // Validate file
      if (!file || !file.type.includes('pdf')) {
        throw new Error('Invalid PDF file');
      }

      if (file.size > 50 * 1024 * 1024) {
        throw new Error('File size too large. Maximum 50MB allowed.');
      }

      // Extract text from PDF
      const extractedText = await this.extractTextFromPDF(file, options);
      const allText = extractedText.join('\n');
      
      // Detect bank type
      const bankDetection = options.forceBankType 
        ? { bankType: options.forceBankType, confidence: 1.0 }
        : this.detectBankType(allText);
      
      console.log(`🏦 Detected bank: ${bankDetection.bankType} (confidence: ${bankDetection.confidence})`);

      // Parse transactions using bank-specific parser
      let transactions: Transaction[] = [];
      if (bankDetection.bankType !== 'Unknown') {
        const parser = this.bankParsers.get(bankDetection.bankType);
        if (parser) {
          const preprocessedText = parser.preprocessText 
            ? parser.preprocessText(allText)
            : allText;
          transactions = parser.parseTransactions(preprocessedText, file.name);
        }
      }

      // Fallback to generic parsing if bank-specific parsing fails
      if (transactions.length === 0) {
        console.log('⚠️ Bank-specific parsing failed, trying generic parsing...');
        transactions = this.parseGenericTransactions(allText, file.name);
      }

      const processingTime = Date.now() - startTime;
      const confidence = this.calculateConfidence(extractedText, transactions, bankDetection.confidence);

      console.log(`✅ Enhanced PDF processing complete in ${processingTime}ms`);
      console.log(`📊 Results: ${transactions.length} transactions, ${confidence}% confidence`);

      return {
        success: true,
        transactions,
        extractedText,
        confidence,
        bankType: bankDetection.bankType,
        processingTime
      };
      
    } catch (error) {
      console.error('❌ Enhanced PDF processing error:', error);
      return {
        success: false,
        transactions: [],
        extractedText: [],
        error: error instanceof Error ? error.message : 'Unknown error occurred',
        confidence: 0,
        processingTime: Date.now() - startTime
      };
    }
  }

  /**
   * Enhanced text extraction with better OCR handling
   */
  private async extractTextFromPDF(
    file: File, 
    options: PDFProcessingOptions
  ): Promise<string[]> {
    const arrayBuffer = await file.arrayBuffer();
    const extractedPages: string[] = [];

    try {
      console.log(`📄 Enhanced text extraction for: ${file.name}`);
      
      // Method 1: PDF.js text extraction (client-side only)
      if (typeof window !== 'undefined') {
        try {
          const { getDocument } = await import('pdfjs-dist');
          const pdfjs = await import('pdfjs-dist');
          // PDF.js v5 doesn't need explicit worker configuration in browser environment
    // The worker is automatically handled by the library
          
          const pdf = await getDocument({ data: arrayBuffer }).promise;
          const numPages = Math.min(pdf.numPages, options.maxPages);
          
          console.log(`📄 Processing ${numPages} pages with PDF.js...`);
          
          for (let pageNum = 1; pageNum <= numPages; pageNum++) {
            try {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();
              
              if (textContent && textContent.items && textContent.items.length > 0) {
                const pageText = textContent.items
                  .map((item: any) => item.str)
                  .join(' ');
                extractedPages.push(pageText);
                console.log(`✅ Page ${pageNum}: ${pageText.length} characters`);
              } else {
                extractedPages.push('');
                console.log(`⚠️ Page ${pageNum}: No text content`);
              }
            } catch (pageError) {
              console.warn(`❌ Page ${pageNum} error:`, pageError);
              extractedPages.push('');
            }
          }
        } catch (pdfError) {
          console.error('❌ PDF.js failed:', pdfError);
        }
      } else {
        console.log('⚠️ PDF.js not available on server side, skipping text extraction');
      }

      // Method 2: Enhanced OCR for pages with insufficient text
      if (options.enableOCR) {
        await this.applyEnhancedOCR(file, extractedPages, options);
      }

      const validPages = extractedPages.filter(text => text.trim().length > 0);
      console.log(`✅ Text extraction complete: ${validPages.length}/${extractedPages.length} pages have content`);
      
      return validPages;

    } catch (error) {
      console.error('❌ Text extraction failed:', error);
      return [`PDF file: ${file.name} - Text extraction failed.`];
    }
  }

  /**
   * Enhanced OCR with better image preprocessing
   */
  private async applyEnhancedOCR(
    file: File, 
    extractedPages: string[], 
    options: PDFProcessingOptions
  ): Promise<void> {
    // OCR is not available on server side, skip it
    if (typeof window === 'undefined') {
      console.log('⚠️ OCR not available on server side, skipping');
      return;
    }
    
    try {
      console.log('🔍 Applying enhanced OCR...');
      const { createWorker } = await import('tesseract.js');
      
      for (let i = 0; i < extractedPages.length; i++) {
        if (!extractedPages[i] || extractedPages[i].trim().length < 100) {
          console.log(`🔍 OCR for page ${i + 1}...`);
          try {
            const worker = await createWorker(options.language);
            
            // Enhanced OCR options for better accuracy
            const { data: { text } } = await worker.recognize(file, {
              rectangle: { top: 0, left: 0, width: 0, height: 0 }
            });
            
            await worker.terminate();
            
            if (text && text.trim().length > 0) {
              extractedPages[i] = text;
              console.log(`✅ Page ${i + 1} OCR: ${text.length} characters`);
            }
          } catch (ocrError) {
            console.warn(`❌ OCR failed for page ${i + 1}:`, ocrError);
          }
        }
      }
    } catch (error) {
      console.error('❌ Enhanced OCR failed:', error);
    }
  }

  // Bank-specific preprocessing methods
  private preprocessRBCText(text: string): string {
    console.log('🔧 RBC text preprocessing...');
    
    // Normalize line endings
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Find transaction section
    const lines = processedText.split('\n');
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Account Activity Details') || line.includes('TRANSACTION DETAILS')) {
        startIndex = i + 1;
      }
      if (line.includes('Closing balance') || line.includes('Account Fees:')) {
        endIndex = i;
        break;
      }
    }
    
    // Extract transaction section
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      processedText = transactionLines.join('\n');
    }
    
    // Clean up formatting
    processedText = processedText
      .replace(/\s+/g, ' ')
      .replace(/\n\s+/g, '\n')
      .replace(/\s+\n/g, '\n')
      .trim();
    
    // Filter non-transaction lines
    const filteredLines = processedText.split('\n').filter(line => {
      const trimmedLine = line.trim();
      if (trimmedLine.length < 5) return false;
      if (trimmedLine.includes('Opening balance')) return false;
      if (trimmedLine.includes('Closing balance')) return false;
      if (trimmedLine.includes('Account Fees:')) return false;
      if (trimmedLine.includes('www.rbcroyalbank.com')) return false;
      return true;
    });
    
    return filteredLines.join('\n');
  }

  private preprocessTDText(text: string): string {
    console.log('🔧 TD text preprocessing...');
    
    // TD-specific preprocessing
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Find transaction section (TD specific patterns)
    const lines = processedText.split('\n');
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Transaction Details') || line.includes('Account Activity')) {
        startIndex = i + 1;
      }
      if (line.includes('Ending Balance') || line.includes('Account Summary')) {
        endIndex = i;
        break;
      }
    }
    
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      processedText = transactionLines.join('\n');
    }
    
    return processedText.trim();
  }

  private preprocessBMOText(text: string): string {
    console.log('🔧 BMO text preprocessing...');
    
    // BMO-specific preprocessing
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Find transaction section
    const lines = processedText.split('\n');
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Transaction History') || line.includes('Account Activity')) {
        startIndex = i + 1;
      }
      if (line.includes('Ending Balance') || line.includes('Account Summary')) {
        endIndex = i;
        break;
      }
    }
    
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      processedText = transactionLines.join('\n');
    }
    
    return processedText.trim();
  }

  private preprocessScotiaText(text: string): string {
    console.log('🔧 Scotia text preprocessing...');
    
    // Scotia-specific preprocessing
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Find transaction section
    const lines = processedText.split('\n');
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Transaction Details') || line.includes('Account Activity')) {
        startIndex = i + 1;
      }
      if (line.includes('Ending Balance') || line.includes('Account Summary')) {
        endIndex = i;
        break;
      }
    }
    
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      processedText = transactionLines.join('\n');
    }
    
    return processedText.trim();
  }

  private preprocessCIBCText(text: string): string {
    console.log('🔧 CIBC text preprocessing...');
    
    // CIBC-specific preprocessing
    let processedText = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    
    // Find transaction section
    const lines = processedText.split('\n');
    let startIndex = -1;
    let endIndex = lines.length;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (line.includes('Transaction Details') || line.includes('Account Activity')) {
        startIndex = i + 1;
      }
      if (line.includes('Ending Balance') || line.includes('Account Summary')) {
        endIndex = i;
        break;
      }
    }
    
    if (startIndex >= 0 && endIndex > startIndex) {
      const transactionLines = lines.slice(startIndex, endIndex);
      processedText = transactionLines.join('\n');
    }
    
    return processedText.trim();
  }

  // Bank-specific transaction parsing methods
  private parseRBCTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Parsing RBC transactions...');
    const transactions: Transaction[] = [];
    
    // RBC-specific patterns
    const patterns = [
      // Standard RBC format: Date Description Amount Amount
      /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))\s+(.+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // No-date format
      /^([A-Za-z\s]+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)$/gm
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'RBC');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse RBC transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ RBC parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  private parseTDTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Parsing TD transactions...');
    const transactions: Transaction[] = [];
    
    // TD-specific patterns
    const patterns = [
      // TD format: Date Description Amount
      /(\d{1,2}\/\d{1,2}\/\d{4})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // Alternative TD format
      /(\d{4}-\d{2}-\d{2})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'TD');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse TD transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ TD parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  private parseBMOTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Parsing BMO transactions...');
    const transactions: Transaction[] = [];
    
    // BMO-specific patterns
    const patterns = [
      // BMO format: Date Description Amount
      /(\d{1,2}\/\d{1,2}\/\d{4})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // Alternative BMO format
      /(\d{4}-\d{2}-\d{2})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'BMO');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse BMO transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ BMO parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  private parseScotiaTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Parsing Scotia transactions...');
    const transactions: Transaction[] = [];
    
    // Scotia-specific patterns
    const patterns = [
      // Scotia format: Date Description Amount
      /(\d{1,2}\/\d{1,2}\/\d{4})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // Alternative Scotia format
      /(\d{4}-\d{2}-\d{2})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'Scotia');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse Scotia transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ Scotia parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  private parseCIBCTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Parsing CIBC transactions...');
    const transactions: Transaction[] = [];
    
    // CIBC-specific patterns
    const patterns = [
      // CIBC format: Date Description Amount
      /(\d{1,2}\/\d{1,2}\/\d{4})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // Alternative CIBC format
      /(\d{4}-\d{2}-\d{2})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'CIBC');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse CIBC transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ CIBC parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  /**
   * Generic transaction parsing fallback
   */
  private parseGenericTransactions(text: string, sourceFileName: string): Transaction[] {
    console.log('🔍 Generic transaction parsing...');
    const transactions: Transaction[] = [];
    
    // Generic patterns for various formats
    const patterns = [
      // Date Description Amount
      /(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{4})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // YYYY-MM-DD format
      /(\d{4}-\d{2}-\d{2})\s+(.+?)\s+([+-]?\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi,
      // DD MMM format
      /(\d{1,2}\s+(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec))\s+(.+?)(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/gi
    ];
    
    for (const pattern of patterns) {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        try {
          const transaction = this.createTransactionFromMatch(match, sourceFileName, 'Generic');
          if (transaction) {
            transactions.push(transaction);
          }
        } catch (error) {
          console.warn('Failed to parse generic transaction:', match, error);
        }
      }
    }
    
    console.log(`✅ Generic parsing complete: ${transactions.length} transactions`);
    return transactions;
  }

  /**
   * Create transaction object from regex match
   */
  private createTransactionFromMatch(
    match: RegExpExecArray, 
    sourceFileName: string, 
    bankType: string
  ): Transaction | null {
    try {
      let date: string;
      let description: string;
      let amount: number;

      if (match.length === 4) {
        // Standard format: Date Description Amount
        const [, dateStr, descriptionStr, amountStr] = match;
        date = dateStr;
        description = descriptionStr;
        amount = parseFloat(amountStr.replace(/[$,]/g, ''));
      } else if (match.length === 5) {
        // RBC format: Date Description Debit Credit
        const [, dateStr, descriptionStr, , creditStr] = match;
        date = dateStr;
        description = descriptionStr;
        amount = parseFloat(creditStr.replace(/[$,]/g, ''));
      } else {
        return null;
      }

      // Parse date based on bank type
      const parsedDate = this.parseDate(date, bankType);
      if (!parsedDate) return null;

      // Clean description
      description = description.trim().replace(/\s+/g, ' ');

      if (isNaN(amount)) return null;

      return {
        id: `${bankType.toLowerCase()}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        date: parsedDate,
        description,
        originalDescription: description,
        amount,
        source: sourceFileName
      };

    } catch (error) {
      console.warn('Failed to create transaction from match:', match, error);
      return null;
    }
  }

  /**
   * Parse date string based on bank format
   */
  private parseDate(dateStr: string, bankType: string): string | null {
    try {
      let date: Date;

      if (bankType === 'RBC') {
        // RBC format: "06 Nov" - assume current year
        const currentYear = new Date().getFullYear();
        date = new Date(`${dateStr} ${currentYear}`);
      } else if (dateStr.includes('/')) {
        // MM/DD/YYYY or DD/MM/YYYY format
        const parts = dateStr.split('/');
        if (parts[0].length === 4) {
          // YYYY/MM/DD
          date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        } else {
          // Assume MM/DD/YYYY for most banks
          date = new Date(parseInt(parts[2]), parseInt(parts[0]) - 1, parseInt(parts[1]));
        }
      } else if (dateStr.includes('-')) {
        // YYYY-MM-DD format
        date = new Date(dateStr);
      } else {
        return null;
      }

      if (isNaN(date.getTime())) return null;

      return date.toISOString().split('T')[0];
    } catch (error) {
      console.warn('Failed to parse date:', dateStr, error);
      return null;
    }
  }

  /**
   * Calculate confidence score
   */
  private calculateConfidence(
    extractedText: string[], 
    transactions: Transaction[], 
    bankConfidence: number = 0.5
  ): number {
    const textConfidence = extractedText.length > 0 ? 0.8 : 0.3;
    const transactionConfidence = transactions.length > 0 ? 0.9 : 0.1;
    
    return Math.round((textConfidence + transactionConfidence + bankConfidence) / 3 * 100);
  }

  /**
   * Get supported banks
   */
  getSupportedBanks(): string[] {
    return Array.from(this.bankParsers.keys());
  }

  /**
   * Get bank parser info
   */
  getBankParser(bankType: string): BankParser | undefined {
    return this.bankParsers.get(bankType);
  }
} 