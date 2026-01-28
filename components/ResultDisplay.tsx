import React from 'react';
import { TranslationResult } from '../types';

interface ResultDisplayProps {
  result: TranslationResult | null;
  isLoading: boolean;
  error: string | null;
  targetLangName: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, isLoading, error, targetLangName }) => {
  if (isLoading) {
    return (
      <div className="mt-6 p-6 bg-white rounded-xl shadow-sm border border-slate-100 flex flex-col items-center justify-center min-h-[200px] animate-pulse">
        <div className="w-12 h-12 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 font-medium">Translating content...</p>
        <p className="text-slate-400 text-sm mt-2">Analyzing dialects and proficiency levels...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-xl text-red-600 flex items-start gap-3">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <div>
            <p className="font-semibold">Translation Error</p>
            <p className="text-sm opacity-90">{error}</p>
        </div>
      </div>
    );
  }

  if (!result) return null;

  return (
    <div className="mt-6 space-y-4">
      {/* Original Transcript/Text */}
      <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 relative overflow-hidden">
        <div className="flex justify-between items-start mb-2">
           <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Original Content</h3>
           {result.detectedLevel && (
             <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-slate-200 text-slate-600" title="Estimated Proficiency Level">
               Level: {result.detectedLevel}
             </span>
           )}
        </div>
        <p className="text-slate-700 text-lg leading-relaxed whitespace-pre-wrap">{result.original}</p>
      </div>

      {/* Translated Result */}
      <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-5 border border-blue-100 shadow-sm relative overflow-hidden">
        <div className="flex justify-between items-start mb-2">
            <h3 className="text-xs font-bold text-blue-400 uppercase tracking-wider">{targetLangName} Translation</h3>
            {result.targetLevel && (
              <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-200 text-blue-700" title="Target Proficiency Level">
                Target Level: {result.targetLevel}
              </span>
            )}
        </div>
        
        <p className="text-slate-900 text-xl font-medium leading-relaxed whitespace-pre-wrap">{result.translated}</p>
        
        {result.phonetic && (
          <div className="mt-4 pt-3 border-t border-blue-100/50">
            <p className="text-sm text-slate-500 font-mono">
              <span className="bg-blue-100 text-blue-700 px-2 py-0.5 rounded text-xs mr-2">Pronunciation</span>
              {result.phonetic}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultDisplay;
