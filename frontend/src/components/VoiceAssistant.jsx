import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send, Sparkles, Shield, AlertTriangle, ArrowRight, CornerDownLeft, RefreshCw } from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech';
import { askGeneralQuestion } from '../services/api';
import { getT, LANGUAGES } from '../utils/translations';
import RiskBadge from './RiskBadge';

export default function VoiceAssistant({ currentLanguage, onSwitchTab, onCheckMessageText }) {
  const t = getT(currentLanguage);
  const langObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];
  const { isListening, isSpeaking, transcript, setTranscript, startListening, stopListening, speak, stopSpeaking } = useSpeech(currentLanguage);

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: `Namaste! I am BoloSafe, your personal digital safety assistant. You can speak to me or type any question in ${langObj.native}. Ask me whether an SMS is fake, how to spot a UPI scam, or what to do if you suspect fraud.`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      aiStatus: 'BoloSafe Local & Cloud AI Guard'
    }
  ]);

  const sampleVoicePrompts = [
    { text: "Someone is asking for my OTP to verify my account. Should I give it?", label: "OTP Request" },
    { text: "Is this bank message genuine or a scam?", label: "Bank SMS Check" },
    { text: "Someone sent a QR code and asked me to scan it to receive money.", label: "QR Code Scam" },
    { text: "Got an SMS that my electricity will be cut tonight at 9:30 PM.", label: "Electricity Scam" }
  ];

  const handleMicToggle = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening((recognizedText) => {
        setInputQuery(recognizedText);
      });
    }
  };

  const handleSend = async (queryToSend) => {
    const query = queryToSend || inputQuery || transcript;
    if (!query || !query.trim()) return;

    const userMsg = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setTranscript('');
    setLoading(true);

    try {
      const response = await askGeneralQuestion(query, currentLanguage);
      const assistantMsg = {
        id: 'assistant-' + Date.now(),
        sender: 'assistant',
        text: response.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        aiStatus: response.status_message,
        isAiEnhanced: response.ai_enhanced
      };
      setMessages(prev => [...prev, assistantMsg]);
      // Speak out response
      speak(response.answer, currentLanguage);
    } catch (err) {
      const errorMsg = {
        id: 'assistant-err-' + Date.now(),
        sender: 'assistant',
        text: "I couldn't reach the backend server. Please make sure the backend is running at http://localhost:8000.",
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        aiStatus: "Offline Fallback"
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      
      {/* Hero Welcome Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-navy-900 to-navy-850 border border-white/10 p-6 sm:p-10 shadow-2xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-br from-cyan-500/15 via-blue-600/10 to-purple-600/15 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="space-y-3 text-center md:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Voice-First AI Security Shield</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Welcome to <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">BoloSafe</span>
            </h1>
            <p className="text-slate-300 text-sm sm:text-base max-w-lg leading-relaxed">
              Your personal AI-powered digital safety assistant. Ask questions naturally or speak out suspicious messages in your preferred language.
            </p>
          </div>

          {/* Quick Action Navigation Buttons */}
          <div className="grid grid-cols-2 gap-2.5 w-full md:w-auto">
            <button
              onClick={() => onSwitchTab('message')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Scan Message</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
            <button
              onClick={() => onSwitchTab('url')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Check Website</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
            <button
              onClick={() => onSwitchTab('upi')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>UPI Scam Guide</span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
            </button>
            <button
              onClick={() => onSwitchTab('dashboard')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>Scan History</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Conversation Window */}
      <div className="rounded-3xl bg-navy-900/90 border border-white/10 shadow-2xl flex flex-col h-[520px] overflow-hidden">
        
        {/* Assistant Header */}
        <div className="p-4 px-6 border-b border-white/10 bg-navy-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5" />
              {isListening && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-cyan-500"></span>
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">BoloSafe Voice Assistant</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                  {langObj.native}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {isListening ? "Listening to your voice..." : (isSpeaking ? "Speaking response..." : "Ready to assist you")}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isSpeaking && (
              <button
                onClick={stopSpeaking}
                className="p-2 rounded-xl bg-purple-500/20 text-purple-400 hover:bg-purple-500/30 text-xs font-semibold flex items-center gap-1.5 transition-all"
                title="Mute voice"
              >
                <VolumeX className="w-4 h-4" />
                <span className="text-[10px] hidden sm:inline">Mute</span>
              </button>
            )}
          </div>
        </div>

        {/* Message History Feed */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((m) => {
            const isMe = m.sender === 'user';
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} space-y-1`}
              >
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-gradient-to-r from-cyan-600 to-blue-600 text-white rounded-br-none shadow-md shadow-cyan-600/10'
                      : 'bg-navy-850 border border-white/10 text-slate-100 rounded-bl-none shadow-md'
                  }`}
                >
                  <p className="whitespace-pre-wrap">{m.text}</p>
                  
                  {/* Assistant controls & metadata */}
                  {!isMe && (
                    <div className="mt-3 pt-2 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
                      <span className="text-[10px] text-cyan-400 font-mono">
                        {m.aiStatus || "BoloSafe Engine"}
                      </span>
                      <button
                        onClick={() => speak(m.text, currentLanguage)}
                        className="hover:text-cyan-300 p-1 flex items-center gap-1 text-[11px] transition-colors"
                        title="Read aloud"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Listen</span>
                      </button>
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-slate-500 px-1">{m.timestamp}</span>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-center gap-2 p-3 rounded-2xl bg-navy-850/60 border border-white/5 w-fit text-slate-400 text-xs animate-pulse">
              <RefreshCw className="w-4 h-4 animate-spin text-cyan-400" />
              <span>Analyzing cybersecurity risk...</span>
            </div>
          )}
        </div>

        {/* Quick prompt suggestions */}
        <div className="px-4 py-2 bg-navy-950/40 border-t border-white/5 flex items-center gap-2 overflow-x-auto scrollbar-none text-xs">
          <span className="text-slate-500 whitespace-nowrap text-[11px]">Quick Scenarios:</span>
          {sampleVoicePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p.text)}
              className="px-3 py-1 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-[11px] whitespace-nowrap transition-colors"
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* Voice & Input Controls Bar */}
        <div className="p-4 bg-navy-950/80 border-t border-white/10">
          
          {/* Live speech feedback notification */}
          {isListening && (
            <div className="mb-3 p-2.5 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-0.5">
                  <div className="w-1 h-3 bg-cyan-400 animate-wave" />
                  <div className="w-1 h-5 bg-cyan-400 animate-wave delay-75" />
                  <div className="w-1 h-4 bg-cyan-400 animate-wave delay-150" />
                </div>
                <span className="text-xs text-cyan-300 font-medium">
                  {transcript || "Listening... speak now in " + langObj.native}
                </span>
              </div>
              <button
                onClick={stopListening}
                className="text-[11px] font-bold text-red-400 hover:text-red-300 px-2 py-0.5 rounded bg-red-500/20"
              >
                Done
              </button>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            {/* Prominent Microphone Button */}
            <button
              onClick={handleMicToggle}
              className={`p-3.5 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                isListening
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/30 scale-105 animate-pulse'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:scale-105'
              }`}
              title={isListening ? "Stop listening" : "Tap to speak in " + langObj.native}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Editable Text Input fallback */}
            <div className="relative flex-1">
              <input
                type="text"
                value={inputQuery || transcript}
                onChange={(e) => {
                  setInputQuery(e.target.value);
                  if (transcript) setTranscript('');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSend();
                }}
                placeholder={t.askAssistantPlaceholder}
                className="w-full py-3.5 pl-4 pr-12 rounded-2xl bg-navy-850/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || (!inputQuery && !transcript)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-xl text-cyan-400 hover:text-white hover:bg-cyan-500/20 disabled:opacity-40 transition-all"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
          
          <div className="mt-2 text-center">
            <span className="text-[11px] text-slate-500">
              💡 Tip: Click the microphone to speak naturally in {langObj.native}, or type and press Enter.
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
