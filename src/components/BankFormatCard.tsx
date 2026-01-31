import React from 'react';

interface BankFormatCardProps {
  title: string;
  subtitle: string;
  logo: string;
}

const BankFormatCard: React.FC<BankFormatCardProps> = ({ title, subtitle, logo }) => {
  return (
    <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200/50 p-6 hover:border-purple-200/60 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300 hover:scale-[1.02] group">
      <div className="flex items-center space-x-4">
        <div className="w-12 h-12 bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl flex items-center justify-center shadow-sm group-hover:shadow-md transition-shadow duration-300">
          <img 
            src={logo} 
            alt={`${title} logo`} 
            className="w-8 h-8 object-contain transition-transform duration-300 group-hover:scale-110"
            onError={(e) => {
              // Fallback to text if image fails to load
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              target.nextElementSibling?.classList.remove('hidden');
            }}
          />
          <span className="text-slate-600 font-medium text-sm hidden group-hover:text-purple-600 transition-colors duration-300">{title.charAt(0)}</span>
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-900 group-hover:text-purple-700 transition-colors duration-300">{title}</h3>
          <p className="text-sm text-slate-600 mt-1 group-hover:text-slate-700 transition-colors duration-300">{subtitle}</p>
        </div>
      </div>
    </div>
  );
};

export default BankFormatCard; 