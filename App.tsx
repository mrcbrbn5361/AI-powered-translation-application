import React, { useState, useCallback, useRef } from 'react';
import { 
  TranslationMode, 
  Language, 
  TranslationResult, 
  ProcessingState 
} from './types';
import { 
  LANGUAGES, 
  PROFICIENCY_LEVELS,
  DEFAULT_SOURCE_LANG, 
  DEFAULT_TARGET_LANG 
} from './constants';
import * as GeminiService from './services/geminiService';
import LanguageSelector from './components/LanguageSelector';
import TabButton from './components/TabButton';
import ResultDisplay from './components/ResultDisplay';

// Icons
const TextIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5h12M9 3v2m1.048 9.5A18.022 18.022 0 016.412 9m6.088 9h7M11 21l5-10 5 10M12.751 5C11.783 10.77 8.07 15.61 3 18.129" /></svg>;
const ImageIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>;
const VideoIcon = () => <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>;

function App() {
  const [sourceLang, setSourceLang] = useState<Language>(DEFAULT_SOURCE_LANG);
  const [targetLang, setTargetLang] = useState<Language>(DEFAULT_TARGET_LANG);
  const [sourceDialect, setSourceDialect] = useState<string>('');
  const [targetDialect, setTargetDialect] = useState<string>('');
  const [targetLevel, setTargetLevel] = useState<string>(''); // Empty means auto/default

  const [mode, setMode] = useState<TranslationMode>(TranslationMode.TEXT);
  
  const [inputText, setInputText] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  
  const [result, setResult] = useState<TranslationResult | null>(null);
  const [state, setState] = useState<ProcessingState>({ isLoading: false, error: null });

  // Refs for file inputs to clear them programmatically
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSwapLanguages = () => {
    setSourceLang(targetLang);
    setTargetLang(sourceLang);
    // Swap dialects if possible, otherwise reset
    setSourceDialect(targetDialect); 
    setTargetDialect(sourceDialect);
    
    // Clear result when swapping as it's likely invalid now
    setResult(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Simple validation
      if (mode === TranslationMode.VIDEO && file.size > 10 * 1024 * 1024) {
        alert("Video is too large. Please upload a short video (under 10MB) for this demo.");
        return;
      }

      setSelectedFile(file);
      setResult(null);
      setState({ isLoading: false, error: null });

      // Create preview
      const objectUrl = URL.createObjectURL(file);
      setPreviewUrl(objectUrl);
    }
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        // Remove data URL prefix (e.g., "data:image/jpeg;base64,")
        const result = reader.result as string;
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = error => reject(error);
      reader.readAsDataURL(file);
    });
  };

  const handleTranslate = useCallback(async () => {
    setState({ isLoading: true, error: null });
    setResult(null);

    const options = {
        sourceDialect: sourceDialect || undefined,
        targetDialect: targetDialect || undefined,
        targetLevel: targetLevel || undefined,
    };

    try {
      let translation: TranslationResult;

      if (mode === TranslationMode.TEXT) {
        if (!inputText.trim()) {
           throw new Error("Please enter some text to translate.");
        }
        translation = await GeminiService.translateTextWithGemini(
          inputText,
          sourceLang.name,
          targetLang.name,
          options
        );
      } else if (mode === TranslationMode.IMAGE) {
        if (!selectedFile) {
          throw new Error("Please select an image first.");
        }
        const base64 = await convertFileToBase64(selectedFile);
        translation = await GeminiService.translateImageWithGemini(
          base64,
          selectedFile.type,
          sourceLang.name,
          targetLang.name,
          options
        );
      } else if (mode === TranslationMode.VIDEO) {
        if (!selectedFile) {
          throw new Error("Please select a video first.");
        }
        const base64 = await convertFileToBase64(selectedFile);
        translation = await GeminiService.translateVideoWithGemini(
          base64,
          selectedFile.type,
          sourceLang.name,
          targetLang.name,
          options
        );
      } else {
        throw new Error("Invalid mode selected.");
      }

      setResult(translation);
    } catch (err: any) {
      setState({ isLoading: false, error: err.message || "An unexpected error occurred." });
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  }, [mode, inputText, selectedFile, sourceLang, targetLang, sourceDialect, targetDialect, targetLevel]);

  // Cleanup object URLs to avoid memory leaks
  React.useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const resetInputs = () => {
    setInputText('');
    setSelectedFile(null);
    setPreviewUrl(null);
    setResult(null);
    setState({ isLoading: false, error: null });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="min-h-screen bg-slate-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto">
        
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
            Mirac <span className="text-blue-600">Translation</span> Application
          </h1>
          <p className="mt-2 text-slate-600">
            Comprehensive learning & translation tool with dialect and proficiency controls.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
          
          {/* Controls Bar */}
          <div className="bg-white p-6 border-b border-slate-100">
            <div className="flex flex-col gap-6">
              
              {/* Language Rows */}
              <div className="flex flex-col sm:flex-row items-start gap-4">
                <LanguageSelector 
                  label="Translate From" 
                  selected={sourceLang} 
                  onSelect={setSourceLang}
                  selectedDialect={sourceDialect}
                  onSelectDialect={setSourceDialect}
                />
                
                <button 
                  onClick={handleSwapLanguages}
                  className="self-center p-3 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors mt-6"
                  title="Swap Languages"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                  </svg>
                </button>

                <LanguageSelector 
                  label="Translate To" 
                  selected={targetLang} 
                  onSelect={setTargetLang}
                  selectedDialect={targetDialect}
                  onSelectDialect={setTargetDialect} 
                />
              </div>

              {/* Proficiency Level Selector */}
              <div className="w-full">
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2 block">
                  Target Proficiency Level
                </label>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {PROFICIENCY_LEVELS.map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setTargetLevel(prev => prev === level.value ? '' : level.value)}
                      className={`
                        py-2 px-1 rounded-lg text-sm font-medium border transition-all
                        ${targetLevel === level.value 
                          ? 'bg-blue-600 text-white border-blue-600 shadow-md' 
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}
                      `}
                      title={level.description}
                    >
                      {level.value}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-slate-400 mt-2">
                   {targetLevel 
                     ? PROFICIENCY_LEVELS.find(l => l.value === targetLevel)?.description 
                     : "Select a level to tailor the translation complexity (Optional)"}
                </p>
              </div>

            </div>
          </div>

          {/* Mode Tabs */}
          <div className="flex border-b border-slate-200 bg-slate-50/50">
            <TabButton 
              label="Text" 
              isActive={mode === TranslationMode.TEXT} 
              onClick={() => { setMode(TranslationMode.TEXT); resetInputs(); }}
              icon={<TextIcon />}
            />
            <TabButton 
              label="Image" 
              isActive={mode === TranslationMode.IMAGE} 
              onClick={() => { setMode(TranslationMode.IMAGE); resetInputs(); }}
              icon={<ImageIcon />}
            />
            <TabButton 
              label="Video" 
              isActive={mode === TranslationMode.VIDEO} 
              onClick={() => { setMode(TranslationMode.VIDEO); resetInputs(); }}
              icon={<VideoIcon />}
            />
          </div>

          {/* Input Area */}
          <div className="p-6">
            
            {/* TEXT MODE */}
            {mode === TranslationMode.TEXT && (
              <div className="relative">
                <textarea
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={`Enter ${sourceLang.name} text here...`}
                  className="w-full h-48 p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-lg text-slate-800 placeholder-slate-400"
                />
                <div className="absolute bottom-4 right-4 text-xs text-slate-400">
                  {inputText.length} chars
                </div>
              </div>
            )}

            {/* IMAGE MODE */}
            {mode === TranslationMode.IMAGE && (
              <div className="flex flex-col items-center justify-center space-y-4">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  ref={fileInputRef}
                  className="block w-full text-sm text-slate-500
                    file:mr-4 file:py-2.5 file:px-4
                    file:rounded-full file:border-0
                    file:text-sm file:font-semibold
                    file:bg-blue-50 file:text-blue-700
                    hover:file:bg-blue-100 cursor-pointer
                  "
                />
                <p className="text-xs text-slate-500">Supported formats: PNG, JPEG, WEBP</p>

                {previewUrl && (
                  <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-200 shadow-sm max-h-64">
                     <img src={previewUrl} alt="Preview" className="w-full h-full object-contain max-h-64" />
                  </div>
                )}
              </div>
            )}

            {/* VIDEO MODE */}
            {mode === TranslationMode.VIDEO && (
               <div className="flex flex-col items-center justify-center space-y-4">
               <div className="w-full p-4 bg-amber-50 border border-amber-100 rounded-lg text-amber-800 text-sm mb-2">
                 <strong>Note:</strong> Upload a short video clip (approx. 5 seconds). The AI will analyze the audio and visual text.
               </div>
               <input
                 type="file"
                 accept="video/*"
                 onChange={handleFileChange}
                 ref={fileInputRef}
                 className="block w-full text-sm text-slate-500
                   file:mr-4 file:py-2.5 file:px-4
                   file:rounded-full file:border-0
                   file:text-sm file:font-semibold
                   file:bg-blue-50 file:text-blue-700
                   hover:file:bg-blue-100 cursor-pointer
                 "
               />
               <p className="text-xs text-slate-500">Max size: 10MB. Supported formats: MP4, WebM, MOV</p>

               {previewUrl && (
                 <div className="mt-4 relative rounded-lg overflow-hidden border border-slate-200 shadow-sm w-full max-w-sm bg-black">
                    <video src={previewUrl} controls className="w-full h-48 object-contain" />
                 </div>
               )}
             </div>
            )}

            {/* Action Button */}
            <div className="mt-6">
              <button
                onClick={handleTranslate}
                disabled={state.isLoading || (mode === TranslationMode.TEXT && !inputText) || (mode !== TranslationMode.TEXT && !selectedFile)}
                className={`w-full py-4 px-6 rounded-xl font-bold text-white shadow-md transition-all transform active:scale-[0.99]
                  ${state.isLoading 
                    ? 'bg-slate-400 cursor-not-allowed' 
                    : 'bg-blue-600 hover:bg-blue-700 hover:shadow-lg'
                  }`}
              >
                {state.isLoading ? 'Processing...' : `Translate to ${targetLevel ? targetLevel + ' ' : ''}${targetLang.name}`}
              </button>
            </div>

            {/* Results */}
            <ResultDisplay 
              result={result} 
              isLoading={state.isLoading} 
              error={state.error}
              targetLangName={targetLang.name}
            />

          </div>
        </div>
        
        <div className="mt-8 text-center text-slate-400 text-sm">
            <p>Powered by Google Gemini 2.5/3.0 Models • Built with React & Tailwind</p>
        </div>

      </div>
    </div>
  );
}

export default App;
