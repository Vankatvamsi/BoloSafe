import React from 'react';
import { Shield, Mic, MessageSquare, Globe, AlertOctagon, LayoutDashboard, PhoneCall, Languages } from 'lucide-react';
import { LANGUAGES, getT } from '../utils/translations';

export default function Navbar({ activeTab, setActiveTab, currentLanguage, onOpenLanguageModal, onOpenEmergency }) {
  const t = getT(currentLanguage);
  const currentLangObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];

  const navItems = [
    { id: 'assistant', label: t.talkToBoloSafe, icon: Mic },
    { id: 'message', label: t.checkMessage, icon: MessageSquare },
    { id: 'url', label: t.checkWebsite, icon: Globe },
    { id: 'upi', label: t.upiScams, icon: AlertOctagon },
    { id: 'dashboard', label: t.dashboard, icon: LayoutDashboard },
  ];

  return (
    <header className="sticky top-0 z-40 bg-navy-950/85 backdrop-blur-md border-b border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand Logo & Tagline */}
          <div 
            onClick={() => setActiveTab('assistant')}
            className="flex items-center gap-3.5 cursor-pointer group select-none"
          >
            <div className="relative p-2.5 rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 group-hover:shadow-cyan-500/40 transition-all duration-300">
              <Shield className="w-7 h-7" />
              <div className="absolute -bottom-1 -right-1 w-3.5 h-3.5 bg-emerald-400 rounded-full border-2 border-navy-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-100 to-cyan-300 bg-clip-text text-transparent">
                  {t.appName}
                </span>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-cyan-500/10 text-cyan-400 border border-cyan-500/30">
                  {t.aiShieldBadge}
                </span>
              </div>
              <p className="text-xs text-slate-400 hidden sm:block">
                {t.tagline}
              </p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1.5 bg-navy-900/80 p-1.5 rounded-2xl border border-white/5">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                      : 'text-slate-300 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Actions: Language Selector & Emergency Button */}
          <div className="flex items-center gap-2.5">
            {/* Language Pill */}
            <button
              onClick={onOpenLanguageModal}
              className="flex items-center gap-2 px-3 py-2 rounded-xl bg-navy-900 hover:bg-navy-850 border border-white/10 text-slate-200 text-xs font-medium hover:border-cyan-500/50 transition-all duration-200"
              title={t.changeLanguageTitle}
            >
              <Languages className="w-4 h-4 text-cyan-400" />
              <span className="font-semibold">{currentLangObj.native}</span>
              <span className="text-slate-400 text-[11px] hidden sm:inline">({currentLangObj.name})</span>
            </button>

            {/* Emergency 1930 Helpline Button */}
            <button
              onClick={onOpenEmergency}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-xs font-bold shadow-lg shadow-red-500/10 hover:shadow-red-500/20 transition-all duration-200"
              title={t.helplineTitle}
            >
              <PhoneCall className="w-4 h-4 text-red-400 animate-bounce" />
              <span className="hidden sm:inline">{t.helplineLabel}</span>
              <span className="bg-red-500 text-white px-1.5 py-0.5 rounded text-[10px]">1930</span>
            </button>
          </div>
        </div>

        {/* Mobile Navigation bar */}
        <div className="flex lg:hidden overflow-x-auto py-2.5 gap-2 border-t border-white/5 scrollbar-none">
          {navItems.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  isActive
                    ? 'bg-cyan-500 text-navy-950 font-bold'
                    : 'text-slate-300 bg-navy-900'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

      </div>
    </header>
  );
}
