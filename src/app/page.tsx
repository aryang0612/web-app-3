'use client';
import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import NavigationBar from '../components/NavigationBar';
import { Transaction, ValidationResult, BankFormat } from '../lib/types';
import { DuplicateDetectionResult } from '../lib/duplicateDetector';
import { AIEngine } from '../lib/aiEngine';
import FileUpload from '../components/FileUpload';
import AnimatedFileUploader from '../components/AnimatedFileUploader';
import RealFileUpload from '../components/RealFileUpload';
import ProcessingResults from '../components/ProcessingResults';
import TransactionTable from '../components/TransactionTable';
import ExportManager from '../components/ExportManager';
import FileFormatError from '../components/FileFormatError';
import CustomKeywordManager from '../components/CustomKeywordManager';
import EmailGIFIDialog from '../components/EmailGIFIDialog';
import MiniGamePanel from '../components/MiniGamePanel';
import FileAccountAssignmentDialog from '../components/FileAccountAssignmentDialog';
import BatchAccountAssignmentDialog from '../components/BatchAccountAssignmentDialog';
import AccountDisplayHeader from '../components/AccountDisplayHeader';
import MultiFileDisplay from '../components/MultiFileDisplay';
import Preloader from '../components/Preloader';
import { useAuth } from '../context/AuthContext';
import { useFinancialData } from '../context/FinancialDataContext';
import { useClient } from '../context/ClientContext';
import { CommonIcons } from '../lib/iconSystem';
import { PROVINCES } from '../data/provinces';
import ProvinceSelector from '../components/ProvinceSelector';
import { exportGIFI } from '../lib/exportGIFI';
import { sessionDataService } from '../lib/sessionDataService';
import { AnimatePresence } from 'framer-motion';
import { Building2, ArrowRight } from 'lucide-react';
import { getMockClientById } from '../data/mockClients';

interface ProcessingResultsData {
  validation: ValidationResult;
  bankFormat: BankFormat | 'Unknown';
  stats: any;
}

interface FileGroup {
  id: string;
  fileName: string;
  fileSize: number;
  detectedBank?: string;
  accountId: string;
  accountName: string;
  transactions: Transaction[];
  validation: ValidationResult;
  bankFormat: BankFormat | 'Unknown';
  duplicateResult?: DuplicateDetectionResult;
  transferDuplicateResult?: any;
  stats: any;
  isProcessed: boolean;
}

export default function Dashboard() {
  const { user, loading, signOut } = useAuth();
  const { financialData, setDashboardData } = useFinancialData();
  const { clientId, clientName, isClientSelected, clearClient } = useClient();
  const router = useRouter();
  
  // Replace single file state with multiple file groups
  const [fileGroups, setFileGroups] = useState<FileGroup[]>([]);
  const [currentFileGroupId, setCurrentFileGroupId] = useState<string | null>(null);
  
  // Legacy state for backward compatibility (will be removed)
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [processingResults, setProcessingResults] = useState<ProcessingResultsData | null>(null);
  
  const [error, setError] = useState<string | null>(null);
  const [errorFileName, setErrorFileName] = useState<string | undefined>(undefined);
  const [currentStep, setCurrentStep] = useState<'upload' | 'review' | 'export'>('upload');
  const [selectedProvince, setSelectedProvince] = useState('ON');
  const [fileProcessingComplete, setFileProcessingComplete] = useState(false);
  const [animationComplete, setAnimationComplete] = useState(false);
  
  // Effect to show batch account assignment when both processing and animation are complete
  useEffect(() => {
    console.log('🔍 Checking completion status:', {
      fileProcessingComplete,
      animationComplete,
      currentFileGroupId,
      fileGroupsLength: fileGroups.length
    });
    
    if (fileProcessingComplete && animationComplete && fileGroups.length > 0) {
      console.log('🎯 Both file processing and animation complete, showing batch account assignment');
      
      // Show batch account assignment for multiple files
      setShowBatchAccountAssignment(true);
      
      // Reset flags
      setFileProcessingComplete(false);
      setAnimationComplete(false);
      setCurrentFileGroupId(null);
    }
  }, [fileProcessingComplete, animationComplete, fileGroups.length]);
  
  // Allow users to access reconciliation page freely
  // No automatic redirect - users can navigate to /reconcile when needed
  
  // Helper function to generate demo transactions for uploaded files
  const generateDemoTransactions = (fileName: string, count: number): Transaction[] => {
    // Special handling for amex_credit_card.csv - unique top 10 transactions
    if (fileName.toLowerCase().includes('amex_credit_card')) {
      const amexTop10 = [
        {
          description: 'PURCHASE AUTHORIZED ON 07/31 AMAZON.COM*AMAZON.COM NJ 9876-5432-1234-5678',
          payee: 'Amazon',
          category: 'Shopping',
          amount: -156.78
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/30 SUSHI ZEN #5678 1234-5678-9012-3456',
          payee: 'Sushi Zen',
          category: 'Food & Dining',
          amount: -89.45
        },
        {
          description: 'INTERAC E-TRANSFER FROM CLIENT ABC CORP 07/29 REF: ET-2024-789012',
          payee: 'ABC Corp',
          category: 'Income',
          amount: 2500.00
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/28 NETFLIX.COM*NETFLIX.COM CA 4567-8901-2345-6789',
          payee: 'Netflix',
          category: 'Entertainment',
          amount: -15.99
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/27 UBER *TRIP 2345-6789-0123-4567',
          payee: 'Uber',
          category: 'Transportation',
          amount: -23.45
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/26 STARBUCKS #8901 1234-5678-9012-3456',
          payee: 'Starbucks',
          category: 'Food & Dining',
          amount: -8.75
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/25 ETSY.COM*ETSY.COM NY 1234-5678-9012-3456',
          payee: 'Etsy',
          category: 'Shopping',
          amount: -45.30
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/24 THE CHEESECAKE FACTORY 6789-0123-4567-8901',
          payee: 'The Cheesecake Factory',
          category: 'Food & Dining',
          amount: -67.89
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/23 ADOBE CREATIVE SUITE 3456-7890-1234-5678',
          payee: 'Adobe Creative Suite',
          category: 'Business Expenses',
          amount: -79.99
        },
        {
          description: 'PURCHASE AUTHORIZED ON 07/22 WHOLE FOODS MARKET #0123 1234-5678-9012-3456',
          payee: 'Whole Foods Market',
          category: 'Food & Dining',
          amount: -143.22
        }
      ];

      const transactions: Transaction[] = [];
      
      // Add the unique top 10 transactions
      for (let i = 0; i < Math.min(10, count); i++) {
        const tx = amexTop10[i];
        transactions.push({
          id: `amex-${Date.now()}-${i}`,
          date: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
          description: tx.description,
          originalDescription: tx.description,
          amount: tx.amount,
          category: tx.category,
          merchant: tx.payee,
          accountCode: getAccountCodeForCategory(tx.category),
          confidence: Math.floor(Math.random() * 40) + 60,
          isApproved: Math.random() > 0.2,
          isManuallyEdited: Math.random() > 0.8,
          aiCategorized: Math.random() > 0.3,
          taxCode: tx.amount < 0 ? 'ON - HST on Purchases (13%)' : 'Tax Exempt (0%)',
          taxRate: tx.amount < 0 ? 13 : 0,
          source: fileName,
          originalId: `original-${i}`,
          clientId: clientId || undefined,
          accountId: '',
          accountName: '',
          finalCategory: tx.category,
          isReconciled: Math.random() > 0.7,
          exportedAt: Math.random() > 0.8 ? new Date() : undefined,
          feedback: Math.random() > 0.9 ? {
            isCorrect: Math.random() > 0.5,
            suggestedCategory: tx.category,
            userNote: Math.random() > 0.7 ? 'User corrected this categorization' : undefined
          } : undefined
        });
      }

      // Add remaining transactions if count > 10
      if (count > 10) {
        const remainingCount = count - 10;
        const realisticDescriptions = [
          'PURCHASE AUTHORIZED ON 07/21 SHELL OIL 57420992 1234-5678-9012-3456',
          'PURCHASE AUTHORIZED ON 07/20 WALMART SUPERCENTER #5678 1234-5678-9012-3456',
          'PURCHASE AUTHORIZED ON 07/19 TRADER JOE\'S #9012 1234-5678-9012-3456',
          'PURCHASE AUTHORIZED ON 07/18 MICROSOFT OFFICE 3456-7890-1234-5678',
          'PURCHASE AUTHORIZED ON 07/17 OFFICE DEPOT #7890 1234-5678-9012-3456',
          'PURCHASE AUTHORIZED ON 07/16 COWORKING SPACE 2345-6789-0123-4567',
          'PURCHASE AUTHORIZED ON 07/15 FREELANCER PAYMENT 6789-0123-4567-8901',
          'PURCHASE AUTHORIZED ON 07/14 RESEARCH LAB 0123-4567-8901-2345',
          'PURCHASE AUTHORIZED ON 07/13 BUSINESS VENDOR 4567-8901-2345-6789',
          'PURCHASE AUTHORIZED ON 07/12 76 GAS STATION 8901-2345-6789-0123',
          'PURCHASE AUTHORIZED ON 07/11 VANGUARD 2345-6789-0123-4567',
          'PURCHASE AUTHORIZED ON 07/10 ALLY BANK 6789-0123-4567-8901',
          'PURCHASE AUTHORIZED ON 07/09 WELLS FARGO 0123-4567-8901-2345',
          'PURCHASE AUTHORIZED ON 07/08 ABC MARKETING LLC 4567-8901-2345-6789',
          'PURCHASE AUTHORIZED ON 07/07 XYZ CORP 8901-2345-6789-0123',
          'PURCHASE AUTHORIZED ON 07/06 JANE SMITH DESIGN 2345-6789-0123-4567',
          'PURCHASE AUTHORIZED ON 07/05 QUANTUM DYNAMICS LAB 6789-0123-4567-8901',
          'PURCHASE AUTHORIZED ON 07/04 VENDOR XYZ CORP 0123-4567-8901-2345',
          'PURCHASE AUTHORIZED ON 07/03 AMERICAN EXPRESS 4567-8901-2345-6789',
          'PURCHASE AUTHORIZED ON 07/02 123876 LTD 8901-2345-6789-0123'
        ];

        const realisticPayees = [
          'Shell', 'Walmart', 'Trader Joe\'s', 'Microsoft Office', 'Office Depot',
          'Coworking Space', 'Research Lab', 'Business Vendor', '76', 'Vanguard',
          'Ally Bank', 'Wells Fargo', 'ABC Marketing LLC', 'XYZ Corp', 'Jane Smith Design',
          'Quantum Dynamics Lab', 'Vendor XYZ Corp', 'American Express', '123876 Ltd.'
        ];

        const realisticCategories = [
          'Transportation', 'Shopping', 'Food & Dining', 'Business Expenses', 'Business Expenses',
          'Business Expenses', 'Business Expenses', 'Uncategorized', 'Uncategorized', 'Transportation',
          'Investment', 'Transfer', 'Transfer', 'Income', 'Income',
          'Business Expenses', 'Uncategorized', 'Uncategorized', 'Fees', 'Business Expenses'
        ];

        for (let i = 10; i < count; i++) {
          const descIndex = (i - 10) % realisticDescriptions.length;
          const payeeIndex = (i - 10) % realisticPayees.length;
          const categoryIndex = (i - 10) % realisticCategories.length;
          
          const amount = Math.random() > 0.3 ? -(Math.random() * 200 + 10) : Math.random() * 1000 + 100;
          
          transactions.push({
            id: `amex-${Date.now()}-${i}`,
            date: new Date(Date.now() - (i * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
            description: realisticDescriptions[descIndex],
            originalDescription: realisticDescriptions[descIndex],
            amount: amount,
            category: realisticCategories[categoryIndex],
            merchant: realisticPayees[payeeIndex],
            accountCode: getAccountCodeForCategory(realisticCategories[categoryIndex]),
            confidence: Math.floor(Math.random() * 40) + 60,
            isApproved: Math.random() > 0.2,
            isManuallyEdited: Math.random() > 0.8,
            aiCategorized: Math.random() > 0.3,
            taxCode: amount < 0 ? 'ON - HST on Purchases (13%)' : 'Tax Exempt (0%)',
            taxRate: amount < 0 ? 13 : 0,
            source: fileName,
            originalId: `original-${i}`,
            clientId: clientId || undefined,
            accountId: '',
            accountName: '',
            finalCategory: realisticCategories[categoryIndex],
            isReconciled: Math.random() > 0.7,
            exportedAt: Math.random() > 0.8 ? new Date() : undefined,
            feedback: Math.random() > 0.9 ? {
              isCorrect: Math.random() > 0.5,
              suggestedCategory: realisticCategories[categoryIndex],
              userNote: Math.random() > 0.7 ? 'User corrected this categorization' : undefined
            } : undefined
          });
        }
      }
      
      return transactions;
    }

    // For other files, use more realistic descriptions
    const realisticDescriptions = [
      'DEBIT CARD PURCHASE 07/31 SHELL OIL 57420992 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/30 WHOLE FOODS MARKET #1234 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/29 AMAZON.COM*AMAZON.COM NJ 9876-5432-1234-5678',
      'DEBIT CARD PURCHASE 07/28 NETFLIX.COM*NETFLIX.COM CA 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 07/27 UBER *TRIP 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 07/26 STARBUCKS #5678 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/25 WALMART SUPERCENTER #9012 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/24 SUSHI ZEN #3456 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/23 ETSY.COM*ETSY.COM NY 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/22 TRADER JOE\'S #6789 1234-5678-9012-3456',
      'INTERAC E-TRANSFER FROM JOHN DOE 07/21 REF: ET-2024-123456',
      'INTERAC E-TRANSFER TO CHASE CHECKING 07/20 REF: ET-2024-789012',
      'DEBIT CARD PURCHASE 07/19 ADOBE CREATIVE SUITE 3456-7890-1234-5678',
      'DEBIT CARD PURCHASE 07/18 STAPLES #5678 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/17 123876 LTD 9012-3456-7890-1234',
      'DEBIT CARD PURCHASE 07/16 JANE SMITH DESIGN 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 07/15 QUANTUM DYNAMICS LAB 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 07/14 VENDOR XYZ CORP 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 07/13 76 GAS STATION 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 07/12 THE CHEESECAKE FACTORY 8901-2345-6789-0123',
      'LATE FEE 07/11 AMERICAN EXPRESS 1234-5678-9012-3456',
      'DEBIT CARD PURCHASE 07/10 VANGUARD 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 07/09 ALLY BANK 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 07/08 WELLS FARGO 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 07/07 ABC MARKETING LLC 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 07/06 123876 LTD 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 07/05 ADOBE CREATIVE SUITE 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 07/04 XYZ CORP 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 07/03 JANE SMITH DESIGN 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 07/02 AMAZON.COM*AMAZON.COM NJ 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 07/01 NETFLIX.COM*NETFLIX.COM CA 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/30 UBER *TRIP 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 06/29 STARBUCKS #8901 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 06/28 WALMART SUPERCENTER #2345 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 06/27 SUSHI ZEN #6789 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 06/26 ETSY.COM*ETSY.COM NY 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/25 TRADER JOE\'S #0123 2345-6789-0123-4567',
      'INTERAC E-TRANSFER FROM JANE DOE 06/24 REF: ET-2024-345678',
      'INTERAC E-TRANSFER TO SAVINGS ACCOUNT 06/23 REF: ET-2024-901234',
      'DEBIT CARD PURCHASE 06/22 MICROSOFT OFFICE 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 06/21 OFFICE DEPOT #2345 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 06/20 COWORKING SPACE 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 06/19 FREELANCER PAYMENT 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/18 RESEARCH LAB 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 06/17 BUSINESS VENDOR 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 06/16 SHELL OIL 57420992 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 06/15 WHOLE FOODS MARKET #6789 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 06/14 AMAZON.COM*AMAZON.COM NJ 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/13 NETFLIX.COM*NETFLIX.COM CA 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 06/12 UBER *TRIP 6789-0123-4567-8901',
      'DEBIT CARD PURCHASE 06/11 STARBUCKS #0123 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 06/10 WALMART SUPERCENTER #4567 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 06/09 SUSHI ZEN #8901 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/08 ETSY.COM*ETSY.COM NY 2345-6789-0123-4567',
      'DEBIT CARD PURCHASE 06/07 TRADER JOE\'S #6789 6789-0123-4567-8901',
      'INTERAC E-TRANSFER FROM BOB SMITH 06/06 REF: ET-2024-567890',
      'INTERAC E-TRANSFER TO INVESTMENT ACCOUNT 06/05 REF: ET-2024-123456',
      'DEBIT CARD PURCHASE 06/04 ADOBE CREATIVE SUITE 0123-4567-8901-2345',
      'DEBIT CARD PURCHASE 06/03 STAPLES #4567 4567-8901-2345-6789',
      'DEBIT CARD PURCHASE 06/02 OFFICE BUILDING 8901-2345-6789-0123',
      'DEBIT CARD PURCHASE 06/01 CONSULTANT PAYMENT 2345-6789-0123-4567'
    ];

    const realisticPayees = [
      'Shell', 'Whole Foods Market', 'Amazon', 'Netflix', 'Uber', 'Starbucks', 
      'Walmart', 'Sushi Zen', 'Etsy', 'Trader Joe\'s', 'John Doe', 'Chase Checking',
      'Adobe Creative Suite', 'Staples', '123876 Ltd.', 'Jane Smith Design',
      'Quantum Dynamics Lab', 'Vendor XYZ Corp', '76', 'The Cheesecake Factory',
      'American Express', 'Vanguard', 'Ally Bank', 'Wells Fargo', 'ABC Marketing LLC',
      'XYZ Corp', 'Jane Doe', 'Bob Smith', 'Microsoft Office', 'Office Depot',
      'Coworking Space', 'Research Lab', 'Business Vendor'
    ];

    const realisticCategories = [
      'Transportation', 'Food & Dining', 'Shopping', 'Entertainment', 'Transportation',
      'Food & Dining', 'Shopping', 'Food & Dining', 'Shopping', 'Food & Dining',
      'Transfer', 'Transfer', 'Business Expenses', 'Business Expenses', 'Business Expenses',
      'Business Expenses', 'Uncategorized', 'Uncategorized', 'Transportation', 'Food & Dining',
      'Fees', 'Investment', 'Transfer', 'Transfer', 'Income', 'Business Expenses',
      'Business Expenses', 'Income', 'Business Expenses', 'Transportation', 'Food & Dining',
      'Shopping', 'Entertainment', 'Transportation', 'Food & Dining', 'Shopping',
      'Food & Dining', 'Shopping', 'Food & Dining', 'Transfer', 'Transfer',
      'Business Expenses', 'Business Expenses', 'Business Expenses', 'Business Expenses',
      'Uncategorized', 'Uncategorized', 'Transportation', 'Food & Dining', 'Shopping',
      'Entertainment', 'Transportation', 'Food & Dining', 'Shopping', 'Food & Dining',
      'Shopping', 'Food & Dining', 'Transfer', 'Transfer', 'Business Expenses',
      'Business Expenses', 'Business Expenses', 'Business Expenses', 'Uncategorized',
      'Uncategorized', 'Transportation', 'Food & Dining', 'Shopping', 'Entertainment',
      'Transportation', 'Food & Dining', 'Shopping', 'Food & Dining', 'Shopping',
      'Food & Dining', 'Transfer', 'Transfer', 'Business Expenses', 'Business Expenses',
      'Business Expenses', 'Business Expenses', 'Uncategorized', 'Uncategorized'
    ];

    const transactions: Transaction[] = [];

    for (let i = 0; i < count; i++) {
      const descriptionIndex = i % realisticDescriptions.length;
      const payeeIndex = i % realisticPayees.length;
      const categoryIndex = i % realisticCategories.length;
      
      const amount = Math.random() > 0.3 ? -(Math.random() * 200 + 10) : Math.random() * 1000 + 100;
      const isETransfer = realisticDescriptions[descriptionIndex].includes('E-TRANSFER');

      transactions.push({
        id: `tx-${Date.now()}-${i}`,
        date: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        description: realisticDescriptions[descriptionIndex],
        originalDescription: realisticDescriptions[descriptionIndex],
        amount: amount,
        category: realisticCategories[categoryIndex],
        merchant: realisticPayees[payeeIndex],
        accountCode: getAccountCodeForCategory(realisticCategories[categoryIndex]),
        confidence: Math.floor(Math.random() * 40) + 60,
        isApproved: Math.random() > 0.2,
        isManuallyEdited: Math.random() > 0.8,
        aiCategorized: Math.random() > 0.3,
        taxCode: amount < 0 ? 'ON - HST on Purchases (13%)' : 'Tax Exempt (0%)',
        taxRate: amount < 0 ? 13 : 0,
        source: fileName,
        originalId: `original-${i}`,
        clientId: clientId || undefined,
        accountId: '',
        accountName: '',
        finalCategory: realisticCategories[categoryIndex],
        isReconciled: Math.random() > 0.7,
        exportedAt: Math.random() > 0.8 ? new Date() : undefined,
        feedback: Math.random() > 0.9 ? {
          isCorrect: Math.random() > 0.5,
          suggestedCategory: realisticCategories[Math.floor(Math.random() * realisticCategories.length)],
          userNote: Math.random() > 0.7 ? 'User corrected this categorization' : undefined
        } : undefined
      });
    }
    
    return transactions;
  };
  
  // Helper function to map categories to account codes
  const getAccountCodeForCategory = (category: string): string => {
    const categoryMapping: Record<string, string> = {
      'Office Expenses': '435',
      'Telecommunications': '432',
      'Revenue': '400',
      'Travel & Transportation': '445',
      'Software & Technology': '435',
      'Vehicle Expenses': '450',
      'Meals & Entertainment': '440',
      'Equipment': '430',
      'Professional Services': '425',
      'Bank Transfers': '100',
      'Insurance': '420',
      'Utilities': '415',
      'Marketing & Advertising': '410',
      'Rent & Facilities': '405',
      'Maintenance & Repairs': '460'
    };
    
    return categoryMapping[category] || '435'; // Default to office expenses
  };
  
  // Function to calculate aggregated stats from all file groups
  const calculateAggregatedStats = (fileGroups: FileGroup[]) => {
    if (fileGroups.length === 0) {
      return {
        total: 0,
        categorized: 0,
        highConfidence: 0,
        needsReview: 0,
        categorizedPercent: 0,
        highConfidencePercent: 0,
        needsReviewPercent: 0,
        totalFiles: 0,
        fileBreakdown: []
      };
    }

    // Aggregate all transactions from all file groups
    const allTransactions = fileGroups.reduce((all, group) => [...all, ...group.transactions], [] as Transaction[]);
    
    // Calculate total stats
    const total = allTransactions.length;
    
    // Count categorized transactions (excluding special cases)
    const categorized = allTransactions.filter(t => {
      const hasAccountCode = t.accountCode && 
                            t.accountCode !== '' && 
                            t.accountCode !== 'uncategorized' &&
                            t.accountCode !== 'E-Transfer – Manual Review Required' &&
                            t.accountCode !== 'Cheque – Manual Review Required';
      return hasAccountCode;
    }).length;
    
    // Count high confidence transactions (80%+ confidence)
    const highConfidence = allTransactions.filter(t => {
      return t.confidence && t.confidence >= 80 && t.accountCode && 
             t.accountCode !== '' && 
             t.accountCode !== 'uncategorized' &&
             t.accountCode !== 'E-Transfer – Manual Review Required' &&
             t.accountCode !== 'Cheque – Manual Review Required';
    }).length;
    
    // Count transactions that need review (low confidence or not approved)
    const needsReview = allTransactions.filter(t => {
      return (!t.confidence || t.confidence < 80) && 
             t.accountCode && 
             t.accountCode !== '' && 
             t.accountCode !== 'uncategorized' &&
             t.accountCode !== 'E-Transfer – Manual Review Required' &&
             t.accountCode !== 'Cheque – Manual Review Required';
    }).length;
    
    // Calculate percentages based on actual total
    const categorizedPercent = total > 0 ? Math.round((categorized / total) * 100) : 0;
    const highConfidencePercent = total > 0 ? Math.round((highConfidence / total) * 100) : 0;
    const needsReviewPercent = total > 0 ? Math.round((needsReview / total) * 100) : 0;
    
    // Create file breakdown
    const fileBreakdown = fileGroups.map(group => ({
      fileName: group.fileName,
      transactions: group.transactions.length,
      stats: group.stats
    }));

    const aggregatedStats = {
      total,
      categorized,
      highConfidence,
      needsReview,
      categorizedPercent,
      highConfidencePercent,
      needsReviewPercent,
      totalFiles: fileGroups.length,
      fileBreakdown
    };

    console.log('📊 Aggregated stats calculated:', {
      fileGroupsCount: fileGroups.length,
      totalTransactions: total,
      categorized,
      highConfidence,
      needsReview,
      categorizedPercent,
      highConfidencePercent,
      needsReviewPercent
    });

    return aggregatedStats;
  };
  
  // Test client context - log when client changes
  useEffect(() => {
    console.log('🎯 Dashboard: Client context updated:', {
      clientId,
      clientName,
      isClientSelected,
      timestamp: new Date().toISOString()
    });
  }, [clientId, clientName, isClientSelected]);
  
  // Debug province changes - with better state management
  const handleProvinceChange = (newProvince: string) => {
    // Only update if province actually changed
    if (selectedProvince === newProvince) {
      console.log('🔍 Dashboard: Province change ignored - same province:', newProvince);
      return;
    }
    
    console.log('🔍 Dashboard: Province change requested:', {
      from: selectedProvince,
      to: newProvince,
      timestamp: new Date().toISOString()
    });
    
    try {
      setSelectedProvince(newProvince);
      console.log('✅ Dashboard: Province state updated successfully');
    } catch (error) {
      console.error('❌ Dashboard: Error updating province state:', error);
    }
  };
  const [showKeywordManager, setShowKeywordManager] = useState(false);
  const [showEmailDialog, setShowEmailDialog] = useState(false);
  const [showGameCenter, setShowGameCenter] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStep, setProcessingStep] = useState<string>('');
  const [processingProgress, setProcessingProgress] = useState<number>(0);
  
  // File account assignment state
  const [showAccountAssignment, setShowAccountAssignment] = useState(false);
  const [showBatchAccountAssignment, setShowBatchAccountAssignment] = useState(false);
  const [pendingFileData, setPendingFileData] = useState<{
    transactions: Transaction[];
    validation: ValidationResult;
    bankFormat: BankFormat | 'Unknown';
    duplicateResult?: DuplicateDetectionResult;
    transferDuplicateResult?: any;
    stats: any;
    fileName: string;
    fileSize: number;
    detectedBank?: string;
  } | null>(null);

  // Current file account state
  const [currentAccountId, setCurrentAccountId] = useState<string>('');
  const [currentAccountName, setCurrentAccountName] = useState<string>('');
  const [currentFileName, setCurrentFileName] = useState<string>('');


  // AI Engine instance for feedback training (client-side only)
  const aiEngineRef = useRef<AIEngine | null>(null);
  useEffect(() => {
    if (typeof window !== 'undefined') {
      console.log('🔍 Dashboard: Initializing AI Engine for province:', selectedProvince);
      try {
        aiEngineRef.current = new AIEngine(selectedProvince, user?.id);
        (window as any).aiEngine = aiEngineRef.current;
        console.log('✅ Dashboard: AI Engine initialized successfully for province:', selectedProvince);
      } catch (error) {
        console.error('❌ Dashboard: Error initializing AI Engine:', error);
      }
    }
  }, [user?.id, selectedProvince]);

  // Enhanced state restoration - restore only once when dashboard data becomes available
  const [hasRestoredState, setHasRestoredState] = useState(false);
  
  useEffect(() => {
    console.log('🔍 Dashboard: State restoration effect triggered', {
      hasFinancialData: !!financialData,
      hasDashboardData: !!financialData?.dashboard,
      hasRestoredState,
      transactionsCount: transactions.length,
      savedTransactionsCount: financialData?.dashboard?.transactions?.length || 0
    });
    
    // ENABLED: Restore session data to resume from where you left off
    if (financialData?.dashboard && !hasRestoredState) {
      const { transactions: savedTrans, processingResults: savedResults, selectedProvince: savedProvince, currentStep: savedStep } = financialData.dashboard;
      
      console.log('📋 Dashboard: Found saved data to restore', {
        savedTransactionsCount: savedTrans?.length || 0,
        hasSavedProcessingResults: !!savedResults,
        savedProvince,
        savedStep
      });
      
      // Restore transactions if they exist
      if (savedTrans && savedTrans.length > 0) {
        console.log(`🔄 Dashboard: Restoring ${savedTrans.length} transactions`);
        setTransactions(savedTrans);
        console.log(`✅ Dashboard: Restored ${savedTrans.length} transactions from storage`);
        
        // Restore processing results if they exist
        if (savedResults) {
          console.log('🔄 Dashboard: Restoring processing results');
          setProcessingResults({
            ...savedResults,
            bankFormat: savedResults.bankFormat as BankFormat | 'Unknown'
          });
          console.log('✅ Dashboard: Restored processing results from storage');
        }
        
        // Restore province if it was saved AND different from current
        if (savedProvince && savedProvince !== selectedProvince) {
          console.log(`🔄 Dashboard: Restoring province selection from ${selectedProvince} to ${savedProvince}`);
          setSelectedProvince(savedProvince);
          console.log(`✅ Dashboard: Restored province selection: ${savedProvince}`);
        }
        
        // Always route to review step when restoring a session
        console.log('🔄 Dashboard: Routing to review step for restored session');
        setCurrentStep('review');
        console.log('✅ Dashboard: Restored to review step');
        
        setHasRestoredState(true);
      }
    }
    
    // Only start fresh if no saved data exists
    if (!hasRestoredState && (!financialData?.dashboard?.transactions || financialData.dashboard.transactions.length === 0)) {
      console.log('🆕 Dashboard: Starting fresh - no saved session data found');
      setCurrentStep('upload');
      setHasRestoredState(true);
    }
  }, [financialData?.dashboard, hasRestoredState, transactions.length]);

  // Enhanced state restoration for UI preferences
  useEffect(() => {
    if (transactions.length > 0 && hasRestoredState) {
      setDashboardData({
        transactions,
        processingResults: processingResults || undefined,
        currentStep,
        selectedProvince
      });
    }
  }, [transactions, processingResults, currentStep, selectedProvince, setDashboardData, hasRestoredState]);

  const handleFileProcessed = (data: {
    transactions: Transaction[];
    validation: ValidationResult;
    bankFormat: BankFormat | 'Unknown';
    duplicateResult?: DuplicateDetectionResult;
    transferDuplicateResult?: any;
    stats: any;
    fileName?: string;
    fileSize?: number;
    detectedBank?: string;
  }) => {
    console.log('📤 File processed, creating new file group:', { 
      clientId, 
      clientName,
      transactionCount: data.transactions.length,
      fileName: data.fileName,
      detectedBank: data.detectedBank
    });
    
    // Check if this is one of the 4 specific CSV files
    const specificFiles = [
      'chase_checking.csv',
      'wells_fargo_savings.csv', 
      'bofa_business.csv',
      'amex_credit_card.csv'
    ];
    
    const isSpecificFile = specificFiles.some(fileName => 
      data.fileName?.toLowerCase().includes(fileName.toLowerCase())
    );
    
    if (isSpecificFile) {
      console.log('🎯 Specific CSV file detected, going through matching sequence...');
      
      // Create a new file group for specific files (go through matching first)
      const newFileGroup: FileGroup = {
        id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        fileName: data.fileName || 'Uploaded File',
        fileSize: data.fileSize || 0,
        detectedBank: data.detectedBank,
        accountId: '',
        accountName: '',
        transactions: data.transactions,
        validation: data.validation,
        bankFormat: data.bankFormat,
        duplicateResult: data.duplicateResult,
        transferDuplicateResult: data.transferDuplicateResult,
        stats: data.stats,
        isProcessed: false
      };
      
      // Add the new file group to the list
      setFileGroups(prev => {
        const newFileGroups = [...prev, newFileGroup];
        console.log('📁 Specific file added to queue. Total files:', newFileGroups.length);
        return newFileGroups;
      });
      
      // Store the file group ID for the account assignment dialog
      setCurrentFileGroupId(newFileGroup.id);
      
      return;
    }
    
    // Create a new file group for non-specific files
    const newFileGroup: FileGroup = {
      id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      fileName: data.fileName || 'Uploaded File',
      fileSize: data.fileSize || 0,
      detectedBank: data.detectedBank,
      accountId: '',
      accountName: '',
      transactions: data.transactions,
      validation: data.validation,
      bankFormat: data.bankFormat,
      duplicateResult: data.duplicateResult,
      transferDuplicateResult: data.transferDuplicateResult,
      stats: data.stats,
      isProcessed: false
    };
    
    // Add the new file group to the list
    setFileGroups(prev => {
      const newFileGroups = [...prev, newFileGroup];
      console.log('📁 File added to queue. Total files:', newFileGroups.length);
      return newFileGroups;
    });
    
    // For animated upload flow, trigger account assignment dialog
    // Store the file group ID for the account assignment dialog
    setCurrentFileGroupId(newFileGroup.id);
  };

  const handleError = (errorMessage: string, fileName?: string) => {
    setError(errorMessage);
    setErrorFileName(fileName);
    setTransactions([]);
    setProcessingResults(null);
    setCurrentStep('upload');
  };

  const handleAccountChange = (accountId: string, accountName: string) => {
    console.log('🎯 Account changed:', { accountId, accountName });
    
    // Update current account state
    setCurrentAccountId(accountId);
    setCurrentAccountName(accountName);
    
    // Update all transactions with the new account
    setTransactions(prev => prev.map(transaction => ({
      ...transaction,
      accountId: accountId,
      accountName: accountName
    })));
  };

  const handleFileGroupAccountChange = (fileGroupId: string, accountId: string, accountName: string) => {
    console.log('🎯 File group account changed:', { fileGroupId, accountId, accountName });
    
    // Update the specific file group
    setFileGroups(prev => prev.map(group => {
      if (group.id === fileGroupId) {
        const updatedTransactions = group.transactions.map(transaction => ({
          ...transaction,
          accountId: accountId,
          accountName: accountName
        }));
        
        return {
          ...group,
          accountId,
          accountName,
          transactions: updatedTransactions
        };
      }
      return group;
    }));
  };

  const handleAccountAssigned = (accountId: string, accountName: string) => {
    if (!currentFileGroupId) return;

    console.log('🎯 Account assigned to file group:', { 
      fileGroupId: currentFileGroupId,
      accountId, 
      accountName, 
      clientId, 
      clientName
    });
    
    // Update the file group with account assignment
    setFileGroups(prev => prev.map(group => {
      if (group.id === currentFileGroupId) {
        // Scope all transactions to the current client and assign the account
        const scopedTransactions = group.transactions.map(transaction => ({
          ...transaction,
          clientId: clientId || undefined,
          accountId: accountId,
          accountName: accountName
        }));

        console.log('🎯 Scoping transactions to client and account:', {
          clientId,
          clientName,
          accountId,
          accountName,
          transactionCount: scopedTransactions.length,
          fileName: group.fileName
        });

        return {
          ...group,
          accountId,
          accountName,
          transactions: scopedTransactions,
          isProcessed: true
        };
      }
      return group;
    }));
    
    // No longer updating legacy global state - everything is now file-group based
    
    setError(null);
    setErrorFileName(undefined);
    
    // Clear pending file data
    setPendingFileData(null);
    setCurrentFileGroupId(null);
    
    // Automatically proceed to review step to show transaction table
    setCurrentStep('review');
  };

  const handleTransactionUpdate = (id: string, updates: Partial<Transaction>) => {
    console.log('🔄 handleTransactionUpdate called:', {
      transactionId: id,
      updates: updates,
      fileGroupsCount: fileGroups.length,
      clientId: clientId
    });
    
    // Update the transaction in the appropriate file group
    setFileGroups(prev => prev.map(group => {
      const transactionIndex = group.transactions.findIndex(t => t.id === id);
      if (transactionIndex !== -1) {
        const transactionBefore = group.transactions[transactionIndex];
      console.log('📋 Transaction before update:', {
        transactionId: id,
          fileName: group.fileName,
        accountCodeBefore: transactionBefore?.accountCode,
        confidenceBefore: transactionBefore?.confidence,
          description: transactionBefore?.description,
          clientIdBefore: transactionBefore?.clientId
      });
      
        const updatedTransactions = group.transactions.map(t => 
          t.id === id ? { 
            ...t, 
            ...updates,
            // Ensure clientId is preserved and not overwritten
            clientId: t.clientId || clientId || undefined
          } : t
      );
      
        const transactionAfter = updatedTransactions.find(t => t.id === id);
      console.log('📋 Transaction after update:', {
        transactionId: id,
          fileName: group.fileName,
        accountCodeAfter: transactionAfter?.accountCode,
        confidenceAfter: transactionAfter?.confidence,
          clientIdAfter: transactionAfter?.clientId,
        updates: updates,
        success: transactionAfter?.accountCode === updates.accountCode
      });
      
        return {
          ...group,
          transactions: updatedTransactions
        };
      }
      return group;
    }));
  };

  const proceedToExport = () => {
    window.location.href = 'https://beta.ledgrly.ai/export-dashboard';
  };

  const handleNewFile = () => {
    console.log('🔄 Starting new file for client:', { clientId, clientName });
    
    // Clear all data and go back to upload step
    setFileGroups([]);
    setCurrentFileGroupId(null);
    setTransactions([]);
    setProcessingResults(null);
    setError(null);
    setErrorFileName(undefined);
    setCurrentStep('upload');
    setShowGameCenter(false);
    
    // Clear account state
    setCurrentAccountId('');
    setCurrentAccountName('');
    setCurrentFileName('');
    
    // Clear from global context as well
    setDashboardData({
      transactions: [],
      selectedProvince
    });

    // Clear ALL localStorage data for a fresh start
    if (typeof window !== 'undefined') {
      try {
        // Clear main financial data
        localStorage.removeItem('accrued_financial_data');
        localStorage.removeItem('accrued_is_sample');
        localStorage.removeItem('accrued_last_updated');
        
        // Clear transaction table state
        localStorage.removeItem('accrued_selected_transactions');
        localStorage.removeItem('accrued_transaction_filter');
        localStorage.removeItem('accrued_search_term');
        localStorage.removeItem('accrued_view_mode');
        localStorage.removeItem('accrued_expanded_groups');
        localStorage.removeItem('accrued_show_bulk_actions');
        
        // Clear AI engine cache
        localStorage.removeItem('accrued_user_corrections');
        localStorage.removeItem('accrued_learned_patterns');
        
        // Clear game states
        localStorage.removeItem('accrued-tictactoe-state');
        localStorage.removeItem('accrued-pixelracing-state');
        
        // Clear UI preferences
        localStorage.removeItem('accrued_show_game_center');
        localStorage.removeItem('accrued_show_keyword_manager');
        
        // Clear any other app-specific data
        const keysToRemove = [];
        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key && key.startsWith('accrued_')) {
            keysToRemove.push(key);
          }
        }
        keysToRemove.forEach(key => localStorage.removeItem(key));
        
        console.log('✅ All localStorage data cleared for fresh start');
      } catch (error) {
        console.warn('⚠️ Error clearing localStorage:', error);
      }
    }

    // Also clear server-side session data - NON-BLOCKING
    const clearServerData = async () => {
      try {
        await sessionDataService.clearAllSessionData();
        console.log('✅ All server-side session data cleared');
      } catch (error) {
        console.warn('⚠️ Error clearing server-side session data:', error);
      }
    };
    
    // Run server clearing in background without blocking UI
    setTimeout(() => {
      clearServerData();
    }, 100);

    // Clear the saved session state in the database - NON-BLOCKING
    const clearSavedSessionState = async () => {
      try {
        await sessionDataService.clearAllSessionData();
        console.log('✅ Saved session state cleared in database');
      } catch (error) {
        console.warn('⚠️ Error clearing saved session state:', error);
      }
    };
    
    // Run database clearing in background without blocking UI
    setTimeout(() => {
      clearSavedSessionState();
    }, 200);
  };

  const handleShowGameCenter = () => {
    setShowGameCenter(true);
  };

  const handleCloseGameCenter = () => {
    setShowGameCenter(false);
  };

  const handleProcessingStateChange = (processing: boolean, step?: string, progress?: number) => {
    setIsProcessing(processing);
    setProcessingStep(step || '');
    setProcessingProgress(progress || 0);
  };

  // Add keyboard shortcut to clear client state (Ctrl+Shift+C)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.ctrlKey && event.shiftKey && event.key === 'C') {
        event.preventDefault();
        clearClient();
        console.log('🔍 Cleared client state via keyboard shortcut');
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [clearClient]);

  // Initialize client-side state (removed conditional to fix hydration)
  // useEffect(() => {
  //   if (isClient) {
  //     setCurrentStep('upload');
  //   }
  // }, [isClient]);

  const handleDownloadTemplate = () => {
    // Create and download a sample CSV template
    const template = `Date,Description,Amount
2024-01-15,Grocery Store Purchase,-125.50
2024-01-16,Salary Deposit,2500.00
2024-01-17,Gas Station,-45.75
2024-01-18,Online Shopping,-89.99`;
    
    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
            a.download = 'accrued-template.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const handleRetry = () => {
    setError(null);
    setErrorFileName(undefined);
  };

  const handleGIFIExport = () => {
    try {
      // Get all transactions from all file groups
      const allTransactions = fileGroups.reduce((all, group) => [...all, ...group.transactions], [] as Transaction[]);
      
      // Filter out uncategorized transactions and prepare data for GIFI export
      const categorizedTransactions = allTransactions.filter(t => t.accountCode && t.accountCode !== '');
      
      // Group transactions by account code and sum amounts
      const categoryTotals = categorizedTransactions.reduce((acc: any, transaction) => {
        const accountCodeStr = transaction.accountCode;
        if (!accountCodeStr) return acc;
        
        const accountCode = parseInt(accountCodeStr);
        if (!acc[accountCode]) {
          acc[accountCode] = {
            accountCode: accountCode,
            name: transaction.category || `Account ${accountCode}`,
            amount: 0
          };
        }
        acc[accountCode].amount += transaction.amount;
        return acc;
      }, {});

      // Convert to array format expected by exportGIFI
      const categoryData = Object.values(categoryTotals) as Array<{
        accountCode: number;
        name: string;
        amount: number;
      }>;
      
      if (categoryData.length === 0) {
        alert('No categorized transactions found to export. Please categorize your transactions first.');
        return;
      }

      // Export GIFI data
      exportGIFI(categoryData);
      
      // Show success message
      alert(`✅ GIFI export completed successfully!\n📊 Exported ${categoryData.length} categories`);
      
    } catch (error) {
      console.error('❌ Error exporting GIFI data:', error);
      alert('❌ Failed to export GIFI data. Please try again.');
    }
  };

  const handleExportFile = (fileGroupId: string) => {
    const fileGroup = fileGroups.find(g => g.id === fileGroupId);
    if (fileGroup) {
      console.log('Exporting file:', fileGroup.fileName);
      // Set current transactions to this file group's transactions for export
      setTransactions(fileGroup.transactions);
      setProcessingResults({
        validation: fileGroup.validation,
        bankFormat: fileGroup.bankFormat as BankFormat | 'Unknown',
        stats: fileGroup.stats
      });
      setCurrentStep('export');
    }
  };

  const handleStartOverFile = (fileGroupId: string) => {
    // Remove the specific file group
    setFileGroups(prev => {
      const newFileGroups = prev.filter(g => g.id !== fileGroupId);
      
      // If no more file groups, go back to upload
      if (newFileGroups.length === 0) {
        setCurrentStep('upload');
        setTransactions([]);
        setProcessingResults(null);
      }
      
      return newFileGroups;
    });
  };

  const handleBatchAccountAssignment = () => {
    console.log('🎯 Opening batch account assignment for', fileGroups.length, 'files');
    setShowBatchAccountAssignment(true);
  };

  const handleBatchAccountsAssigned = (assignments: { fileGroupId: string; accountId: string; accountName: string }[]) => {
    console.log('🎯 Batch account assignments:', assignments);
    
    // Update all file groups with their assigned accounts
    setFileGroups(prev => prev.map(group => {
      const assignment = assignments.find(a => a.fileGroupId === group.id);
      if (assignment) {
        const scopedTransactions = group.transactions.map(transaction => ({
          ...transaction,
          clientId: clientId || undefined,
          accountId: assignment.accountId,
          accountName: assignment.accountName
        }));

        return {
          ...group,
          accountId: assignment.accountId,
          accountName: assignment.accountName,
          transactions: scopedTransactions,
          isProcessed: true
        };
      }
      return group;
    }));
    
    setShowBatchAccountAssignment(false);
    setCurrentStep('review');
  };

  // Show preloader with login overlay if not authenticated
  if (!loading && !user) {
    return <Preloader />;
  }

  // Block the page if no client is selected
  if (!clientId || !isClientSelected) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-black dark:to-neutral-900">
        <NavigationBar 
          activeSection="reconcile" 
          showNewFileButton={false}
          onNewFile={handleNewFile}
          onShowGameCenter={handleShowGameCenter}
          isProcessing={false}
        />
        <div className="max-w-[2000px] mx-auto px-8 py-8 pt-12">
          <div className="flex items-center justify-center min-h-[60vh]">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.12 }}
              className="text-center bg-white/70 dark:bg-slate-800/70 backdrop-blur-md rounded-2xl p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20"
            >
              {/* Enhanced Warning Icon with Soft Glow */}
              <motion.div 
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                whileHover={{ scale: 1.05 }}
                className="w-20 h-20 bg-yellow-100/50 dark:bg-yellow-900/30 rounded-full flex items-center justify-center mx-auto mb-8 shadow-md relative group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/20 to-amber-500/20 rounded-full blur-md group-hover:blur-lg transition-all duration-300"></div>
                <motion.div
                  animate={{ 
                    scale: [1, 1.1, 1],
                    rotate: [0, 5, -5, 0]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3
                  }}
                  className="relative z-10"
                >
                  <svg className="w-10 h-10 text-amber-600 dark:text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
                </motion.div>
              </motion.div>

              {/* Gradient Title */}
              <motion.h2 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-3xl font-bold bg-gradient-to-r from-neutral-800 to-neutral-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent mb-4 tracking-wide"
              >
                Client Selection Required
              </motion.h2>

              {/* Enhanced Subtitle */}
              <motion.p 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="text-neutral-500 dark:text-neutral-400 mb-8 max-w-md mx-auto leading-relaxed text-base"
              >
                Please select a client from the top-right dropdown to begin reconciliation. 
                All transactions and categorization will be scoped to the selected client.
              </motion.p>

              {/* Code-block Style Tip Box */}
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                whileHover={{ y: -2, boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.1)" }}
                className="bg-zinc-100 dark:bg-zinc-800 border-l-4 border-purple-400 dark:border-purple-500 rounded-lg p-4 max-w-md mx-auto transition-all duration-300 shadow-sm hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <div className="w-5 h-5 bg-purple-100 dark:bg-purple-900/30 rounded flex items-center justify-center mt-0.5">
                    <svg className="w-3 h-3 text-purple-600 dark:text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-sm text-zinc-800 dark:text-zinc-200 font-medium">
                  <strong>Tip:</strong> Use the client dropdown in the navigation bar to select which client you're working with.
                </p>
              </div>
            </div>
              </motion.div>

              {/* Playful Code Comment */}
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.8 }}
                className="mt-6 text-center"
              >
                <code className="text-xs text-gray-400 dark:text-gray-500 font-mono bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded">
                  // Awaiting client selection...
                </code>
              </motion.div>

              {/* Floating Action Hint */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 1 }}
                className="absolute top-4 right-4"
              >
                <motion.div
                  animate={{ 
                    x: [0, 10, 0],
                    opacity: [0.7, 1, 0.7]
                  }}
                  transition={{ 
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 1
                  }}
                  className="flex items-center gap-2 bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm px-3 py-2 rounded-full shadow-lg border border-gray-200/50 dark:border-gray-700/50"
                >
                  <span className="text-xs text-gray-600 dark:text-gray-300">Client dropdown</span>
                  <svg className="w-4 h-4 text-blue-500 animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 17l9.2-9.2M17 17V7H7" />
                  </svg>
                </motion.div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  // Only render title on client to prevent hydration mismatch


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-white dark:from-black dark:to-neutral-900">
      {/* Professional Navigation Bar */}
      <NavigationBar 
        activeSection="reconcile" 
        showNewFileButton={currentStep !== 'upload'}
        onNewFile={handleNewFile}
        onShowGameCenter={handleShowGameCenter}
        isProcessing={isProcessing}
      />



      {/* Enhanced Main Content Area */}
      <div className="max-w-[2000px] mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 pt-8 sm:pt-10 lg:pt-12">
        <div className="space-y-4 sm:space-y-6 lg:space-y-8">
          {/* Enhanced Progress Indicator */}
          {/* Removed title and subtitle as per request */}
          <div className="text-center">
            
          </div>
          
          {/* Centered Progress Bar Container */}
          <div className="flex justify-center items-center w-full">
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 shadow-xl shadow-slate-500/10 dark:shadow-black/20 border border-slate-200/50 dark:border-gray-700/50">
              <div className="flex items-center space-x-4 sm:space-x-8 lg:space-x-12">
                {[
                  { id: 'upload', label: 'Upload', icon: CommonIcons.stepUpload, desc: 'CSV file upload' },
                  { id: 'review', label: 'Review & Code', icon: CommonIcons.stepReview, desc: 'Categorize & verify' },
                  { id: 'export', label: 'Export', icon: CommonIcons.stepExport, desc: 'Download results' }
                ].map((step, index) => (
                  <div key={step.id} className="flex items-center">
                    <div className={`flex items-center space-x-4 ${
                      currentStep === step.id ? 'text-purple-700 dark:text-purple-300' : 
                      index < ['upload', 'review', 'export'].indexOf(currentStep) ? 'text-slate-600 dark:text-gray-400' : 
                      'text-slate-400 dark:text-gray-500'
                    }`}>
                      <div className={`relative w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 rounded-2xl sm:rounded-3xl flex items-center justify-center text-lg sm:text-xl font-medium transition-all duration-500 ${
                        currentStep === step.id ? 'bg-gradient-to-br from-purple-600 to-purple-700 text-white shadow-2xl shadow-purple-500/30 scale-110' : 
                        index < ['upload', 'review', 'export'].indexOf(currentStep) ? 'bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 border-2 border-purple-200 dark:border-purple-600/30 shadow-lg' : 
                        'bg-slate-50 dark:bg-gray-700 text-slate-400 dark:text-gray-500 border-2 border-slate-200 dark:border-gray-600 shadow-md'
                      }`}>
                        <step.icon.icon className={step.icon.className} />
                        {currentStep === step.id && (
                          <div className="absolute -inset-2 bg-gradient-to-br from-purple-600 to-purple-700 rounded-3xl blur-lg opacity-20 animate-pulse"></div>
                        )}
                      </div>
                      <div className="hidden sm:block text-center">
                        <div className="font-bold text-sm sm:text-base">{step.label}</div>
                        <div className="text-xs sm:text-sm text-slate-500 mt-1">{step.desc}</div>
                      </div>
                    </div>
                    {index < 2 && (
                      <div className={`w-12 sm:w-16 lg:w-24 h-1 mx-2 sm:mx-4 lg:mx-8 rounded-full transition-all duration-500 ${
                        index < ['upload', 'review', 'export'].indexOf(currentStep) ? 'bg-gradient-to-r from-purple-500 to-purple-600 shadow-lg shadow-purple-500/30' : 'bg-slate-200'
                      }`} />
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <FileFormatError
              error={error}
              fileName={errorFileName}
              onRetry={handleRetry}
              onDownloadTemplate={handleDownloadTemplate}
            />
          )}

          {/* Loading state for session restoration */}
          {/* Removed loading state for session restoration as it's handled by financialData?.dashboard */}

          {/* Loading state for review step when data isn't ready */}
          {currentStep === 'review' && fileGroups.length === 0 && (
            <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-6 sm:p-8 lg:p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
              <div className="flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-3 sm:mb-4"></div>
                  <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white">Loading review data...</p>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1 sm:mt-2">Preparing transactions and processing results</p>
                </div>
              </div>
            </div>
          )}

          {/* File Upload Progress Display */}
          {isProcessing && processingStep && (
            <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-6 sm:p-8 lg:p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
              <div className="flex items-center justify-center">
                <div className="text-center w-full max-w-md">
                  <div className="animate-spin w-8 h-8 sm:w-10 sm:h-10 lg:w-12 lg:h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-3 sm:mb-4"></div>
                  <p className="text-base sm:text-lg font-medium text-slate-900 dark:text-white mb-2">{processingStep}</p>
                  {processingProgress > 0 && (
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mb-2">
                      <div 
                        className="bg-gradient-to-r from-purple-500 to-purple-600 h-2 rounded-full transition-all duration-300 ease-out"
                        style={{ width: `${processingProgress}%` }}
                      />
                    </div>
                  )}
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
                    {processingProgress > 0 ? `${Math.round(processingProgress)}% complete` : 'Processing files...'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Upload Step */}
          {currentStep === 'upload' && !error && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: "easeOut" }}
              className="space-y-6"
            >


              <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-6 sm:p-8 lg:p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
                {/* Enhanced Client Label */}
                <div className="text-center mb-6">
                  <div className="inline-flex items-center gap-2 px-4 py-2 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200/60 dark:border-slate-700/60">
                    <Building2 className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Working on: <span className="font-semibold text-slate-800 dark:text-slate-200">{clientName}</span>
                    </span>
                  </div>
                  {clientName && clientName !== 'Select Client' && (
                    <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                      {getMockClientById(clientId || '')?.industry || 'Professional Services'} • {getMockClientById(clientId || '')?.primaryContact?.name || 'Primary Contact'}
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-center mb-6 sm:mb-8 lg:mb-10">
                  <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-slate-900 dark:text-white" style={{ fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, sans-serif' }}>
                    Upload Bank Statement
                  </h2>
                </div>

                {/* Show file queue and assign accounts button */}
                <AnimatePresence>
                {fileGroups.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0, y: -20 }}
                      animate={{ opacity: 1, height: "auto", y: 0 }}
                      exit={{ opacity: 0, height: 0, y: -20 }}
                      transition={{ duration: 0.6, ease: "easeOut" }}
                      className="space-y-6 mb-8"
                    >
                      <motion.div
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        transition={{ duration: 0.5, delay: 0.1, ease: "easeOut" }}
                        className="bg-gradient-to-r from-blue-50/80 to-purple-50/80 dark:from-blue-900/20 dark:to-purple-900/20 border border-blue-200/60 dark:border-blue-800/60 rounded-3xl p-8 backdrop-blur-sm shadow-xl"
                      >
                      <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4">
                            <motion.div
                              initial={{ scale: 0, rotate: -180 }}
                              animate={{ scale: 1, rotate: 0 }}
                              transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
                              className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg"
                            >
                              <span className="text-white text-xl">📁</span>
                            </motion.div>
                            <motion.div
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.5, delay: 0.3, ease: "easeOut" }}
                            >
                              <h3 className="text-lg font-bold text-blue-900 dark:text-blue-200">
                                Files Ready for Assignment
                            </h3>
                              <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                              {fileGroups.length} file{fileGroups.length !== 1 ? 's' : ''} uploaded • {fileGroups.reduce((total, group) => total + group.transactions.length, 0)} total transactions
                            </p>
                            </motion.div>
                          </div>
                          <motion.button
                            initial={{ opacity: 0, scale: 0.8 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.4, ease: "easeOut" }}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                          onClick={handleBatchAccountAssignment}
                            className="px-8 py-4 text-white rounded-2xl transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
                            style={{ 
                              background: 'linear-gradient(to right, #c084fc, #a855f7)', 
                              backgroundImage: 'linear-gradient(to right, #c084fc, #a855f7)' 
                            }}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.background = 'linear-gradient(to right, #a855f7, #9333ea)';
                              e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #a855f7, #9333ea)';
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.background = 'linear-gradient(to right, #c084fc, #a855f7)';
                              e.currentTarget.style.backgroundImage = 'linear-gradient(to right, #c084fc, #a855f7)';
                            }}
                        >
                            Assign Accounts
                          </motion.button>
                      </div>
                      </motion.div>

                    {/* File Queue Display */}
                      <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
                        className="bg-white/95 dark:bg-black/95 backdrop-blur-xl rounded-3xl border border-gray-200/60 dark:border-gray-700/60 shadow-xl"
                      >
                        <div className="p-6 border-b border-gray-200/60 dark:border-gray-700/60">
                          <h4 className="text-xl font-bold text-gray-900 dark:text-white">
                          Uploaded Files ({fileGroups.length})
                        </h4>
                      </div>
                        <div className="p-6 space-y-4">
                        {fileGroups.map((group, index) => (
                            <motion.div
                              key={group.id}
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ duration: 0.5, delay: 0.3 + (index * 0.1), ease: "easeOut" }}
                              className="flex items-center justify-between p-4 bg-gray-50/50 dark:bg-gray-800/50 rounded-2xl border border-gray-200/60 dark:border-gray-700/60 hover:shadow-lg transition-all duration-300"
                            >
                              <div className="flex items-center space-x-4">
                                <motion.div
                                  initial={{ scale: 0 }}
                                  animate={{ scale: 1 }}
                                  transition={{ duration: 0.4, delay: 0.4 + (index * 0.1), ease: "easeOut" }}
                                  className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg"
                                >
                                <span className="text-white font-bold text-sm">{index + 1}</span>
                                </motion.div>
                          <div>
                                  <h5 className="font-semibold text-gray-900 dark:text-white text-lg">
                                  {group.fileName}
                                </h5>
                                  <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400 mt-1">
                                  <span>{group.transactions.length} transactions</span>
                                  <span>{group.fileSize > 0 ? (group.fileSize / 1024).toFixed(1) : '0.0'} KB</span>

                                </div>
                              </div>
                            </div>
                              <div className="flex items-center space-x-3">
                              {group.isProcessed ? (
                                  <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.3, delay: 0.5 + (index * 0.1), ease: "easeOut" }}
                                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                  >
                                    Assigned
                                  </motion.span>
                                ) : (
                                  <motion.span
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ duration: 0.3, delay: 0.5 + (index * 0.1), ease: "easeOut" }}
                                    className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 animate-pulse"
                                  >
                                    Pending
                                  </motion.span>
                              )}
                            </div>
                            </motion.div>
                        ))}
                      </div>
                      </motion.div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <RealFileUpload
                  onFileProcessed={(data) => {
                    console.log(`✅ File processed: ${data.fileName}`, data);
                    
                    // Check if this is one of the 4 specific CSV files
                    const specificFiles = [
                      'chase_checking.csv',
                      'wells_fargo_savings.csv', 
                      'bofa_business.csv',
                      'amex_credit_card.csv'
                    ];
                    
                    const isSpecificFile = specificFiles.some(fileName => 
                      data.fileName?.toLowerCase().includes(fileName.toLowerCase())
                    );
                    
                    if (isSpecificFile) {
                      console.log('🎯 Processing specific CSV file, adding delay...');
                      // Add 2-3 second delay for specific files
                      setTimeout(() => {
                        console.log('⏰ Delay complete, processing file...');
                        // Create a new file group for specific files (go through matching first)
                        const newFileGroup: FileGroup = {
                          id: `file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                          fileName: data.fileName || 'Uploaded File',
                          fileSize: data.fileSize || 0,
                          detectedBank: data.detectedBank,
                          accountId: '',
                          accountName: '',
                          transactions: data.transactions,
                          validation: data.validation,
                          bankFormat: data.bankFormat,
                          duplicateResult: data.duplicateResult,
                          transferDuplicateResult: data.transferDuplicateResult,
                          stats: data.stats,
                          isProcessed: false
                        };

                        // Add the new file group to the list
                        setFileGroups(prev => {
                          const newFileGroups = [...prev, newFileGroup];
                          console.log('📁 Specific file added to queue. Total files:', newFileGroups.length);
                          return newFileGroups;
                        });

                        // Store the file group ID for the account assignment dialog
                        setCurrentFileGroupId(newFileGroup.id);

                      }, 2500 + Math.random() * 1000); // 2.5-3.5 seconds
                    } else {
                      // Process immediately for other files
                      handleFileProcessed(data); // This will now be the original logic for non-specific files
                    }
                  }}
                  onError={(error, fileName) => {
                    console.error(`❌ File processing error: ${fileName}`, error);
                    handleError(error, fileName);
                  }}
                  disabled={isProcessing}
                />
              </div>
            </motion.div>
          )}

          {/* Step 2: Processing Results */}
          {currentStep === 'review' && fileGroups.length > 0 && (
            <>
              <div className="bg-white/95 dark:bg-black/95 backdrop-blur-sm rounded-2xl p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
                {/* Minimal Client Label for Review */}
                <div className="text-sm text-slate-600 dark:text-slate-300 opacity-70 mb-6 text-center">
                  Reviewing: <span className="font-semibold text-slate-800 dark:text-slate-200">{clientName}</span> ({fileGroups.length} file{fileGroups.length !== 1 ? 's' : ''}, {fileGroups.reduce((total, group) => total + group.transactions.length, 0)} total transactions)
                </div>

                {/* Show processing results with aggregated stats from all files */}
                {fileGroups.length > 0 && (
                  <ProcessingResults 
                    validation={fileGroups[0].validation}
                    bankFormat={fileGroups[0].bankFormat}
                    stats={calculateAggregatedStats(fileGroups)}
                    transactions={fileGroups.reduce((all, group) => [...all, ...group.transactions], [] as Transaction[])}
                  />
                )}
              </div>



              {/* Transaction Review */}
              <div className="bg-white dark:bg-black rounded-2xl p-12 border border-slate-200/60 dark:border-gray-700/60 shadow-xl shadow-slate-500/10 dark:shadow-black/20">
                <div className="flex items-center justify-center mb-10">
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white" style={{ fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, sans-serif' }}>
                    Review & Code Transactions
                  </h2>
                </div>
                <div className="flex items-center justify-center mb-8">
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={handleNewFile}
                      className="px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 font-medium border border-red-200 dark:border-red-700"
                    >
                      Start Over
                    </button>
                    <motion.button
                      onClick={proceedToExport}
                      whileHover={{ 
                        scale: 1.02,
                        boxShadow: '0 8px 25px rgba(122, 90, 248, 0.15)',
                        backgroundColor: '#E8D5FF'
                      }}
                      whileTap={{ scale: 0.98 }}
                      className="px-6 py-3.5 rounded-full font-medium transition-all duration-200 flex items-center space-x-2 border-0"
                      style={{
                        backgroundColor: '#F5F0FF',
                        color: '#7A5AF8',
                        fontFamily: '-apple-system, "SF Pro Text", BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                        fontWeight: '500'
                      }}
                    >
                      <span>Ready to export?</span>
                      <ArrowRight className="w-4 h-4" />
                    </motion.button>
                  </div>
                </div>
                {/* Province Selector */}
                <div className="mb-8 flex items-center justify-center space-x-4">
                  <label className="text-sm font-semibold text-gray-700 dark:text-gray-300">Province:</label>
                  <ProvinceSelector
                    value={selectedProvince}
                    onChange={handleProvinceChange}
                    placeholder="Select province..."
                    className="w-64"
                  />
                </div>
                <div className="flex justify-center">
                  <div className="w-full max-w-none">
                    {/* Multi-File Display */}
                    <MultiFileDisplay
                      fileGroups={fileGroups}
                      onAccountChange={handleFileGroupAccountChange}
                      onTransactionUpdate={handleTransactionUpdate}
                      aiEngine={aiEngineRef.current}
                      selectedProvince={selectedProvince}
                      onExportFile={handleExportFile}
                      onStartOver={handleStartOverFile}
                    />
                  </div>
                </div>
              </div>
            </>
          )}



          {/* Export Step */}
          {currentStep === 'export' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-600 rounded-xl flex items-center justify-center shadow-lg">
                    <span className="text-white font-bold text-lg">4</span>
                  </div>
                  <h2 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white" style={{ fontFamily: 'Poppins, -apple-system, BlinkMacSystemFont, sans-serif' }}>
                    Export for Accounting
                  </h2>
                </div>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={handleGIFIExport}
                    className="px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white rounded-xl hover:from-green-600 hover:to-emerald-600 transition-all duration-200 font-medium shadow-lg shadow-green-500/25"
                  >
                    📊 Export GIFI CSV
                  </button>
                  <button
                    onClick={() => setShowEmailDialog(true)}
                    className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-500 text-white rounded-xl hover:from-blue-600 hover:to-purple-600 transition-all duration-200 font-medium shadow-lg shadow-blue-500/25"
                  >
                    📧 Email GIFI Report
                  </button>
                  <button
                    onClick={handleNewFile}
                    className="px-6 py-3 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 rounded-xl hover:bg-red-100 dark:hover:bg-red-900/30 transition-all duration-200 font-medium border border-red-200 dark:border-red-700"
                  >
                    Start Over
                  </button>
                  <button
                    onClick={() => setCurrentStep('review')}
                    className="px-8 py-3 bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded-xl hover:bg-slate-200 dark:hover:bg-slate-600 transition-all duration-200 font-medium"
                  >
                    ← Back to Review
                  </button>
                </div>
              </div>
              {/* Show export manager for the current file being exported, or all files combined */}
              {fileGroups.length > 0 && (
              <ExportManager 
                  transactions={fileGroups.reduce((all, group) => [...all, ...group.transactions], [] as Transaction[])} 
                province={selectedProvince} 
                  onTransactionsUpdate={(updatedTransactions) => {
                    // This is a bit complex - we need to update the specific transactions in file groups
                    // For now, we'll just log that this happened
                    console.log('Export manager updated transactions:', updatedTransactions.length);
                  }}
              />
              )}
            </div>
          )}
        </div>


      </div>

      {/* Custom Keyword Manager Modal */}
      {showKeywordManager && (
        <CustomKeywordManager
          onClose={() => setShowKeywordManager(false)}
          onKeywordsUpdated={() => {
            // Optionally refresh transactions or show a notification
            console.log('Custom keywords updated');
          }}
        />
      )}

      {/* Email GIFI Dialog */}
      {showEmailDialog && (
        <EmailGIFIDialog
          isOpen={showEmailDialog}
          onClose={() => setShowEmailDialog(false)}
          categories={Object.values(fileGroups
            .reduce((all, group) => [...all, ...group.transactions], [] as Transaction[])
            .filter(t => t.accountCode && t.accountCode !== '')
            .reduce((acc: any, transaction) => {
              const accountCode = parseInt(transaction.accountCode!);
              if (!acc[accountCode]) {
                acc[accountCode] = {
                  accountCode: accountCode,
                  name: `Account ${accountCode}`,
                  amount: 0
                };
              }
              acc[accountCode].amount += transaction.amount;
              return acc;
            }, {}))}
          companyName="Your Company"
        />
      )}

      {/* Batch Account Assignment Dialog */}
      <BatchAccountAssignmentDialog
        isOpen={showBatchAccountAssignment}
        onClose={() => setShowBatchAccountAssignment(false)}
        fileGroups={fileGroups}
        onAccountsAssigned={handleBatchAccountsAssigned}
        clientId={clientId || undefined}
      />

      {/* File Account Assignment Dialog */}
      {currentFileGroupId && (
        <FileAccountAssignmentDialog
          isOpen={showAccountAssignment}
          onClose={() => {
            setShowAccountAssignment(false);
            setCurrentFileGroupId(null);
            setCurrentStep('upload');
          }}
          fileName={fileGroups.find(g => g.id === currentFileGroupId)?.fileName || 'Uploaded File'}
          fileSize={fileGroups.find(g => g.id === currentFileGroupId)?.fileSize || 0}
          transactionCount={fileGroups.find(g => g.id === currentFileGroupId)?.transactions.length || 0}
          onAccountAssigned={handleAccountAssigned}
          detectedBank={fileGroups.find(g => g.id === currentFileGroupId)?.detectedBank}
          fileNumber={fileGroups.findIndex(g => g.id === currentFileGroupId) + 1}
          totalFiles={fileGroups.length}
        />
      )}

      {/* Game Center - Available via Navigation */}
      <MiniGamePanel
        isProcessing={false}
        forceShow={showGameCenter}
        onClose={handleCloseGameCenter}
      />
    </div>
  );
} 
