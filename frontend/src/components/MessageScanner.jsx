import React, { useState } from 'react';
import { MessageSquare, Mic, MicOff, Search, AlertCircle, CheckCircle2, ShieldAlert, Sparkles, Volume2, Copy, Check, RefreshCw } from 'lucide-react';
import { analyzeMessage } from '../services/api';
import { useSpeech } from '../hooks/useSpeech';
import { saveScanResult } from '../utils/storage';
import { getT, LANGUAGES } from '../utils/translations';
import RiskBadge from './RiskBadge';

export default function MessageScanner({ currentLanguage, onScanComplete }) {
  const t = getT(currentLanguage);
  const langObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];
  const { isListening, startListening, stopListening, speak } = useSpeech(currentLanguage);

  const [messageText, setMessageText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  // Hackathon demo test scenarios
  const DEMO_SCENARIOS = [
    {
      title: "Scenario 1: Fake KYC Panic",
      badge: "High Risk",
      text: "Dear Customer, Your SBI Bank account will be blocked today within 24 hours. Complete your KYC immediately using this link: http://bit.ly/sbi-kyc-verify"
    },
    {
      title: "Scenario 2: OTP Theft Attempt",
      badge: "High Risk",
      text: "Dear User, Your bank representative needs your 6-digit OTP to verify your recent transaction and unlock your account. Please share it urgently."
    },
    {
      title: "Scenario 3: Fraudulent UPI Refund",
      badge: "High Risk",
      text: "Congratulations! Your cashback refund of Rs 5,000 has been approved. Approve this UPI collect request and enter your UPI PIN to receive money in bank."
    },
    {
      title: "Scenario 4: Fake Electricity Cut",
      badge: "High Risk",
      text: "Urgent Notice: Electricity power will be disconnected tonight at 9:30 PM due to unpaid bill. Immediately contact Electricity Officer on 9876543210."
    },
    {
      title: "Scenario 5: Legitimate Transaction Alert",
      badge: "Low Risk",
      text: "Your SBI A/c XX1234 was credited with INR 2,500.00 on 28-Nov-26 by UPI/Transfer. Available balance: INR 18,450.00. -SBI"
    }
  ];

  const handleScan = async (overrideText) => {
    const textToScan = overrideText || messageText;
    if (!textToScan || !textToScan.trim()) return;

    setLoading(true);
    try {
      const data = await analyzeMessage(textToScan, currentLanguage);
      setResult(data);
      // Save in history
      saveScanResult({ ...data, type: 'message' });
      if (onScanComplete) onScanComplete();
    } catch (err) {
      alert("Error scanning message: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((text) => {
        setMessageText(prev => prev ? prev + ' ' + text : text);
      });
    }
  };

  const handleCopySummary = () => {
    if (!result) return;
    const text = `BoloSafe Scan Result:\nRisk: ${result.risk_level} (${result.risk_score}/100)\nSummary: ${result.summary}\nWarnings: ${result.warning_signs.map(w => w.indicator).join(', ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold mb-2">
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Cyber Threat Detection Engine</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Suspicious Message Scanner
            </h2>
            <p className="text-slate-400 text-xs sm:text-sm mt-1">
              Paste or speak any SMS, WhatsApp alert, bank notice, or UPI message to detect fraud indicators.
            </p>
          </div>
        </div>

        {/* Preset Hackathon Test Scenarios */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center gap-2 mb-3 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-300">Try Sample Hackathon Scenarios:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {DEMO_SCENARIOS.map((sc, i) => (
              <button
                key={i}
                onClick={() => {
                  setMessageText(sc.text);
                  handleScan(sc.text);
                }}
                className="p-3 rounded-xl bg-navy-850/80 hover:bg-navy-800 border border-white/5 hover:border-cyan-500/30 text-left transition-all group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {sc.title}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    sc.badge === 'High Risk' ? 'bg-red-500/20 text-red-400' : 'bg-emerald-500/20 text-emerald-400'
                  }`}>
                    {sc.badge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                  {sc.text}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input Form */}
      <div className="p-6 rounded-3xl bg-navy-900 border border-white/10 shadow-xl space-y-4">
        <div className="relative">
          <textarea
            rows={4}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder={t.pasteMessagePlaceholder}
            className="w-full p-4 rounded-2xl bg-navy-850 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 leading-relaxed transition-colors"
          />
          <div className="absolute right-3 bottom-3 flex items-center gap-2">
            <button
              onClick={handleMicToggle}
              className={`p-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all ${
                isListening
                  ? 'bg-red-500 text-white animate-pulse'
                  : 'bg-navy-800 hover:bg-navy-700 text-slate-300 border border-white/10'
              }`}
              title="Speak message"
            >
              {isListening ? <MicOff className="w-4 h-4 text-white" /> : <Mic className="w-4 h-4 text-cyan-400" />}
              <span className="hidden sm:inline">{isListening ? "Listening..." : "Speak Message"}</span>
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-xs text-slate-400">
            {messageText.length} characters • Analyzed in {langObj.native}
          </span>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            {messageText && (
              <button
                onClick={() => { setMessageText(''); setResult(null); }}
                className="px-4 py-2.5 rounded-xl text-xs text-slate-400 hover:text-white hover:bg-white/5 transition-colors"
              >
                Clear
              </button>
            )}
            <button
              onClick={() => handleScan()}
              disabled={loading || !messageText.trim()}
              className="flex-1 sm:flex-initial px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/20 disabled:opacity-40 transition-all hover:scale-[1.02]"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning...</span>
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  <span>Analyze Message</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Analysis Result Display */}
      {result && (
        <div className="p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl space-y-6 animate-slide-up">
          
          {/* Top Result Banner */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Threat Assessment Verdict
              </span>
              <div className="flex items-center gap-3">
                <RiskBadge level={result.risk_level} score={result.risk_score} />
                <span className="text-xs text-slate-400 font-mono">
                  {result.ai_status_message}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => speak(result.summary, currentLanguage)}
                className="px-3 py-1.5 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
                title="Speak explanation"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>Listen in {langObj.native}</span>
              </button>
              <button
                onClick={handleCopySummary}
                className="px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 border border-white/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied" : "Copy"}</span>
              </button>
            </div>
          </div>

          {/* Simple Explanation */}
          <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Plain Language Explanation
            </h4>
            <p className="text-slate-200 text-sm leading-relaxed">
              {result.summary}
            </p>
          </div>

          {/* Warning Signs Breakdown */}
          {result.warning_signs && result.warning_signs.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Detected Warning Signs ({result.warning_signs.length})</span>
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {result.warning_signs.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-navy-850/60 border border-white/5 flex items-start gap-3"
                  >
                    <div className={`mt-0.5 w-2 h-2 rounded-full ${
                      w.severity === 'Critical' ? 'bg-red-400 animate-ping' : (w.severity === 'High' ? 'bg-amber-400' : 'bg-cyan-400')
                    }`} />
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{w.indicator}</span>
                        <span className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                          w.severity === 'Critical' ? 'bg-red-500/20 text-red-300' : (w.severity === 'High' ? 'bg-amber-500/20 text-amber-300' : 'bg-blue-500/20 text-blue-300')
                        }`}>
                          {w.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {w.explanation}
                      </p>
                      {w.evidence && (
                        <p className="text-[11px] font-mono text-cyan-400/80 bg-navy-950/60 px-2 py-0.5 rounded w-fit">
                          Matched Trigger: "{w.evidence}"
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recommended Next Steps */}
          {result.recommended_actions && result.recommended_actions.length > 0 && (
            <div className="p-4 sm:p-5 rounded-2xl bg-cyan-950/20 border border-cyan-500/20 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Recommended Actions Right Now</span>
              </h4>
              <ul className="space-y-2">
                {result.recommended_actions.map((act, i) => (
                  <li key={i} className="text-xs sm:text-sm text-slate-200 flex items-start gap-2">
                    <span className="text-cyan-400 font-bold">•</span>
                    <span>{act}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      )}

    </div>
  );
}
