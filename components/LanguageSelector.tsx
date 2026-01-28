import React from 'react';
import { Language } from '../types';
import { LANGUAGES, DIALECTS } from '../constants';

interface LanguageSelectorProps {
  label: string;
  selected: Language;
  onSelect: (lang: Language) => void;
  selectedDialect?: string;
  onSelectDialect: (dialect: string) => void;
}

const LanguageSelector: React.FC<LanguageSelectorProps> = ({ 
  label, 
  selected, 
  onSelect, 
  selectedDialect, 
  onSelectDialect 
}) => {
  const availableDialects = DIALECTS[selected.code] || [];

  return (
    <div className="flex flex-col w-full gap-2">
      <div className="flex flex-col w-full">
        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">
          {label}
        </label>
        <div className="relative">
          <select
            value={selected.code}
            onChange={(e) => {
              const lang = LANGUAGES.find(l => l.code === e.target.value);
              if (lang) {
                onSelect(lang);
                // Reset dialect when language changes
                onSelectDialect('');
              }
            }}
            className="w-full appearance-none bg-white border border-slate-200 text-slate-800 py-3 px-4 pr-8 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer font-medium"
          >
            {LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.flag} {lang.name}
              </option>
            ))}
          </select>
          <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-500">
            <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
              <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
            </svg>
          </div>
        </div>
      </div>

      {availableDialects.length > 0 && (
         <div className="relative w-full">
           <select
             value={selectedDialect || ''}
             onChange={(e) => onSelectDialect(e.target.value)}
             className="w-full appearance-none bg-slate-50 border border-slate-200 text-slate-700 py-2 px-3 pr-8 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
           >
             <option value="">Standard / General</option>
             {availableDialects.map((dialect) => (
               <option key={dialect} value={dialect}>
                 {dialect}
               </option>
             ))}
           </select>
           <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
             <svg className="fill-current h-3 w-3" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
               <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
             </svg>
           </div>
         </div>
      )}
    </div>
  );
};

export default LanguageSelector;
