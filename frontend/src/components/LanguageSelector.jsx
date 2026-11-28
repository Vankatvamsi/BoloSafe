import React from 'react';
import { X, Mic, Volume2, Type, Check } from 'lucide-react';
import { LANGUAGES } from '../utils/translations';

export default function LanguageSelector({ isOpen, onClose, selectedLanguage, onSelectLanguage }) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-navy-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">
        
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              Select Your Preferred Language
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              BoloSafe supports 14 Indian languages for text, voice queries, and threat guidance.
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Languages Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-1">
          {LANGUAGES.map((lang) => {
            const isSelected = selectedLanguage === lang.code;
            return (
              <button
                key={lang.code}
                onClick={() => {
                  onSelectLanguage(lang.code);
                  onClose();
                }}
                className={`flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all duration-200 ${
                  isSelected
                    ? 'bg-cyan-500/15 border-cyan-500 text-white shadow-lg shadow-cyan-500/10'
                    : 'bg-navy-850/60 border-white/5 hover:border-cyan-500/30 text-slate-200 hover:bg-navy-850'
                }`}
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-base font-bold text-white">{lang.native}</span>
                    <span className="text-xs text-slate-400">({lang.name})</span>
                  </div>
                  
                  {/* Capabilities tag */}
                  <div className="flex items-center gap-2 mt-1.5 text-[10px]">
                    {lang.speechIn ? (
                      <span className="inline-flex items-center gap-1 text-cyan-400">
                        <Mic className="w-3 h-3" /> Voice In
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Type className="w-3 h-3" /> Text In
                      </span>
                    )}
                    {lang.speechOut && (
                      <span className="inline-flex items-center gap-1 text-purple-400">
                        <Volume2 className="w-3 h-3" /> Spoken Reply
                      </span>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-navy-950">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Browser Voice engine notice */}
        <div className="mt-5 p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 flex items-start gap-2">
          <span className="text-cyan-400 font-bold">Note:</span>
          <span>
            Microphone speech recognition and natural text-to-speech depend on the voices installed on your device or browser. For languages without native voice engines (like Odia or Assamese), BoloSafe seamlessly provides full text-based cyber protection.
          </span>
        </div>

      </div>
    </div>
  );
}
