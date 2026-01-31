import React from 'react';

interface BankLogo {
  name: string;
  description: string;
  logoPath: string;
  alt: string;
  fallbackColor: string;
}

const bankLogos: BankLogo[] = [
  {
    name: 'RBC',
    description: 'Royal Bank of Canada',
    logoPath: '/logos/rbc.png',
    alt: 'RBC Royal Bank of Canada',
    fallbackColor: 'bg-blue-600'
  },
  {
    name: 'TD',
    description: 'TD Canada Trust',
    logoPath: '/logos/td.png',
    alt: 'TD Bank Canada Trust',
    fallbackColor: 'bg-green-600'
  },
  {
    name: 'BMO',
    description: 'Bank of Montreal',
    logoPath: '/logos/bmo.png',
    alt: 'BMO Bank of Montreal',
    fallbackColor: 'bg-blue-700'
  },
  {
    name: 'CIBC',
    description: 'Canadian Imperial Bank of Commerce',
    logoPath: '/logos/cibc.png',
    alt: 'CIBC Canadian Imperial Bank of Commerce',
    fallbackColor: 'bg-red-600'
  },
  {
    name: 'Scotiabank',
    description: 'Bank of Nova Scotia',
    logoPath: '/logos/bns.png',
    alt: 'Scotiabank Bank of Nova Scotia',
    fallbackColor: 'bg-red-700'
  },
  {
    name: 'National Bank',
    description: 'National Bank of Canada',
    logoPath: '/logos/nbc.png',
    alt: 'National Bank of Canada',
    fallbackColor: 'bg-blue-800'
  },
  {
    name: 'Tangerine',
    description: 'Tangerine Bank',
    logoPath: '/logos/tangerine.png',
    alt: 'Tangerine Bank',
    fallbackColor: 'bg-orange-500'
  },
  {
    name: 'Vancity',
    description: 'Vancity Credit Union',
    logoPath: '/logos/vancity.png',
    alt: 'Vancity Credit Union',
    fallbackColor: 'bg-blue-600'
  }
];

interface BankLogoGridProps {
  showLabels?: boolean;
  className?: string;
}

export default function BankLogoGrid({ showLabels = true, className = '' }: BankLogoGridProps) {
  return (
    <div className={`grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 ${className}`}>
      {bankLogos.map((bank) => (
        <div
          key={bank.name}
          className="group relative bg-white dark:bg-[#1e1e1e] rounded-xl p-4 border border-slate-200 dark:border-gray-600 hover:shadow-lg hover:shadow-purple-500/10 dark:hover:shadow-purple-500/20 transition-all duration-300 ease-in-out transform hover:scale-[1.02] hover:border-purple-200 dark:hover:border-purple-500"
        >
          <div className="flex flex-col items-center space-y-3">
            {/* Logo Container */}
            <div className="relative w-20 h-20 bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm hover:shadow-md transition-all duration-300 flex items-center justify-center group-hover:scale-105 overflow-hidden">
              <img
                src={bank.logoPath}
                alt={bank.alt}
                className="w-20 h-20 object-contain rounded-md p-2"
                onError={(e) => {
                  // Fallback to colored background with text if image fails to load
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                  const fallback = target.parentElement?.querySelector('.fallback-text');
                  if (fallback) {
                    fallback.classList.remove('hidden');
                  }
                }}
              />
              <div className={`fallback-text hidden absolute inset-0 flex items-center justify-center text-white font-bold text-sm rounded-md ${bank.fallbackColor}`}>
                {bank.name}
              </div>
            </div>
            
            {/* Bank Name */}
            {showLabels && (
              <div className="text-center">
                <h4 className="text-sm font-semibold text-slate-900 dark:text-white group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors duration-300">
                  {bank.name}
                </h4>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-tight">
                  {bank.description}
                </p>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
} 