import React, { useState } from 'react';
import { Mic, MicOff, Volume2, VolumeX, Send, Sparkles, Shield, AlertTriangle, ArrowRight, CornerDownLeft, RefreshCw, AlertCircle, Info, Loader2 } from 'lucide-react';
import { useSpeech } from '../hooks/useSpeech';
import { askGeneralQuestion } from '../services/api';
import { getT, LANGUAGES } from '../utils/translations';
import RiskBadge from './RiskBadge';

export default function VoiceAssistant({ currentLanguage, onSwitchTab, onCheckMessageText }) {
  const t = getT(currentLanguage);
  const langObj = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];

  // sourceSpeechLanguage: the language the user SPEAKS into the mic.
  // Always defaults to 'auto' (Whisper auto-detect).
  // This is NEVER automatically set to currentLanguage (UI language).
  const [sourceSpeechLanguage, setSourceSpeechLanguage] = useState('auto');

  const { 
    micState, 
    micError,
    whisperStatus,
    isListening, 
    isProcessing,
    isSpeaking, 
    ttsError,
    transcript, 
    transcriptWarning,
    setTranscript,
    setTranscriptWarning,
    audioFrequencies,
    audioVolume,
    speechSupported, 
    startListening, 
    stopListening, 
    speak, 
    stopSpeaking 
  } = useSpeech(currentLanguage, { sourceSpeechLanguage });

  const welcomeByLang = {
    hi: `नमस्ते! मैं बोलोसेफ (BoloSafe) हूँ, आपका डिजिटल सुरक्षा सहायक। आप माइक से किसी भी भाषा में बोल सकते हैं या टाइप कर सकते हैं। मैं आपके लिए स्कैम की जांच ${langObj.native} में करूँगा।`,
    te: `నమస్తే! నేను బోలోసేఫ్ (BoloSafe), మీ డిజిటల్ భద్రతా సహాయకుడిని. మీరు మైక్ ద్వారా ఏ భాషలోనైనా మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు. నేను మీకు ${langObj.native} లో స్కామ్ విశ్లేషణ అందిస్తాను.`
  };

  const [inputQuery, setInputQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: welcomeByLang[currentLanguage] || `Namaste! I am BoloSafe, your personal digital safety assistant. You can speak to me or type any question in ${langObj.native}. Ask me whether an SMS is fake, how to spot a UPI scam, or what to do if you suspect fraud.`,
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
      // Clear previous query and transcript warning on new mic session
      setInputQuery('');
      setTranscript('');
      setTranscriptWarning(null);
      startListening((recognizedText) => {
        // recognizedText is ALWAYS English (Whisper translate output)
        setInputQuery(recognizedText);
      });
    }
  };

  const handleSend = async (queryToSend) => {
    const query = queryToSend || inputQuery || transcript;
    if (!query || !query.trim()) return;

    // Stop listening when submitting query
    if (isListening) {
      stopListening();
    }

    const userMsg = {
      id: 'user-' + Date.now(),
      sender: 'user',
      text: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputQuery('');
    setTranscript('');
    setTranscriptWarning(null);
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
              <span>{t.checkMessage}</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
            <button
              onClick={() => onSwitchTab('url')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>{t.checkWebsite}</span>
              <ArrowRight className="w-3.5 h-3.5 text-cyan-400" />
            </button>
            <button
              onClick={() => onSwitchTab('upi')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>{t.upiScams}</span>
              <ArrowRight className="w-3.5 h-3.5 text-purple-400" />
            </button>
            <button
              onClick={() => onSwitchTab('dashboard')}
              className="px-4 py-3 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 text-white text-xs font-semibold flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
            >
              <span>{t.dashboard}</span>
              <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Conversation Window */}
      <div className="rounded-3xl bg-navy-900/90 border border-white/10 shadow-2xl flex flex-col h-[540px] overflow-hidden">
        
        {/* Assistant Header */}
        <div className="p-4 px-6 border-b border-white/10 bg-navy-950/60 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md">
              <Shield className="w-5 h-5" />
              {isListening && (
                <span className="absolute -top-1 -right-1 flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-red-500"></span>
                </span>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-white text-sm">BoloSafe Voice Assistant</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10 text-slate-300">
                  {langObj.native}
                </span>

                {/* Explicit Microphone Status Badges */}
                {micState === 'listening' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-300 border border-red-500/40 flex items-center gap-1.5 animate-pulse">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                    <span>Listening</span>
                  </span>
                )}
                {micState === 'processing' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1">
                    <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    <span>Processing Speech</span>
                  </span>
                )}
                {micState === 'stopped' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-500/20 text-slate-300 border border-white/10">
                    Stopped
                  </span>
                )}
                {micState === 'error' && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1">
                    <AlertTriangle className="w-2.5 h-2.5" />
                    <span>Mic Notice</span>
                  </span>
                )}
              </div>
              
              <p className="text-[11px] text-slate-400">
                {micState === 'listening'
                  ? (audioVolume > 3 ? "Speech detected — transcribing in real time..." : "Microphone active — waiting for your voice in " + langObj.native)
                  : micState === 'processing'
                  ? "Transcribing your speech..."
                  : isSpeaking
                  ? "Speaking response in " + langObj.native
                  : "Ready to assist you in " + langObj.native}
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

        {/* Browser Recording Fallback Alert */}
        {!speechSupported && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-300">
            <Info className="w-4 h-4 shrink-0 text-amber-400" />
            <span>
              <strong>Microphone Notice:</strong> Audio recording is not supported in this browser. Please use Google Chrome, Microsoft Edge, or type your query in the input box below.
            </span>
          </div>
        )}

        {/* Whisper Backend Unavailable Notice */}
        {whisperStatus.available === false && micState !== 'error' && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5 text-xs text-amber-300">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400" />
            <span>
              <strong>Local Whisper Status:</strong> {whisperStatus.error || 'Local Whisper is loading or unavailable. Manual text input is ready.'}
            </span>
          </div>
        )}

        {/* Microphone Error Notice Banner */}
        {micState === 'error' && micError && (
          <div className="mx-6 mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/30 flex flex-wrap items-center justify-between gap-2.5 text-xs text-red-300">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
              <span>{micError}</span>
            </div>
            <button
              onClick={() => handleMicToggle()}
              className="text-[10px] font-bold px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 text-white shrink-0"
            >
              Retry Mic
            </button>
          </div>
        )}

        {/* Low-confidence translation warning — verify OTP/UPI/amounts */}
        {transcriptWarning && (
          <div className="mx-6 mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-200">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span>
              <strong>Translation confidence low —</strong> {transcriptWarning}
            </span>
          </div>
        )}

        {/* TTS voice unavailable notice */}
        {ttsError && (
          <div className="mx-6 mt-3 p-3 rounded-2xl bg-amber-500/10 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-200">
            <VolumeX className="w-4 h-4 shrink-0 text-amber-400 mt-0.5" />
            <span>{ttsError}</span>
          </div>
        )}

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
          
          {/* Live Mic Panel: Waveform + STT status + transcript preview */}
          {isListening && (
            <div className="mb-3 space-y-2">

              {/* Waveform row */}
              <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  
                  {/* Real Web Audio API waveform bars — driven by AnalyserNode.getByteFrequencyData() */}
                  <div 
                    className="flex items-center gap-1 h-7 px-2 py-1 bg-navy-950/70 rounded-lg border border-white/10 select-none"
                    title={audioVolume > 3 ? `Mic volume: ${audioVolume}%` : "Silent — waiting for voice"}
                  >
                    {audioFrequencies.map((barHeight, idx) => (
                      <div
                        key={idx}
                        style={{ 
                          height: `${barHeight}px`,
                          transition: 'height 45ms cubic-bezier(0.2, 0.8, 0.4, 1)'
                        }}
                        className={`w-1 rounded-full transition-colors duration-150 ${
                          audioVolume > 3 
                            ? 'bg-gradient-to-t from-cyan-500 to-cyan-300 shadow-sm shadow-cyan-400/50' 
                            : 'bg-slate-600/70'
                        }`}
                      />
                    ))}
                  </div>

                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-red-400 animate-pulse">
                        ● REC
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {audioVolume > 3
                          ? `Voice detected (Vol: ${audioVolume}%) — click Stop Recording when done`
                          : `Recording — silent (Vol: ${audioVolume}%)`}
                      </span>
                    </div>
                    <span className="text-xs text-cyan-200 font-medium">
                      {transcript
                        ? `"${transcript}"`
                        : `Speak now in ${langObj.native}…`}
                    </span>
                  </div>
                </div>

                <button
                  onClick={stopListening}
                  className="text-xs font-bold text-white px-3.5 py-1.5 rounded-lg bg-red-500 hover:bg-red-400 shadow-md shadow-red-500/20 transition-all shrink-0"
                >
                  Stop Recording
                </button>
              </div>
            </div>
          )}

          {/* Local Whisper Processing Indicator */}
          {isProcessing && (
            <div className="mb-3 p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center gap-2.5 text-xs text-cyan-200">
              <Loader2 className="w-4 h-4 animate-spin text-cyan-400 shrink-0" />
              <span>Transcribing speech to English via local Whisper…</span>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            {/* Microphone button */}
            <button
              onClick={handleMicToggle}
              className={`p-3.5 rounded-2xl flex items-center justify-center transition-all duration-300 ${
                isListening
                  ? 'bg-red-500 text-white shadow-lg shadow-red-500/40 scale-105 animate-pulse'
                  : 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:scale-105'
              }`}
              title={isListening ? "Stop listening" : "Tap to speak (auto-detected language)"}
            >
              {isListening ? <MicOff className="w-5 h-5 text-white" /> : <Mic className="w-5 h-5" />}
            </button>

            {/* Text input — displays English transcript from Whisper */}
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
                placeholder={isListening
                  ? `Recording… English transcript will appear here when you stop`
                  : t.askAssistantPlaceholder}
                className="w-full py-3.5 pl-4 pr-12 rounded-2xl bg-navy-850/80 border border-white/10 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
              />
              <button
                onClick={() => handleSend()}
                disabled={loading || (!inputQuery && !transcript)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-2 rounded-xl text-cyan-400 hover:text-white hover:bg-cyan-500/20 disabled:opacity-40 transition-all"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Speech Language Selector */}
          <div className="mt-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-[11px] text-slate-400">
              <span>🎙️ Speak in:</span>
              <select
                value={sourceSpeechLanguage}
                onChange={(e) => setSourceSpeechLanguage(e.target.value)}
                disabled={isListening || isProcessing}
                className="bg-navy-850/80 border border-white/10 text-slate-200 text-[11px] rounded-lg px-2 py-1 focus:outline-none focus:border-cyan-500 disabled:opacity-50"
                title="Select the language you will speak. Whisper will translate it to English."
              >
                <option value="auto">Auto-detect</option>
                <option value="en">English</option>
                <option value="hi">Hindi (हिन्दी)</option>
                <option value="te">Telugu (తెలుగు)</option>
                <option value="ta">Tamil (தமிழ்)</option>
                <option value="kn">Kannada (ಕನ್ನಡ)</option>
                <option value="bn">Bengali (বাংলা)</option>
                <option value="mr">Marathi (मराठी)</option>
                <option value="gu">Gujarati (ગુજરાતી)</option>
                <option value="ml">Malayalam (മലയാളം)</option>
                <option value="pa">Punjabi (ਪੰਜਾਬੀ)</option>
              </select>
              <span className="text-slate-500">→ English text in box</span>
            </div>
            <span className="text-[11px] text-slate-500">
              AI response in {langObj.native}
            </span>
          </div>


        </div>

      </div>

    </div>
  );
}
