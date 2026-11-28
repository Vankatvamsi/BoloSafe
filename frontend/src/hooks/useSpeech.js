import { useState, useEffect, useRef, useCallback } from 'react';
import { LANGUAGES } from '../utils/translations';

export function useSpeech(currentLanguage = 'en') {
  // Mic states: 'idle' | 'listening' | 'processing' | 'stopped' | 'error'
  const [micState, setMicState] = useState('idle');
  const [micError, setMicError] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const isStartingRef = useRef(false);
  const restartTimerRef = useRef(null);
  const onResultCallbackRef = useRef(null);
  const accumulatedFinalRef = useRef('');

  // Convenience boolean for backward compatibility
  const isListening = micState === 'listening' || micState === 'processing';

  // Check Web Speech API capabilities
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      setSpeechSupported(true);
    } else {
      setSpeechSupported(false);
    }

    if ('speechSynthesis' in window) {
      setTtsSupported(true);
      const updateVoices = () => {
        const voices = window.speechSynthesis.getVoices();
        setAvailableVoices(voices);
      };
      updateVoices();
      window.speechSynthesis.onvoiceschanged = updateVoices;
    } else {
      setTtsSupported(false);
    }

    return () => {
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    };
  }, []);

  // Initialize or reconfigure speech recognition instance
  const initRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

    // Clean up existing instance if needed
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch (e) {
        // ignore
      }
    }

    const recognition = new SpeechRecognition();
    // CRITICAL: continuous = true prevents browser from auto-stopping after 2 seconds of silence!
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    const langConfig = LANGUAGES.find(l => l.code === currentLanguage) || LANGUAGES[0];
    recognition.lang = langConfig.bcp47;

    recognition.onstart = () => {
      isStartingRef.current = false;
      setMicState('listening');
      setMicError(null);
    };

    recognition.onresult = (event) => {
      let currentInterim = '';
      let hasNewFinal = false;

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          accumulatedFinalRef.current += (accumulatedFinalRef.current ? ' ' : '') + chunk.trim();
          hasNewFinal = true;
        } else {
          currentInterim += chunk;
        }
      }

      const fullDisplay = accumulatedFinalRef.current + (currentInterim ? (accumulatedFinalRef.current ? ' ' : '') + currentInterim : '');
      setTranscript(fullDisplay);

      if (hasNewFinal && onResultCallbackRef.current) {
        setMicState('processing');
        onResultCallbackRef.current(accumulatedFinalRef.current);
        // Switch back to listening
        setTimeout(() => {
          if (shouldListenRef.current) {
            setMicState('listening');
          }
        }, 300);
      }
    };

    recognition.onerror = (event) => {
      console.warn('[useSpeech] Recognition event error:', event.error);

      // Handle silence ('no-speech') gracefully:
      // Chrome fires 'no-speech' if the user pauses or doesn't speak in the first 2-3 seconds.
      // This is NOT a fatal error; do NOT stop listening!
      if (event.error === 'no-speech') {
        // Remain in listening state
        return;
      }

      // Handle harmless network glitch or duplicate start
      if (event.error === 'aborted') {
        return;
      }

      // Fatal errors: mic access denied, hardware missing, or permission revoked
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        setMicState('error');
        setMicError('Microphone permission denied. Please allow microphone access in your browser settings.');
        return;
      }

      if (event.error === 'audio-capture') {
        shouldListenRef.current = false;
        setMicState('error');
        setMicError('No microphone detected. Please plug in or enable an audio input device.');
        return;
      }

      // Other browser errors
      setMicError(`Speech recognition notice: ${event.error}`);
    };

    recognition.onend = () => {
      isStartingRef.current = false;

      // If user still wants to listen, seamlessly restart recognition (handles Chrome's natural audio frame limits)
      if (shouldListenRef.current) {
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (shouldListenRef.current && recognitionRef.current) {
            try {
              isStartingRef.current = true;
              recognitionRef.current.start();
            } catch (err) {
              isStartingRef.current = false;
              // If already active or recovering, retry once
              if (err.name !== 'InvalidStateError') {
                console.warn('[useSpeech] Restart notice:', err.message);
              }
            }
          }
        }, 120);
      } else {
        setMicState('stopped');
      }
    };

    recognitionRef.current = recognition;
    return recognition;
  }, [currentLanguage]);

  // Start listening with selected language
  const startListening = useCallback((onResultCallback) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setMicState('error');
      setMicError("Speech recognition is not supported in this browser. Please use Chrome, Edge, or use text input.");
      return;
    }

    // Set user intent to active
    shouldListenRef.current = true;
    onResultCallbackRef.current = onResultCallback;
    accumulatedFinalRef.current = '';
    setTranscript('');
    setMicError(null);
    setMicState('listening');

    const recognition = initRecognition();
    if (!recognition) return;

    try {
      isStartingRef.current = true;
      recognition.start();
    } catch (err) {
      isStartingRef.current = false;
      if (err.name === 'InvalidStateError') {
        // Instance was already running
        console.log('[useSpeech] Recognition already running');
      } else {
        console.error('[useSpeech] Error starting speech recognition:', err);
        setMicState('error');
        setMicError(err.message || 'Failed to start microphone');
      }
    }
  }, [initRecognition]);

  // Stop listening manually
  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    isStartingRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        try {
          recognitionRef.current.abort();
        } catch (e) {
          // ignore
        }
      }
    }
    setMicState('stopped');
  }, []);

  // Text to speech playback
  const speak = useCallback((text, langCode = currentLanguage) => {
    if (!('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel(); // Stop any active speech

    if (!text || text.trim() === '') return;

    // Clean emojis and markdown symbols for smoother speech synthesis
    const cleanText = text
      .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
      .replace(/[*_#`~[\]]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    const langConfig = LANGUAGES.find(l => l.code === langCode) || LANGUAGES[0];
    utterance.lang = langConfig.bcp47;

    // Pick best matching voice
    const voices = window.speechSynthesis.getVoices();
    const matchingVoice = voices.find(v => v.lang === langConfig.bcp47 || v.lang.startsWith(langCode));
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }

    utterance.rate = 0.95; // Slightly slower for elderly/clear understanding
    utterance.pitch = 1.0;

    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }, [currentLanguage]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  return {
    micState,
    micError,
    isListening,
    isSpeaking,
    transcript,
    setTranscript,
    speechSupported,
    ttsSupported,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
}
