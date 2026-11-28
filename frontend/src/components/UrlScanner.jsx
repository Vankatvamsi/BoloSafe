import React, { useState } from 'react';
import { Globe, Search, AlertCircle, ShieldAlert, CheckCircle2, ExternalLink, Sparkles, Volume2, Info, RefreshCw } from 'lucide-react';
import { analyzeUrl } from '../services/api';
import { useSpeech } from '../hooks/useSpeech';
import { saveScanResult } from '../utils/storage';
import { getT, LANGUAGES } from '../utils/translations';
import RiskBadge from './RiskBadge';

export default function UrlScanner({ currentLanguage, onScanComplete }) {
  const t = getT(currentLanguage);
  const langObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];
  const { speak } = useSpeech(currentLanguage);

  const [urlInput, setUrlInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const DEMO_URLS = [
    {
      title: "Lookalike SBI Phishing",
      url: "http://sbi-kyc-verification.xyz/login.php?update=pan",
      badge: "High Risk"
    },
    {
      title: "Raw IP Host Scam",
      url: "http://192.168.1.100/paytm-cashback/claim.php",
      badge: "High Risk"
    },
    {
      title: "URL Shortener Mask",
      url: "https://bit.ly/3xPanCardUpdate",
      badge: "Suspicious"
    },
    {
      title: "Legitimate Bank Domain",
      url: "https://www.onlinesbi.sbi",
      badge: "Low Risk"
    }
  ];

  const handleScan = async (overrideUrl) => {
    const target = overrideUrl || urlInput;
    if (!target || !target.trim()) return;

    setLoading(true);
    try {
      const data = await analyzeUrl(target, currentLanguage);
      setResult(data);
      saveScanResult({ ...data, type: 'url' });
      if (onScanComplete) onScanComplete();
    } catch (err) {
      alert("Error analyzing URL: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Header Banner */}
      <div className="p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/30 text-blue-400 text-xs font-semibold mb-2">
            <Globe className="w-3.5 h-3.5" />
            <span>Domain & URL Security Inspector</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Suspicious URL & Website Scanner
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-1">
            Check website links for deceptive domains, typosquatting lookalikes, raw IP hosts, and phishing parameters.
          </p>
        </div>

        {/* Demo Samples */}
        <div className="mt-6 pt-6 border-t border-white/10">
          <div className="flex items-center gap-2 mb-3 text-xs text-slate-400">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="font-semibold text-slate-300">Try Phishing Test Links:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {DEMO_URLS.map((u, i) => (
              <button
                key={i}
                onClick={() => {
                  setUrlInput(u.url);
                  handleScan(u.url);
                }}
                className="p-3 rounded-xl bg-navy-850/80 hover:bg-navy-800 border border-white/5 hover:border-cyan-500/30 text-left transition-all group"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {u.title}
                  </span>
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    u.badge === 'High Risk' ? 'bg-red-500/20 text-red-400' : (u.badge === 'Suspicious' ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/20 text-emerald-400')
                  }`}>
                    {u.badge}
                  </span>
                </div>
                <p className="text-[11px] font-mono text-slate-400 mt-1 truncate">
                  {u.url}
                </p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Input Box */}
      <div className="p-6 rounded-3xl bg-navy-900 border border-white/10 shadow-xl space-y-4">
        <div className="relative">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder={t.pasteUrlPlaceholder}
            className="w-full py-4 pl-4 pr-32 rounded-2xl bg-navy-850 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
          />
          <button
            onClick={() => handleScan()}
            disabled={loading || !urlInput.trim()}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md shadow-cyan-500/20 disabled:opacity-40 transition-all hover:scale-105"
          >
            {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            <span>Analyze</span>
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-amber-400/90 bg-amber-500/10 border border-amber-500/20 p-3 rounded-xl">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Safety Guarantee Notice: We NEVER visit or open suspicious links. BoloSafe performs non-intrusive structural inspection safely inside the sandbox.
          </span>
        </div>
      </div>

      {/* URL Scan Result */}
      {result && (
        <div className="p-6 sm:p-8 rounded-3xl bg-navy-900 border border-white/10 shadow-2xl space-y-6 animate-slide-up">
          
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-6 border-b border-white/10">
            <div className="space-y-1">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                URL Threat Assessment
              </span>
              <div className="flex items-center gap-3">
                <RiskBadge level={result.risk_level} score={result.risk_score} />
                <span className="text-xs text-slate-400 font-mono">
                  {result.ai_status_message}
                </span>
              </div>
            </div>

            <button
              onClick={() => speak(result.summary, currentLanguage)}
              className="px-3.5 py-2 rounded-xl bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Listen Summary</span>
            </button>
          </div>

          <div className="p-4 rounded-2xl bg-navy-850 border border-white/5 space-y-1.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400">
              Verdict & Explanation
            </h4>
            <p className="text-slate-200 text-sm leading-relaxed">
              {result.summary}
            </p>
          </div>

          {/* Warning Signs */}
          {result.warning_signs && result.warning_signs.length > 0 && (
            <div className="space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-400" />
                <span>Domain Threat Indicators ({result.warning_signs.length})</span>
              </h4>
              <div className="grid grid-cols-1 gap-2.5">
                {result.warning_signs.map((w, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-xl bg-navy-850/60 border border-white/5 flex items-start gap-3"
                  >
                    <div className="mt-1 w-2 h-2 rounded-full bg-red-400" />
                    <div className="space-y-1 flex-1">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-white">{w.indicator}</span>
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-red-500/20 text-red-300">
                          {w.severity}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {w.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Golden Rules & HTTPS Education */}
          <div className="p-4 sm:p-5 rounded-2xl bg-navy-850 border border-cyan-500/20 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-300">
              Critical Cybersecurity Fact: HTTPS ≠ Safe
            </h4>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>An HTTPS padlock only proves encryption between your browser and the website, NOT that the website owner is genuine. Scammers routinely obtain free SSL certificates.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-cyan-400 font-bold">•</span>
                <span>Official Indian Government websites end strictly in <code className="text-cyan-300 font-mono">.gov.in</code> or <code className="text-cyan-300 font-mono">.nic.in</code>.</span>
              </li>
            </ul>
          </div>

        </div>
      )}

    </div>
  );
}
