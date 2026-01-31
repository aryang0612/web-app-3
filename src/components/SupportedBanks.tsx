'use client';

import React from 'react';

interface BankInfo {
  name: string;
  logo: string;
  description: string;
  confidence: number;
  features: string[];
}

const SUPPORTED_BANKS: BankInfo[] = [
  {
    name: 'Royal Bank of Canada (RBC)',
    logo: '/logos/rbc.svg',
    description: 'Personal and business banking statements',
    confidence: 95,
    features: ['Account activity details', 'Transaction history', 'Balance information']
  },
  {
    name: 'TD Canada Trust',
    logo: '/logos/td.svg',
    description: 'Personal and business banking statements',
    confidence: 90,
    features: ['Transaction details', 'Account activity', 'Balance summaries']
  },
  {
    name: 'Bank of Montreal (BMO)',
    logo: '/logos/bmo.svg',
    description: 'Personal and business banking statements',
    confidence: 90,
    features: ['Transaction history', 'Account activity', 'Balance information']
  },
  {
    name: 'Scotiabank',
    logo: '/logos/scotia.svg',
    description: 'Personal and business banking statements',
    confidence: 90,
    features: ['Transaction details', 'Account activity', 'Balance summaries']
  },
  {
    name: 'Canadian Imperial Bank of Commerce (CIBC)',
    logo: '/logos/cibc.svg',
    description: 'Personal and business banking statements',
    confidence: 90,
    features: ['Transaction history', 'Account activity', 'Balance information']
  }
];

interface SupportedBanksProps {
  className?: string;
  showDetails?: boolean;
}

export default function SupportedBanks({ className = '', showDetails = false }: SupportedBanksProps) {
  return (
    <div className={`space-y-6 ${className}`}>
      <div className="text-center">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
          Supported Canadian Banks
        </h3>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Enhanced PDF processing with bank-specific parsing
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {SUPPORTED_BANKS.map((bank) => (
          <div
            key={bank.name}
            className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-4 hover:shadow-lg transition-all duration-300 hover:scale-105"
          >
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-gray-100 dark:bg-gray-700 rounded-lg flex items-center justify-center">
                <img
                  src={bank.logo}
                  alt={bank.name}
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    // Fallback to text if image fails to load
                    const target = e.target as HTMLImageElement;
                    target.style.display = 'none';
                    const parent = target.parentElement;
                    if (parent) {
                      parent.innerHTML = `<span class="text-sm font-medium text-gray-600 dark:text-gray-400">${bank.name.split(' ')[0]}</span>`;
                    }
                  }}
                />
              </div>
              <div className="flex-1">
                <h4 className="font-medium text-gray-900 dark:text-white text-sm">
                  {bank.name}
                </h4>
                <div className="flex items-center space-x-2">
                  <div className="flex items-center space-x-1">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      {bank.confidence}% accuracy
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
              {bank.description}
            </p>

            {showDetails && (
              <div className="space-y-2">
                <h5 className="text-xs font-medium text-gray-700 dark:text-gray-300">
                  Supported Features:
                </h5>
                <ul className="space-y-1">
                  {bank.features.map((feature, index) => (
                    <li key={index} className="text-xs text-gray-500 dark:text-gray-400 flex items-center">
                      <svg className="w-3 h-3 text-green-500 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      {!showDetails && (
        <div className="text-center pt-4">
          <button
            onClick={() => window.open('/help', '_blank')}
            className="text-sm text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium"
          >
            View detailed bank support information →
          </button>
        </div>
      )}
    </div>
  );
} 