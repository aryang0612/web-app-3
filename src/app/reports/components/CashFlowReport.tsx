'use client';

import DateRangeDropdown from '../../../components/DateRangeDropdown';
import { useState } from 'react';
import { 
  DollarSign,
  Download,
  BarChart3,
  TrendingUp,
  TrendingDown,
  Building2,
  Banknote,
  CreditCard
} from 'lucide-react';

interface CashFlowData {
  operating: {
    total: number;
    categories: Array<{ name: string; amount: number; accountCode: string }>;
  };
  investing: {
    total: number;
    categories: Array<{ name: string; amount: number; accountCode: string }>;
  };
  financing: {
    total: number;
    categories: Array<{ name: string; amount: number; accountCode: string }>;
  };
  netCashFlow: number;
  beginningCash: number;
  endingCash: number;
}

interface CashFlowReportProps {
  selectedPeriod: string;
  onPeriodChange: (period: string) => void;
  onGeneratePDF: () => void;
  formatCurrency: (amount: number) => string;
  getPeriodLabel: () => string;
  isLoading?: boolean;
  isGenerating?: boolean;
}

// Generate comprehensive sample cash flow data - Tons of detailed line items
const generateCashFlowData = (): CashFlowData => {
  return {
    operating: {
      total: 44210,
      categories: [
        // Cash Receipts from Customers (realistic annual totals)
        { name: 'E-Transfer Receipts - Client ABC Corp', amount: 30000, accountCode: '220' },
        { name: 'E-Transfer Receipts - Jane Doe Consulting', amount: 21600, accountCode: '220' },
        { name: 'Tech Consulting Services Revenue', amount: 38400, accountCode: '230' },
        { name: 'Software Subscription Revenue', amount: 14400, accountCode: '200' },
        { name: 'Website Development Projects', amount: 33600, accountCode: '220' },
        { name: 'Interest Income - Business Savings', amount: 250, accountCode: '270' },
        
        // Cash Payments for Operating Expenses (realistic amounts)
        { name: 'Employee Salaries & Wages', amount: -42000, accountCode: '477' },
        { name: 'Employee Benefits & Healthcare', amount: -5400, accountCode: '478' },
        { name: 'Payroll Taxes (CPP, EI, etc.)', amount: -3200, accountCode: '825' },
        { name: 'Office Rent - Main Location', amount: -21600, accountCode: '468' },
        { name: 'Cloud Infrastructure & Software', amount: -3420, accountCode: '485' },
        { name: 'Marketing & Advertising', amount: -2400, accountCode: '400' },
        { name: 'Professional Services - Legal', amount: -1800, accountCode: '441' },
        { name: 'Professional Services - Accounting', amount: -1440, accountCode: '453' },
        { name: 'Insurance Premiums - Business', amount: -3420, accountCode: '433' },
        { name: 'Utilities - Electricity & Gas', amount: -1200, accountCode: '442' },
        { name: 'Telephone & Internet Services', amount: -1440, accountCode: '489' },
        { name: 'Amazon Office Supplies & Equipment', amount: -1880, accountCode: '455' },
        { name: 'Uber Business Travel', amount: -2810, accountCode: '493' },
        { name: 'Starbucks & Client Meals', amount: -1050, accountCode: '420' },
        { name: 'Training & Professional Development', amount: -960, accountCode: '487' },
        { name: 'Bank Fees & Service Charges', amount: -420, accountCode: '404' },
        { name: 'Vehicle Expenses - Company Fleet', amount: -18000, accountCode: '449' },
        { name: 'Repairs & Maintenance - Equipment', amount: -12000, accountCode: '473' },
        { name: 'Business Licenses & Permits', amount: -4500, accountCode: '482' },
        { name: 'Income Tax Payments - Quarterly', amount: -35000, accountCode: '505' },
        { name: 'HST/GST Payments to CRA', amount: -25000, accountCode: '820' },
        { name: 'Property Tax - Business Premises', amount: -8000, accountCode: '507' }
      ]
    },
    investing: {
      total: -7800,
      categories: [
        // Capital Expenditures (realistic amounts)
        { name: 'Computer Equipment - MacBook Pro', amount: -3200, accountCode: '720' },
        { name: 'Office Furniture & Fixtures', amount: -2800, accountCode: '710' },
        { name: 'Software Development Tools', amount: -1800, accountCode: '720' },
        { name: 'Manufacturing Equipment Purchase', amount: -35000, accountCode: '710' },
        { name: 'Vehicle Purchase - Delivery Van', amount: -42000, accountCode: '714' },
        { name: 'Security System Installation', amount: -12000, accountCode: '710' },
        { name: 'Software Development Tools', amount: -15000, accountCode: '720' },
        { name: 'Patent & Intellectual Property', amount: -8500, accountCode: '453' },
        
        // Asset Disposals & Sales
        { name: 'Sale of Old Equipment', amount: 15000, accountCode: '710' },
        { name: 'Sale of Company Vehicle', amount: 18000, accountCode: '714' },
        { name: 'Disposal of Obsolete Computers', amount: 8500, accountCode: '720' },
        
        // Investments & Acquisitions
        { name: 'Investment in Subsidiary Company', amount: -85000, accountCode: '640' },
        { name: 'Purchase of Business Software IP', amount: -25000, accountCode: '453' },
        { name: 'R&D Equipment for New Products', amount: -28000, accountCode: '470' }
      ]
    },
    financing: {
      total: -8400,
      categories: [
        // Debt Service & Loan Activities (realistic small business)
        { name: 'Business Loan Principal Payments', amount: -3600, accountCode: '900' },
        { name: 'Line of Credit Repayment', amount: -1800, accountCode: '802' },
        { name: 'Equipment Financing Payments', amount: -1200, accountCode: '900' },
        { name: 'Interest Payments - Business Loan', amount: -960, accountCode: '437' },
        { name: 'Interest Payments - Credit Line', amount: -480, accountCode: '437' },
        { name: 'Bank Loan Fees & Charges', amount: -240, accountCode: '404' },
        
        // Owner Activities (small business)
        { name: 'Owner Distributions/Withdrawals', amount: -120, accountCode: '880' }
      ]
    },
    netCashFlow: 28010,
    beginningCash: 12540,
    endingCash: 40550
  };
};

export default function CashFlowReport({
  selectedPeriod,
  onPeriodChange,
  onGeneratePDF,
  formatCurrency,
  getPeriodLabel,
  isLoading = false,
  isGenerating = false
}: CashFlowReportProps) {
  const [expandedSection, setExpandedSection] = useState<string | null>(null);
  const cashFlowData = generateCashFlowData();
  return (
    <div className="animate-in fade-in-50 duration-300">
      {/* Header with controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/20 rounded-xl flex items-center justify-center shadow-sm">
            <BarChart3 className="w-6 h-6 text-purple-600 dark:text-purple-400" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white leading-snug">
              Cash Flow Statement
            </h2>
            <p className="text-slate-600 dark:text-gray-400 text-[15px] mt-1">
              {getPeriodLabel()} • Track cash movements and liquidity
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <DateRangeDropdown 
            selectedPeriod={selectedPeriod}
            onPeriodChange={onPeriodChange}
          />
          <button
            onClick={onGeneratePDF}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-3 bg-purple-600 text-white rounded-xl hover:bg-purple-700 hover:shadow-md hover:shadow-purple-500/25 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 hover:scale-[1.02] shadow-lg"
          >
            <Download className="h-5 w-5" />
            <span className="text-sm font-medium">Export PDF</span>
          </button>
        </div>
      </div>

      {/* Main Content - Cash Flow Statement */}
      <div className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8">
        <div className="space-y-8">
          {/* Net Change Summary - MOVED TO TOP */}
          <div className="bg-gradient-to-r from-slate-100 to-gray-200 dark:from-gray-700/50 dark:to-gray-600/50 rounded-xl p-6 border border-slate-300 dark:border-gray-600 shadow-lg">
            <h4 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-4 text-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
              Net Change in Cash Position
            </h4>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700 dark:text-slate-300">Cash from Operating Activities:</span>
                <span className="font-semibold text-green-600 dark:text-green-400">{formatCurrency(cashFlowData.operating.total)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700 dark:text-slate-300">Cash from Investing Activities:</span>
                <span className="font-semibold text-blue-600 dark:text-blue-400">{formatCurrency(cashFlowData.investing.total)}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700 dark:text-slate-300">Cash from Financing Activities:</span>
                <span className="font-semibold text-purple-600 dark:text-purple-400">{formatCurrency(cashFlowData.financing.total)}</span>
              </div>
              <div className="border-t-2 border-slate-400 dark:border-slate-500 pt-3 mt-3">
                <div className="flex justify-between items-center">
                  <span className="text-lg font-bold text-slate-800 dark:text-slate-200">Net Increase (Decrease) in Cash:</span>
                  <span className={`text-xl font-bold ${
                    cashFlowData.netCashFlow >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                  }`}>
                    {formatCurrency(cashFlowData.netCashFlow)}
                  </span>
                </div>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-slate-700 dark:text-slate-300">Cash at Beginning of Period:</span>
                <span className="font-semibold text-slate-600 dark:text-slate-400">{formatCurrency(cashFlowData.beginningCash)}</span>
              </div>
              <div className="border-t-2 border-slate-400 dark:border-slate-500 pt-3">
                <div className="flex justify-between items-center">
                  <span className="text-xl font-bold text-slate-800 dark:text-slate-200">Cash at End of Period:</span>
                  <span className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{formatCurrency(cashFlowData.endingCash)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Cash Flow Summary Cards */}
          <div className="grid md:grid-cols-3 gap-6">
            {/* Operating Activities */}
            <div className="group">
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-800/20 rounded-2xl p-6 border border-green-200 dark:border-green-800 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                   onClick={() => setExpandedSection(expandedSection === 'operating' ? null : 'operating')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-green-100 dark:bg-green-800 rounded-xl flex items-center justify-center shadow-sm">
                      <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-green-800 dark:text-green-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        Operating
                      </h3>
                      <p className="text-sm text-green-600 dark:text-green-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                        Day-to-day operations
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-green-800 dark:text-green-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                      {formatCurrency(cashFlowData.operating.total)}
                    </span>
                  </div>
                </div>
                
                {expandedSection === 'operating' && (
                  <div className="mt-4 pt-4 border-t border-green-200 dark:border-green-700">
                    <div className="space-y-3">
                      {cashFlowData.operating.categories.map((category, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                            <span className="text-sm text-green-700 dark:text-green-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {category.name}
                            </span>
                          </div>
                          <span className={`text-sm font-medium ${category.amount >= 0 ? 'text-green-600' : 'text-red-600'} dark:${category.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatCurrency(category.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Investing Activities */}
            <div className="group">
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-800/20 rounded-2xl p-6 border border-blue-200 dark:border-blue-800 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                   onClick={() => setExpandedSection(expandedSection === 'investing' ? null : 'investing')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800 rounded-xl flex items-center justify-center shadow-sm">
                      <Building2 className="w-6 h-6 text-blue-600 dark:text-blue-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-blue-800 dark:text-blue-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        Investing
                      </h3>
                      <p className="text-sm text-blue-600 dark:text-blue-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                        Assets & investments
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-blue-800 dark:text-blue-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                      {formatCurrency(cashFlowData.investing.total)}
                    </span>
                  </div>
                </div>
                
                {expandedSection === 'investing' && (
                  <div className="mt-4 pt-4 border-t border-blue-200 dark:border-blue-700">
                    <div className="space-y-3">
                      {cashFlowData.investing.categories.map((category, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                            <span className="text-sm text-blue-700 dark:text-blue-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {category.name}
                            </span>
                          </div>
                          <span className={`text-sm font-medium ${category.amount >= 0 ? 'text-green-600' : 'text-red-600'} dark:${category.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatCurrency(category.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Financing Activities */}
            <div className="group">
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-800/20 rounded-2xl p-6 border border-purple-200 dark:border-purple-800 shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer"
                   onClick={() => setExpandedSection(expandedSection === 'financing' ? null : 'financing')}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800 rounded-xl flex items-center justify-center shadow-sm">
                      <CreditCard className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-purple-800 dark:text-purple-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                        Financing
                      </h3>
                      <p className="text-sm text-purple-600 dark:text-purple-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                        Loans & equity
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xl font-bold text-purple-800 dark:text-purple-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                      {formatCurrency(cashFlowData.financing.total)}
                    </span>
                  </div>
                </div>
                
                {expandedSection === 'financing' && (
                  <div className="mt-4 pt-4 border-t border-purple-200 dark:border-purple-700">
                    <div className="space-y-3">
                      {cashFlowData.financing.categories.map((category, index) => (
                        <div key={index} className="flex justify-between items-center">
                          <div className="flex items-center space-x-2">
                            <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
                            <span className="text-sm text-purple-700 dark:text-purple-300" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {category.name}
                            </span>
                          </div>
                          <span className={`text-sm font-medium ${category.amount >= 0 ? 'text-green-600' : 'text-red-600'} dark:${category.amount >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {formatCurrency(category.amount)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
          
          {/* Net Cash Flow Summary */}
          <div className="bg-gradient-to-r from-slate-50 to-gray-100 dark:from-gray-800/50 dark:to-gray-700/50 rounded-2xl p-8 border border-slate-200 dark:border-gray-700 shadow-lg">
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/20 dark:to-blue-800/20 rounded-2xl mx-auto mb-4 shadow-lg">
                  <Banknote className="w-8 h-8 text-blue-600 dark:text-blue-400" />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-gray-400 mb-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                  Beginning Cash
                </p>
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  {formatCurrency(cashFlowData.beginningCash)}
                </span>
              </div>

              <div className="text-center">
                <div className={`flex items-center justify-center w-16 h-16 rounded-2xl mx-auto mb-4 shadow-lg ${
                  cashFlowData.netCashFlow >= 0 
                    ? 'bg-gradient-to-br from-green-100 to-emerald-200 dark:from-green-900/20 dark:to-emerald-800/20' 
                    : 'bg-gradient-to-br from-red-100 to-orange-200 dark:from-red-900/20 dark:to-orange-800/20'
                }`}>
                  {cashFlowData.netCashFlow >= 0 ? (
                    <TrendingUp className="w-8 h-8 text-green-600 dark:text-green-400" />
                  ) : (
                    <TrendingDown className="w-8 h-8 text-red-600 dark:text-red-400" />
                  )}
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-gray-400 mb-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                  Net Cash Flow
                </p>
                <span className={`text-2xl font-bold ${
                  cashFlowData.netCashFlow >= 0 
                    ? 'text-green-600 dark:text-green-400' 
                    : 'text-red-600 dark:text-red-400'
                }`} style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  {cashFlowData.netCashFlow >= 0 ? '+' : ''}{formatCurrency(cashFlowData.netCashFlow)}
                </span>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-100 to-purple-200 dark:from-indigo-900/20 dark:to-purple-800/20 rounded-2xl mx-auto mb-4 shadow-lg">
                  <DollarSign className="w-8 h-8 text-indigo-600 dark:text-indigo-400" />
                </div>
                <p className="text-sm font-medium text-slate-600 dark:text-gray-400 mb-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                  Ending Cash
                </p>
                <span className="text-2xl font-bold text-slate-800 dark:text-slate-200" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  {formatCurrency(cashFlowData.endingCash)}
                </span>
              </div>
            </div>
          </div>

          {/* Detailed Cash Flow Statement - Professional Format */}
          <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-md rounded-2xl shadow-lg border border-slate-200/60 dark:border-gray-700/60 p-8 mt-8">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                Detailed Cash Flow Statement
              </h3>
              <p className="text-slate-600 dark:text-gray-400" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                Complete breakdown of all cash activities for the period
              </p>
            </div>
            
            <div className="space-y-8">
              {/* Operating Activities - Detailed */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/10 dark:to-emerald-800/10 rounded-xl p-6 border border-green-200 dark:border-green-800">
                <h4 className="text-xl font-bold text-green-800 dark:text-green-200 mb-6 flex items-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  <TrendingUp className="w-6 h-6 mr-3" />
                  Operating Activities
                </h4>
                
                <div className="space-y-4">
                  {/* Cash Receipts */}
                  <div>
                    <h5 className="text-lg font-semibold text-green-700 dark:text-green-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Cash Receipts from Customers:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.operating.categories.filter(item => item.amount > 0).map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 px-3 bg-green-50/50 dark:bg-green-900/20 rounded-lg">
                            <span className="text-sm text-green-700 dark:text-green-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className="text-sm font-semibold text-green-600 dark:text-green-400 ml-4">
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-3 border-t border-green-200 dark:border-green-700 flex justify-between">
                        <span className="font-semibold text-green-800 dark:text-green-200">Total Cash Receipts:</span>
                        <span className="font-bold text-green-600 dark:text-green-400">
                          {formatCurrency(cashFlowData.operating.categories.filter(item => item.amount > 0).reduce((sum, item) => sum + item.amount, 0))}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Cash Payments */}
                  <div>
                    <h5 className="text-lg font-semibold text-green-700 dark:text-green-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Cash Payments for Operating Expenses:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.operating.categories.filter(item => item.amount < 0).map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 px-3 bg-red-50/50 dark:bg-red-900/20 rounded-lg">
                            <span className="text-sm text-slate-700 dark:text-slate-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className="text-sm font-semibold text-red-600 dark:text-red-400 ml-4">
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 pt-3 border-t border-red-200 dark:border-red-700 flex justify-between">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">Total Cash Payments:</span>
                        <span className="font-bold text-red-600 dark:text-red-400">
                          {formatCurrency(cashFlowData.operating.categories.filter(item => item.amount < 0).reduce((sum, item) => sum + item.amount, 0))}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Operating Total */}
                  <div className="bg-green-100 dark:bg-green-900/30 rounded-lg p-4 border-l-4 border-green-500">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-green-800 dark:text-green-200">Net Cash Provided by Operating Activities:</span>
                      <span className="text-xl font-bold text-green-600 dark:text-green-400">
                        {formatCurrency(cashFlowData.operating.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Investing Activities - Detailed */}
              <div className="bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-900/10 dark:to-cyan-800/10 rounded-xl p-6 border border-blue-200 dark:border-blue-800">
                <h4 className="text-xl font-bold text-blue-800 dark:text-blue-200 mb-6 flex items-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  <Building2 className="w-6 h-6 mr-3" />
                  Investing Activities
                </h4>
                
                <div className="space-y-4">
                  {/* Capital Expenditures */}
                  <div>
                    <h5 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Capital Expenditures & Investments:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.investing.categories.filter(item => item.amount < 0).map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 px-3 bg-red-50/50 dark:bg-red-900/20 rounded-lg">
                            <span className="text-sm text-slate-700 dark:text-slate-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className="text-sm font-semibold text-red-600 dark:text-red-400 ml-4">
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Asset Disposals */}
                  <div>
                    <h5 className="text-lg font-semibold text-blue-700 dark:text-blue-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Proceeds from Asset Sales:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.investing.categories.filter(item => item.amount > 0).map((item, index) => (
                          <div key={index} className="flex justify-between items-center py-2 px-3 bg-green-50/50 dark:bg-green-900/20 rounded-lg">
                            <span className="text-sm text-green-700 dark:text-green-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className="text-sm font-semibold text-green-600 dark:text-green-400 ml-4">
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
            </div>
            
                  {/* Investing Total */}
                  <div className="bg-blue-100 dark:bg-blue-900/30 rounded-lg p-4 border-l-4 border-blue-500">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-blue-800 dark:text-blue-200">Net Cash Used in Investing Activities:</span>
                      <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                        {formatCurrency(cashFlowData.investing.total)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Financing Activities - Detailed */}
              <div className="bg-gradient-to-br from-purple-50 to-violet-50 dark:from-purple-900/10 dark:to-violet-800/10 rounded-xl p-6 border border-purple-200 dark:border-purple-800">
                <h4 className="text-xl font-bold text-purple-800 dark:text-purple-200 mb-6 flex items-center" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", Arial, sans-serif' }}>
                  <CreditCard className="w-6 h-6 mr-3" />
                  Financing Activities
                </h4>
                
                <div className="space-y-4">
                  {/* Debt Activities */}
                  <div>
                    <h5 className="text-lg font-semibold text-purple-700 dark:text-purple-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Debt & Interest Activities:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.financing.categories.filter(item => 
                          item.name.includes('Loan') || item.name.includes('Interest') || item.name.includes('Credit')
                        ).map((item, index) => (
                          <div key={index} className={`flex justify-between items-center py-2 px-3 rounded-lg ${
                            item.amount > 0 ? 'bg-green-50/50 dark:bg-green-900/20' : 'bg-red-50/50 dark:bg-red-900/20'
                          }`}>
                            <span className="text-sm text-slate-700 dark:text-slate-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className={`text-sm font-semibold ml-4 ${
                              item.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Equity Activities */}
                  <div>
                    <h5 className="text-lg font-semibold text-purple-700 dark:text-purple-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Equity & Owner Activities:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.financing.categories.filter(item => 
                          item.name.includes('Owner') || item.name.includes('Investor') || item.name.includes('Dividend') || item.name.includes('Grant')
                        ).map((item, index) => (
                          <div key={index} className={`flex justify-between items-center py-2 px-3 rounded-lg ${
                            item.amount > 0 ? 'bg-green-50/50 dark:bg-green-900/20' : 'bg-red-50/50 dark:bg-red-900/20'
                          }`}>
                            <span className="text-sm text-slate-700 dark:text-slate-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className={`text-sm font-semibold ml-4 ${
                              item.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Other Financing */}
                  <div>
                    <h5 className="text-lg font-semibold text-purple-700 dark:text-purple-300 mb-3" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                      Other Financing Activities:
                    </h5>
                    <div className="bg-white/60 dark:bg-gray-700/60 rounded-lg p-4">
                      <div className="grid md:grid-cols-2 gap-4">
                        {cashFlowData.financing.categories.filter(item => 
                          !item.name.includes('Loan') && !item.name.includes('Interest') && !item.name.includes('Credit') &&
                          !item.name.includes('Owner') && !item.name.includes('Investor') && !item.name.includes('Dividend') && !item.name.includes('Grant')
                        ).map((item, index) => (
                          <div key={index} className={`flex justify-between items-center py-2 px-3 rounded-lg ${
                            item.amount > 0 ? 'bg-green-50/50 dark:bg-green-900/20' : 'bg-red-50/50 dark:bg-red-900/20'
                          }`}>
                            <span className="text-sm text-slate-700 dark:text-slate-300 flex-1" style={{ fontFamily: '-apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", Arial, sans-serif' }}>
                              {item.name}
                            </span>
                            <span className={`text-sm font-semibold ml-4 ${
                              item.amount > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
                            }`}>
                              {formatCurrency(item.amount)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Financing Total */}
                  <div className="bg-purple-100 dark:bg-purple-900/30 rounded-lg p-4 border-l-4 border-purple-500">
                    <div className="flex justify-between items-center">
                      <span className="text-lg font-bold text-purple-800 dark:text-purple-200">Net Cash Provided by Financing Activities:</span>
                      <span className="text-xl font-bold text-purple-600 dark:text-purple-400">
                        {formatCurrency(cashFlowData.financing.total)}
                      </span>
                    </div>
                  </div>
            </div>
          </div>
          

            </div>
          </div>

        </div>
      </div>
    </div>
  );
} 