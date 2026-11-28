import React from 'react';
import { Shield, ExternalLink, Phone } from 'lucide-react';
import { getT } from '../utils/translations';

export default function Footer({ currentLanguage = 'en', onOpenEmergency }) {
  const t = getT(currentLanguage);

  return (
    <footer className="mt-20 border-t border-white/10 bg-navy-950 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">

          {/* Col 1: About */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2 text-white font-bold text-lg">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span>{t.appName}</span>
            </div>
            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-md">
              {t.footerDesc}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-2 text-xs">
              <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">
                🚀 {t.footerBadge1}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">
                🎙️ {t.footerBadge2}
              </span>
              <span className="px-2.5 py-1 rounded-md bg-white/5 border border-white/10 text-slate-300">
                🔒 {t.footerBadge3}
              </span>
            </div>
          </div>

          {/* Col 2: Official Portals */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">{t.footerPortalsTitle}</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a
                  href="https://cybercrime.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.footerPortal1}
                </a>
              </li>
              <li>
                <a
                  href="https://sancharsaathi.gov.in"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-cyan-400 flex items-center gap-1.5 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {t.footerPortal2}
                </a>
              </li>
              <li>
                <button
                  onClick={onOpenEmergency}
                  className="hover:text-red-400 text-red-400 font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {t.footerPortal3}
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Legal & Safety Notice */}
          <div className="space-y-3">
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider">{t.footerAdvisoryTitle}</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              {t.footerAdvisoryBody}
            </p>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {t.footerCopyright}</p>
          <div className="flex items-center gap-1 text-slate-400">
            <span>{t.footerQuote}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
