import React from 'react';
import { PhoneCall, AlertTriangle, ShieldAlert, KeyRound, ExternalLink, ArrowRight, Clock, Building } from 'lucide-react';

export default function EmergencyGuidance({ isOpen, onClose }) {
  if (!isOpen) return null;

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
                Emergency Digital Safety & Cyber Reporting
              </h3>
              <p className="text-xs text-red-300 font-semibold">
                Act immediately during the "Golden Hour" to freeze fraudulent fund transfers.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 text-xs font-semibold"
          >
            Close
          </button>
        </div>

        {/* 1930 Helpline Banner */}
        <div className="p-5 rounded-2xl bg-gradient-to-r from-red-500/20 via-orange-500/20 to-amber-500/20 border border-red-500/40 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6">
          <div className="space-y-1 text-center sm:text-left">
            <span className="text-[10px] font-bold uppercase tracking-wider text-red-300">
              National Financial Cyber Fraud Helpline
            </span>
            <div className="text-3xl font-extrabold text-white flex items-center justify-center sm:justify-start gap-2">
              <PhoneCall className="w-7 h-7 text-red-400" />
              <span>Dial 1930</span>
            </div>
            <p className="text-xs text-slate-300">
              Direct emergency helpline run by the Ministry of Home Affairs (MHA), Government of India.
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
            Immediate Steps Based on What Happened
          </h4>

          {/* Scenario A: Shared OTP */}
          <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-amber-400 text-sm font-bold">
              <KeyRound className="w-4 h-4" />
              <span>1. I accidentally shared my OTP or UPI PIN</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 pl-6 list-disc">
              <li>Call your bank's 24x7 emergency helpline (printed on debit card) and request an immediate card & net banking freeze.</li>
              <li>Dial 1930 immediately if any unauthorized SMS debit alert arrives.</li>
              <li>Change your mobile banking passwords and UPI PIN from another clean device.</li>
            </ul>
          </div>

          {/* Scenario B: Transferred Money to Fraudster */}
          <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-red-400 text-sm font-bold">
              <Clock className="w-4 h-4" />
              <span>2. Money was transferred / deducted from my bank</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 pl-6 list-disc">
              <li>Call <strong>1930</strong> within the first 2-3 hours (Golden Hour). Indian cyber authorities coordinate with beneficiary banks to freeze the fraudster's account before withdrawal.</li>
              <li>Have your transaction UTR / Reference number, debiting bank account, and scammer's UPI ID / account ready.</li>
              <li>Visit your home bank branch to file an official dispute/chargeback form.</li>
            </ul>
          </div>

          {/* Scenario C: Installed Remote App (AnyDesk/TeamViewer) */}
          <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-2">
            <div className="flex items-center gap-2 text-purple-400 text-sm font-bold">
              <Building className="w-4 h-4" />
              <span>3. I installed an app (AnyDesk, TeamViewer, or APK file)</span>
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300 pl-6 list-disc">
              <li>Immediately turn on <strong>Airplane Mode</strong> or shut off Wi-Fi and mobile data to break remote access.</li>
              <li>Uninstall the application immediately. Check device administrator permissions.</li>
              <li>Reset banking credentials using another uncompromised device.</li>
            </ul>
          </div>

        </div>

        {/* Disclaimer */}
        <div className="mt-6 pt-4 border-t border-white/10 text-[11px] text-slate-400">
          <p>
            Important: BoloSafe provides cyber guidance and scam identification. BoloSafe is an advisory assistant and cannot reverse transactions or directly file police complaints. Always contact official banking and government authorities directly.
          </p>
        </div>

      </div>
    </div>
  );
}
