import React from 'react';
import { ShieldAlert, ShieldCheck, AlertTriangle } from 'lucide-react';
import { getT } from '../utils/translations';

export default function RiskBadge({ level, score, showScore = true, currentLanguage = 'en' }) {
  const t = getT(currentLanguage);
  const isHigh = level === 'HIGH RISK' || (score !== undefined && score >= 50);
  const isSuspicious = level === 'SUSPICIOUS' || (score !== undefined && score >= 20 && score < 50);

  if (isHigh) {
    return (
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 font-semibold text-sm shadow-lg shadow-red-500/10 animate-pulse">
        <ShieldAlert className="w-4 h-4 text-red-400" />
        <span>{t.riskHigh}</span>
        {showScore && score !== undefined && (
          <span className="ml-1 px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 text-xs font-mono font-bold">
            {score}/100
          </span>
        )}
      </div>
    );
  }

  if (isSuspicious) {
    return (
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold text-sm shadow-lg shadow-amber-500/10">
        <AlertTriangle className="w-4 h-4 text-amber-400" />
        <span>{t.riskSuspicious}</span>
        {showScore && score !== undefined && (
          <span className="ml-1 px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-xs font-mono font-bold">
            {score}/100
          </span>
        )}
      </div>
    );
  }

  return (
    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-semibold text-sm shadow-lg shadow-emerald-500/10">
      <ShieldCheck className="w-4 h-4 text-emerald-400" />
      <span>{t.riskLow}</span>
      {showScore && score !== undefined && (
        <span className="ml-1 px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-mono font-bold">
          {score}/100
        </span>
      )}
    </div>
  );
}
