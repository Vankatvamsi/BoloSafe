import React, { useState, useEffect } from 'react';
import { AlertOctagon, ShieldCheck, CheckCircle2, XCircle } from 'lucide-react';
import { getUpiScams } from '../services/api';
import { getT, UPI_SCAM_TRANSLATIONS } from '../utils/translations';

export default function UpiScamGuide({ currentLanguage = 'en' }) {
  const t = getT(currentLanguage);
  const [scams, setScams] = useState([]);
  const [selectedId, setSelectedId] = useState(null);

  useEffect(() => {
    getUpiScams().then(data => {
      if (data && data.scams) {
        setScams(data.scams);
        setSelectedId(data.scams[0]?.id || null);
      }
    }).catch(console.error);
  }, []);

  const localizeScam = (scam) => {
    const langMap = UPI_SCAM_TRANSLATIONS[currentLanguage];
    if (langMap && langMap[scam.id]) {
      return { ...scam, ...langMap[scam.id] };
    }
    return scam;
  };

  const localizedScams = scams.map(localizeScam);
  const selectedScam = localizedScams.find(s => s.id === selectedId) || localizedScams[0] || null;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">

      {/* Title */}
      <div className="p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-400 text-xs font-semibold mb-2">
            <AlertOctagon className="w-3.5 h-3.5" />
            <span>{t.upiBadge}</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            {t.upiTitle}
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1 leading-relaxed">
            {t.upiSubtitle}
          </p>
        </div>
      </div>

      {/* Two-Column Explorer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left Column: Topics List */}
        <div className="space-y-2.5">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            {t.upiTypesTitle}
          </span>
          {localizedScams.map((scam) => {
            const isSelected = selectedScam && selectedScam.id === scam.id;
            return (
              <button
                key={scam.id}
                onClick={() => setSelectedId(scam.id)}
                className={`w-full p-4 rounded-2xl border text-left transition-all ${
                  isSelected
                    ? 'bg-purple-500/15 border-purple-500 text-white shadow-lg shadow-purple-500/10'
                    : 'bg-navy-900 border-white/5 text-slate-300 hover:border-purple-500/30 hover:bg-navy-850'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-white">{scam.title}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 shrink-0">
                    {scam.severity}
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1.5 font-medium line-clamp-1">
                  "{scam.tagline}"
                </p>
              </button>
            );
          })}
        </div>

        {/* Right Column: Detailed Drilldown Card */}
        {selectedScam && (
          <div className="lg:col-span-2 p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl space-y-6">

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 border border-purple-500/30">
                  {selectedScam.severity} {t.upiThreatSuffix}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {selectedScam.title}
              </h3>
              <p className="text-sm font-semibold text-purple-400">
                💡 {selectedScam.tagline}
              </p>
            </div>

            {/* How it works */}
            <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                {t.upiHowTitle}
              </h4>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selectedScam.how_it_works}
              </p>
            </div>

            {/* Golden Rule Callout */}
            <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/15 to-orange-500/15 border border-amber-500/30 space-y-1">
              <h4 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>{t.upiGoldenTitle}</span>
              </h4>
              <p className="text-xs sm:text-sm font-bold text-white leading-relaxed">
                {selectedScam.golden_rule}
              </p>
            </div>

            {/* Red Flags & Action Steps */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

              <div className="p-4 rounded-2xl bg-red-950/20 border border-red-500/20 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                  <XCircle className="w-4 h-4" />
                  <span>{t.upiRedFlagsTitle}</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedScam.red_flags.map((rf, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-red-400 font-bold">•</span>
                      <span>{rf}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 space-y-2.5">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{t.upiWhatToDoTitle}</span>
                </h4>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {selectedScam.action_steps.map((as, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{as}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>

          </div>
        )}

      </div>

    </div>
  );
}
