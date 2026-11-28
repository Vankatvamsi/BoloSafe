import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import VoiceAssistant from './components/VoiceAssistant';
import MessageScanner from './components/MessageScanner';
import UrlScanner from './components/UrlScanner';
import UpiScamGuide from './components/UpiScamGuide';
import Dashboard from './components/Dashboard';
import LanguageSelector from './components/LanguageSelector';
import EmergencyGuidance from './components/EmergencyGuidance';
import { checkHealth } from './services/api';
import { getUserPreferences, saveUserPreferences } from './utils/storage';
import { getT } from './utils/translations';

export default function App() {
  const [activeTab, setActiveTab] = useState('assistant');
  const [currentLanguage, setCurrentLanguage] = useState(() => {
    return getUserPreferences().language || 'en';
  });
  const t = getT(currentLanguage);
  const [isLangModalOpen, setIsLangModalOpen] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const [backendHealth, setBackendHealth] = useState(null);

  useEffect(() => {
    checkHealth().then(data => {
      setBackendHealth(data);
    }).catch(err => {
      console.warn("Backend offline indicator:", err);
    });
  }, []);

  const handleLanguageChange = (langCode) => {
    setCurrentLanguage(langCode);
    saveUserPreferences({ ...getUserPreferences(), language: langCode });
  };

  return (
    <div className="min-h-screen flex flex-col bg-navy-950 text-slate-100 selection:bg-cyan-500 selection:text-white">
      
      {/* Top Navigation */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentLanguage={currentLanguage}
        onOpenLanguageModal={() => setIsLangModalOpen(true)}
        onOpenEmergency={() => setIsEmergencyModalOpen(true)}
      />

      {/* Backend Status Notification Strip if AI API key is not configured */}
      {backendHealth && !backendHealth.ai_key_configured && (
        <div className="bg-navy-900 border-b border-white/5 py-1 px-4 text-center text-[11px] text-slate-400">
          <span className="text-cyan-400 font-semibold">{t.engineBannerPrefix}</span> {t.engineBannerText}
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        {activeTab === 'assistant' && (
          <VoiceAssistant
            currentLanguage={currentLanguage}
            onSwitchTab={setActiveTab}
          />
        )}

        {activeTab === 'message' && (
          <MessageScanner
            currentLanguage={currentLanguage}
            onScanComplete={() => {}}
          />
        )}

        {activeTab === 'url' && (
          <UrlScanner
            currentLanguage={currentLanguage}
            onScanComplete={() => {}}
          />
        )}

        {activeTab === 'upi' && (
          <UpiScamGuide currentLanguage={currentLanguage} />
        )}

        {activeTab === 'dashboard' && (
          <Dashboard currentLanguage={currentLanguage} />
        )}
      </main>

      {/* Footer */}
      <Footer
        currentLanguage={currentLanguage}
        onOpenEmergency={() => setIsEmergencyModalOpen(true)}
      />

      {/* Language Selection Modal */}
      <LanguageSelector
        isOpen={isLangModalOpen}
        onClose={() => setIsLangModalOpen(false)}
        selectedLanguage={currentLanguage}
        onSelectLanguage={handleLanguageChange}
      />

      {/* Emergency Guidance Modal */}
      <EmergencyGuidance
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        currentLanguage={currentLanguage}
      />

    </div>
  );
}
