import React, { useState, useEffect } from 'react';
import { LayoutDashboard, ShieldCheck, ShieldAlert, AlertTriangle, Trash2, ArrowUpRight, Lock, EyeOff } from 'lucide-react';
import { getScanHistory, clearScanHistory } from '../utils/storage';
import RiskBadge from './RiskBadge';

export default function Dashboard({ onRescanMessage }) {
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getScanHistory());
  }, []);

  const handleClear = () => {
    if (confirm("Are you sure you want to clear your local scan history?")) {
      clearScanHistory();
      setHistory([]);
    }
  };

  const totalScans = history.length;
  const highRiskCount = history.filter(h => h.risk_level === 'HIGH RISK').length;
  const suspiciousCount = history.filter(h => h.risk_level === 'SUSPICIOUS').length;
  const lowRiskCount = history.filter(h => h.risk_level === 'LOW RISK').length;

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-fade-in">
      
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-5 rounded-3xl bg-navy-900 border border-white/10 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Total Scans Performed</span>
            <LayoutDashboard className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-3xl font-extrabold text-white">
            {totalScans}
          </div>
          <p className="text-[11px] text-slate-400">Stored privately in browser</p>
        </div>

        <div className="p-5 rounded-3xl bg-navy-900 border border-red-500/20 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-red-400 text-xs">
            <span>High Risk Threats</span>
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div className="text-3xl font-extrabold text-red-400">
            {highRiskCount}
          </div>
          <p className="text-[11px] text-red-300/80">Phishing & OTP scams flagged</p>
        </div>

        <div className="p-5 rounded-3xl bg-navy-900 border border-amber-500/20 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-amber-400 text-xs">
            <span>Suspicious Checks</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-3xl font-extrabold text-amber-400">
            {suspiciousCount}
          </div>
          <p className="text-[11px] text-amber-300/80">Required independent verification</p>
        </div>

        <div className="p-5 rounded-3xl bg-navy-900 border border-emerald-500/20 shadow-xl space-y-2">
          <div className="flex items-center justify-between text-emerald-400 text-xs">
            <span>Clean / Low Risk</span>
            <ShieldCheck className="w-4 h-4" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-400">
            {lowRiskCount}
          </div>
          <p className="text-[11px] text-emerald-300/80">No obvious threats found</p>
        </div>

      </div>

      {/* Privacy Guarantee Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 flex items-start gap-3">
        <Lock className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
        <div className="space-y-1 text-xs sm:text-sm text-slate-300">
          <span className="font-bold text-white">Privacy Guarantee:</span>
          <p className="leading-relaxed">
            All analysis history is kept strictly in your local browser storage. BoloSafe does not collect personal identity information, phone numbers, or passwords. Numeric strings resembling OTPs or PINs are automatically redacted before logging.
          </p>
        </div>
      </div>

      {/* Scan History Table */}
      <div className="rounded-3xl bg-navy-900 border border-white/10 shadow-2xl p-6 sm:p-8 space-y-6">
        
        <div className="flex items-center justify-between pb-4 border-b border-white/10">
          <div>
            <h3 className="text-lg font-bold text-white">Recent Security Scans</h3>
            <p className="text-xs text-slate-400">Review your past message and URL checks</p>
          </div>
          {history.length > 0 && (
            <button
              onClick={handleClear}
              className="px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Clear History</span>
            </button>
          )}
        </div>

        {history.length === 0 ? (
          <div className="py-12 text-center space-y-2">
            <EyeOff className="w-10 h-10 text-slate-500 mx-auto" />
            <p className="text-sm font-semibold text-slate-400">No scan history recorded yet</p>
            <p className="text-xs text-slate-500">Scan messages or website URLs to see your security logs here.</p>
          </div>
        ) : (
          <div className="divide-y divide-white/5 overflow-x-auto">
            {history.map((item) => (
              <div key={item.id} className="py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center gap-2">
                    <RiskBadge level={item.risk_level} score={item.risk_score} />
                    <span className="text-[10px] font-mono text-slate-400 uppercase">
                      {item.type}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      {new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-slate-200 line-clamp-1">
                    "{item.sanitized_input}"
                  </p>
                  <p className="text-[11px] text-slate-400 line-clamp-1">
                    {item.summary}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {item.warning_categories && item.warning_categories.map((c, i) => (
                    <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-white/5 text-slate-300">
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

    </div>
  );
}
