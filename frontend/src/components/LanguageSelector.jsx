import React from 'react';
import { X, Mic, Volume2, Type, Check, Globe } from 'lucide-react';
import { LANGUAGES, getT } from '../utils/translations';

export default function LanguageSelector({ isOpen, onClose, selectedLanguage, onSelectLanguage }) {
  if (!isOpen) return null;
  const t = getT(selectedLanguage);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-2xl bg-navy-900 border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden">

        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div>
            <h3 className="text-xl font-bold text-white flex items-center gap-2">
              {t.langModalTitle}
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              {t.langModalSubtitle}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
            title={t.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Languages Grid with honest capability badges */}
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

                  {/* Honest capability tags: distinguish full UI/analysis vs AI-only vs English fallback */}
                  <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[10px]">
                    {lang.uiSupported && lang.analysisSupported ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                        <Globe className="w-3 h-3" /> {t.langFullSupportTag}
                      </span>
                    ) : lang.aiAdviceSupported ? (
                      <span className="inline-flex items-center gap-1 text-amber-300">
                        <Globe className="w-3 h-3" /> {t.langSpeechAiTag}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Type className="w-3 h-3" /> {t.langTextOnlyTag}
                      </span>
                    )}
                    {lang.speechIn && (
                      <span className="inline-flex items-center gap-1 text-cyan-400">
                        <Mic className="w-3 h-3" /> {t.langVoiceIn}
                      </span>
                    )}
                    {lang.speechOut && (
                      <span className="inline-flex items-center gap-1 text-purple-400">
                        <Volume2 className="w-3 h-3" /> {t.langSpokenReply}
                      </span>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-cyan-500 flex items-center justify-center text-navy-950 shrink-0">
                    <Check className="w-4 h-4 stroke-[3]" />
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Browser Voice engine & translation coverage notice */}
        <div className="mt-5 p-3 rounded-xl bg-white/5 border border-white/5 text-[11px] text-slate-400 flex items-start gap-2">
          <span className="text-cyan-400 font-bold shrink-0">{t.langNoteLabel}</span>
          <span>{t.langNoteBody}</span>
        </div>

      </div>
    </div>
  );
}
