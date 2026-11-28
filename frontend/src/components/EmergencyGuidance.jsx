import React from 'react';
import { PhoneCall, ShieldAlert, KeyRound, ExternalLink, Clock, Building } from 'lucide-react';
import { getT } from '../utils/translations';

export default function EmergencyGuidance({ isOpen, onClose, currentLanguage = 'en' }) {
  if (!isOpen) return null;
  const t = getT(currentLanguage);
  const icons = [KeyRound, Clock, Building];
  const colors = ['text-amber-400', 'text-red-400', 'text-purple-400'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/85 backdrop-blur-md animate-fade-in">
      <div className="relative w-full max-w-3xl bg-navy-900 border border-red-500/30 rounded-3xl p-6 sm:p-8 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">

        {/* Glow */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-red-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/10 mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-red-500/20 border border-red-500/40 text-red-400">
              <ShieldAlert className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-white">
                {t.emTitle}
              </h3>
              <p className="text-xs text-red-300 font-semibold">
                {t.emSubtitle}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
          >
            {t.close}
          </button>
        </div>

        {/* 1930 Helpline Banner */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-red-500/20 via-orange-500/20 to-amber-500/20 border border-red-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-300">
              {t.emHelplineBannerTitle}
            </span>
            <div className="text-3xl font-extrabold text-white flex items-center justify-center sm:justify-start gap-2">
              <PhoneCall className="w-7 h-7 text-red-400" />
              <span>{t.emDial1930}</span>
            </div>
            <p className="text-xs text-slate-300">
              {t.emMhaDesc}
            </p>
          </div>

          <a
            href="https://cybercrime.gov.in"
            target="_blank"
            rel="noreferrer"
            className="px-5 py-3 rounded-xl bg-red-500 hover:bg-red-400 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-red-500/30 transition-all shrink-0"
          >
            <span>cybercrime.gov.in</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Action scenarios */}
        <div className="space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            {t.emStepsHeading}
          </h4>

          {t.emScenarios.map((sc, idx) => {
            const Icon = icons[idx] || KeyRound;
            const color = colors[idx] || 'text-amber-400';
            return (
              <div key={idx} className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-2">
                <div className={`flex items-center gap-2 ${color} text-sm font-bold`}>
                  <Icon className="w-4 h-4" />
                  <span>{sc.title}</span>
                </div>
                <ul className="space-y-1.5 text-xs text-slate-300 pl-6 list-disc">
                  {sc.steps.map((step, sIdx) => (
                    <li key={sIdx}>{step}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
          <p>{t.emDisclaimer}</p>
        </div>

      </div>
    </div>
  );
}
