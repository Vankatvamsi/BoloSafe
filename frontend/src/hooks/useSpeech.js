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

  // Real-time audio analysis data (Web Audio API)
  // 6 discrete frequency bands from voice spectrum (~100Hz to ~3500Hz)
  // Idle/silent state = 3px flat line; Active speech = 3px to 26px
  const [audioFrequencies, setAudioFrequencies] = useState([3, 3, 3, 3, 3, 3]);
  const [audioVolume, setAudioVolume] = useState(0); // 0 to 100

  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const isStartingRef = useRef(false);
  const restartTimerRef = useRef(null);
  const onResultCallbackRef = useRef(null);
  const accumulatedFinalRef = useRef('');

  // Web Audio API refs for genuine microphone capture
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animationFrameRef = useRef(null);

  // Convenience boolean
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
      stopAudioVisualizer();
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

  // Web Audio API: Start capturing real microphone stream and measuring audio frequencies
  const startAudioVisualizer = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        console.warn('[useSpeech] getUserMedia not supported in this browser environment');
        return null;
      }

      // Request actual microphone stream
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return stream;

      const audioCtx = new AudioCtx();
      if (audioCtx.state === 'suspended') {
        await audioCtx.resume();
      }
      audioContextRef.current = audioCtx;

      const source = audioCtx.createMediaStreamSource(stream);
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 64; // Produces 32 frequency bins
      analyser.smoothingTimeConstant = 0.65; // Responsive to voice inflections
      source.connect(analyser);
      // NOTE: We deliberately do NOT connect to audioCtx.destination to prevent speaker feedback!
      analyserRef.current = analyser;

      const bufferLength = analyser.frequencyBinCount;
      const dataArray = new Uint8Array(bufferLength);

      const renderAudioBars = () => {
        if (!analyserRef.current || !shouldListenRef.current) {
          setAudioFrequencies([3, 3, 3, 3, 3, 3]);
          setAudioVolume(0);
          return;
        }

        analyserRef.current.getByteFrequencyData(dataArray);

        // Partition the 32 frequency bins into 6 distinct vocal bands
        // Typical speech fundamentals: ~120Hz - ~3000Hz reside in bins 1-18
        const bars = [];
        const numBars = 6;
        const binStep = Math.max(1, Math.floor(18 / numBars));

        let totalEnergy = 0;
        for (let b = 0; b < numBars; b++) {
          const startIndex = 1 + (b * binStep);
          let bandEnergy = 0;
          for (let k = 0; k < binStep; k++) {
            bandEnergy += dataArray[startIndex + k] || 0;
          }
          const avg = bandEnergy / binStep; // Value between 0 and 255
          totalEnergy += avg;

          // DETERMINISTIC NOISE FLOOR:
          // Ambient quiet room background noise registers at ~8-15.
          // When user is silent (below noise floor threshold of 14), bar is 3px (flat line).
          if (avg < 14) {
            bars.push(3); // Completely flat/idle bar
          } else {
            // User is speaking: dynamically scale height between 4px and 26px
            const normalized = (avg - 14) / (255 - 14);
            const height = 4 + Math.round(normalized * 22);
            bars.push(Math.min(26, height));
          }
        }

        const overallVolume = Math.round((totalEnergy / (numBars * 255)) * 100);
        setAudioVolume(overallVolume);
        setAudioFrequencies(bars);

        animationFrameRef.current = requestAnimationFrame(renderAudioBars);
      };

      renderAudioBars();
      return stream;
    } catch (err) {
      console.warn('[useSpeech] Audio Visualizer init notice:', err);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicState('error');
        setMicError('Microphone permission denied. Please allow microphone access in your browser settings.');
      }
      return null;
    }
  };

  // Stop real-time audio visualizer and release audio hardware
  const stopAudioVisualizer = () => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }

    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach(track => {
          track.stop();
        });
      } catch (e) {
        // ignore
      }
      mediaStreamRef.current = null;
    }

    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch (e) {
        // ignore
      }
      audioContextRef.current = null;
    }

    analyserRef.current = null;
    setAudioFrequencies([3, 3, 3, 3, 3, 3]);
    setAudioVolume(0);
  };

  // Initialize or reconfigure speech recognition instance
  const initRecognition = useCallback(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return null;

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

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        const chunk = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          accumulatedFinalRef.current += (accumulatedFinalRef.current ? ' ' : '') + chunk.trim();
        } else {
          currentInterim += chunk;
        }
      }

      const fullDisplay = (
        accumulatedFinalRef.current + 
        (currentInterim ? (accumulatedFinalRef.current ? ' ' : '') + currentInterim : '')
      ).trim();

      setTranscript(fullDisplay);

      // REAL-TIME TRANSCRIPT UPDATE:
      // Dispatch recognized speech on EVERY result event (interim & final)
      // so user sees words appearing immediately in the input box!
      if (onResultCallbackRef.current && fullDisplay) {
        onResultCallbackRef.current(fullDisplay);
      }
    };

    recognition.onerror = (event) => {
      console.warn('[useSpeech] Recognition event error:', event.error);

      // Non-fatal silence event: Chrome signals 'no-speech' if silent for ~2-3 seconds.
      // Do NOT kill session when user is pausing or thinking.
      if (event.error === 'no-speech' || event.error === 'aborted') {
        return;
      }

      // Fatal errors: mic permission or device missing
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        stopAudioVisualizer();
        setMicState('error');
        setMicError('Microphone permission denied. Please allow microphone access in your browser settings.');
        return;
      }

      if (event.error === 'audio-capture') {
        shouldListenRef.current = false;
        stopAudioVisualizer();
        setMicState('error');
        setMicError('No microphone detected. Please plug in or enable an audio input device.');
        return;
      }

      // Other browser notices
      setMicError(`Speech recognition notice: ${event.error}`);
    };

    recognition.onend = () => {
      isStartingRef.current = false;

      // If user still intends to listen, seamlessly restart recognition
      if (shouldListenRef.current) {
        if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
        restartTimerRef.current = setTimeout(() => {
          if (shouldListenRef.current && recognitionRef.current) {
            try {
              isStartingRef.current = true;
              recognitionRef.current.start();
            } catch (err) {
              isStartingRef.current = false;
              if (err.name !== 'InvalidStateError') {
                console.warn('[useSpeech] Restart notice:', err.message);
              }
            }
          }
        }, 120);
      } else {
        stopAudioVisualizer();
        setMicState('stopped');
      }
    };

    recognitionRef.current = recognition;
    return recognition;
  }, [currentLanguage]);

  // Start listening with selected language
  const startListening = useCallback(async (onResultCallback) => {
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

    // 1. Start real-time Web Audio API frequency analysis
    await startAudioVisualizer();

    // 2. Initialize and start Web Speech Recognition
    const recognition = initRecognition();
    if (!recognition) return;

    try {
      isStartingRef.current = true;
      recognition.start();
    } catch (err) {
      isStartingRef.current = false;
      if (err.name === 'InvalidStateError') {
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

    // Stop real-time audio analysis and release microphone hardware
    stopAudioVisualizer();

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
    audioFrequencies,
    audioVolume,
    speechSupported,
    ttsSupported,
    startListening,
    stopListening,
    speak,
    stopSpeaking
  };
}
