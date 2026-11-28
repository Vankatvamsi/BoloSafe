/**
 * useSpeech.js — BoloSafe Speech Hook
 *
 * Root-cause fixes applied:
 *
 * FIX 1 — AUDIO CONFLICT (PRIMARY STT FIX):
 *   SpeechRecognition.start() now fires BEFORE getUserMedia().
 *   Chrome's internal STT engine claims exclusive audio priority first.
 *   The Web Audio API visualizer then receives a SHARED copy of the same
 *   microphone track. Previously, getUserMedia ran first with custom
 *   constraints (echoCancellation, noiseSuppression, autoGainControl),
 *   leaving Chrome's STT engine with a secondary/processed audio clone
 *   that it could not transcribe reliably.
 *
 * FIX 2 — FRESH INSTANCE ON RESTART:
 *   onend now creates a brand-new SpeechRecognition instance instead of
 *   calling .start() on the already-ended instance. The old instance's
 *   onend handler is nulled before abort() so it cannot fire again.
 *
 * FIX 3 — STOPLISTENING SAFETY:
 *   stopListening() sets recognition.onend = null BEFORE calling .stop()
 *   so the restart loop cannot re-trigger after user manually stops.
 *
 * FIX 4 — LANGUAGE REF:
 *   currentLangRef always holds the latest selected language so restarts
 *   use the current language even after a language change.
 *
 * FIX 5 — VISIBLE ERROR REPORTING:
 *   network, language-not-supported, and all error codes are shown in UI.
 *   no-speech and aborted are non-fatal (let onend handle restart).
 *
 * FIX 6 — DEBUG LOGGING:
 *   Every recognition lifecycle event logs to browser console so you can
 *   verify what is firing by opening Chrome DevTools → Console.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { LANGUAGES } from '../utils/translations';

export function useSpeech(currentLanguage = 'en') {

  /* ── State ─────────────────────────────────────────────────── */
  // micState: 'idle' | 'listening' | 'stopped' | 'error'
  const [micState, setMicState]       = useState('idle');
  const [micError, setMicError]       = useState(null);
  const [isSpeaking, setIsSpeaking]   = useState(false);
  const [transcript, setTranscript]   = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported]       = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Web Audio API frequency bars (6 bands, 3-26px)
  const [audioFrequencies, setAudioFrequencies] = useState([3, 3, 3, 3, 3, 3]);
  const [audioVolume, setAudioVolume]           = useState(0);

  /* ── Refs ──────────────────────────────────────────────────── */
  const recognitionRef      = useRef(null);
  const shouldListenRef     = useRef(false);
  const restartTimerRef     = useRef(null);
  const onResultCallbackRef = useRef(null);
  const accumulatedFinalRef = useRef('');
  // Always holds the latest selected language code — safe to read in closures
  const currentLangRef      = useRef(currentLanguage);

  // Web Audio API
  const audioContextRef  = useRef(null);
  const analyserRef      = useRef(null);
  const mediaStreamRef   = useRef(null);
  const animFrameRef     = useRef(null);

  /* ── Derived ───────────────────────────────────────────────── */
  const isListening = micState === 'listening';

  /* ── Sync language ref ─────────────────────────────────────── */
  useEffect(() => {
    currentLangRef.current = currentLanguage;
  }, [currentLanguage]);

  /* ── Browser capability detection ─────────────────────────── */
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    setSpeechSupported(!!SR);

    if ('speechSynthesis' in window) {
      setTtsSupported(true);
      const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    return () => {
      _stopVisualizer();
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      _abortRecognition();
    };
  }, []); // eslint-disable-line

  /* ════════════════════════════════════════════════════════════
     INTERNAL HELPERS — plain functions (not useCallback) so they
     always read the latest ref values without stale closures.
  ═══════════════════════════════════════════════════════════════ */

  /** Abort the current recognition instance safely */
  function _abortRecognition() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend    = null; // prevent restart loop
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror  = null;
        recognitionRef.current.abort();
      } catch (_) { /* ignore */ }
      recognitionRef.current = null;
    }
  }

  /**
   * Build a brand-new SpeechRecognition instance with all event handlers.
   * Reads currentLangRef so it always uses the latest selected language.
   * Aborts & replaces any previously existing instance.
   */
  function _buildRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    // Cleanly terminate previous instance first
    _abortRecognition();

    const rec = new SR();
    rec.continuous     = true;   // FIX 1: keep alive; don't stop after silence
    rec.interimResults = true;   // show words as user speaks, not just on pause
    rec.maxAlternatives = 1;

    const langConfig = LANGUAGES.find(l => l.code === currentLangRef.current) || LANGUAGES[0];
    rec.lang = langConfig.bcp47;

    console.log(
      `[BoloSafe STT] 🔧 New instance — lang: ${rec.lang}`,
      `continuous: ${rec.continuous}`,
      `interimResults: ${rec.interimResults}`
    );

    /* ── Lifecycle events ───────────────────────────────────── */

    rec.onaudiostart = () => {
      console.log('[BoloSafe STT] 🎤 onaudiostart — Chrome captured audio stream');
    };

    rec.onsoundstart = () => {
      console.log('[BoloSafe STT] 🔊 onsoundstart — sound detected in audio');
    };

    rec.onspeechstart = () => {
      console.log('[BoloSafe STT] 🗣️  onspeechstart — SPEECH detected, STT processing...');
    };

    rec.onstart = () => {
      console.log('[BoloSafe STT] ✅ onstart — recognition engine running');
      setMicState('listening');
      setMicError(null);
    };

    /* ── The critical result handler ────────────────────────── */
    rec.onresult = (event) => {
      let interimText = '';

      // event.resultIndex is the index of the first NEW result this event
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text   = result[0].transcript;

        if (result.isFinal) {
          console.log(`[BoloSafe STT] ✅ FINAL[${i}]: "${text}" (confidence: ${(result[0].confidence * 100).toFixed(0)}%)`);
          // Append to accumulated finals with a space separator
          accumulatedFinalRef.current =
            (accumulatedFinalRef.current
              ? accumulatedFinalRef.current + ' '
              : '') + text.trim();
        } else {
          console.log(`[BoloSafe STT] 💬 INTERIM[${i}]: "${text}"`);
          interimText += text;
        }
      }

      // Combine finals + current interim for display
      const display = (
        accumulatedFinalRef.current +
        (interimText
          ? (accumulatedFinalRef.current ? ' ' : '') + interimText
          : '')
      ).trim();

      console.log('[BoloSafe STT] 📝 display text:', display);

      if (display) {
        setTranscript(display);
        // Push to whichever component registered as the result target
        onResultCallbackRef.current?.(display);
      }
    };

    rec.onspeechend = () => {
      console.log('[BoloSafe STT] ✋ onspeechend — user paused; still listening');
    };

    rec.onaudioend = () => {
      console.log('[BoloSafe STT] 🔇 onaudioend — audio stream ended');
    };

    /* ── Error handler ──────────────────────────────────────── */
    rec.onerror = (event) => {
      console.warn('[BoloSafe STT] ⚠️  onerror:', event.error, event.message || '');

      switch (event.error) {

        case 'no-speech':
          // Chrome fires this after ~8 s of silence with continuous=true.
          // NON-FATAL — let onend trigger a fresh restart.
          console.log('[BoloSafe STT] no-speech timeout — onend will restart');
          return;

        case 'aborted':
          // We triggered this ourselves (e.g., during restart). Non-fatal.
          return;

        case 'network':
          // Chrome's STT sends audio to Google's cloud servers.
          // If the network is blocked, transcription fails.
          console.error('[BoloSafe STT] ❌ NETWORK ERROR — cannot reach Google STT servers');
          setMicError(
            '⚠️ Network error: Chrome speech recognition sends audio to Google\'s servers. ' +
            'Your internet connection may be blocking this request. ' +
            'The microphone and waveform are working, but transcription needs internet access to function.'
          );
          // Keep shouldListen true — onend will restart and retry
          return;

        case 'not-allowed':
        case 'service-not-allowed':
          shouldListenRef.current = false;
          _stopVisualizer();
          setMicState('error');
          setMicError(
            'Microphone permission denied. Click the 🔒 icon in Chrome\'s address bar → ' +
            'allow microphone access → reload the page.'
          );
          return;

        case 'audio-capture':
          shouldListenRef.current = false;
          _stopVisualizer();
          setMicState('error');
          setMicError('No microphone found. Please connect a microphone and try again.');
          return;

        case 'language-not-supported':
          setMicError(
            `Speech recognition is not available for ${langConfig.native} in this browser. ` +
            'Switch to English (en-IN) for best compatibility.'
          );
          return;

        default:
          console.warn('[BoloSafe STT] Unknown error type:', event.error);
          setMicError(`Speech recognition notice: ${event.error}. Restarting…`);
          return;
      }
    };

    /* ── End handler — restart loop ─────────────────────────── */
    rec.onend = () => {
      console.log(
        '[BoloSafe STT] onend — shouldListen:', shouldListenRef.current,
        '| accumulated so far:', accumulatedFinalRef.current
      );

      if (!shouldListenRef.current) {
        // User stopped manually — clean up
        _stopVisualizer();
        setMicState('stopped');
        return;
      }

      // User wants to keep listening — restart with a fresh instance
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      restartTimerRef.current = setTimeout(() => {
        if (!shouldListenRef.current) return;

        console.log('[BoloSafe STT] 🔄 Restarting with fresh recognition instance...');
        const freshRec = _buildRecognition(); // FIX 2: always fresh instance
        if (!freshRec) return;

        recognitionRef.current = freshRec;
        try {
          freshRec.start();
        } catch (err) {
          if (err.name !== 'InvalidStateError') {
            console.warn('[BoloSafe STT] Restart start() error:', err.message);
          }
        }
      }, 300); // 300ms gives Chrome time to fully release audio resources
    };

    recognitionRef.current = rec;
    return rec;
  }

  /* ════════════════════════════════════════════════════════════
     WEB AUDIO API VISUALIZER (runs AFTER recognition starts)
  ═══════════════════════════════════════════════════════════════ */

  async function _startVisualizer() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        console.warn('[BoloSafe Viz] getUserMedia not available');
        return;
      }

      // getUserMedia runs AFTER recognition.start() — Chrome will
      // share the already-claimed mic stream. No audio conflict.
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') await ctx.resume();
      audioContextRef.current = ctx;

      const src      = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize               = 64;   // 32 frequency bins
      analyser.smoothingTimeConstant = 0.65; // smooth but responsive
      src.connect(analyser);
      // ⚠️ NOT connected to ctx.destination → no speaker feedback
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);

      const drawFrame = () => {
        if (!analyserRef.current || !shouldListenRef.current) {
          setAudioFrequencies([3, 3, 3, 3, 3, 3]);
          setAudioVolume(0);
          return;
        }

        analyserRef.current.getByteFrequencyData(data);

        // Map 32 bins into 6 vocal-band bars (bins 1-18 ≈ 150 Hz–3 kHz)
        const NUM_BARS = 6;
        const BIN_STEP = Math.max(1, Math.floor(18 / NUM_BARS));
        const bars     = [];
        let   energy   = 0;

        for (let b = 0; b < NUM_BARS; b++) {
          const start = 1 + b * BIN_STEP;
          let   sum   = 0;
          for (let k = 0; k < BIN_STEP; k++) sum += data[start + k] || 0;
          const avg = sum / BIN_STEP;
          energy += avg;
          // Noise floor ≈ 14; below that → flat bar (3 px)
          bars.push(avg < 14 ? 3 : Math.min(26, 4 + Math.round(((avg - 14) / 241) * 22)));
        }

        setAudioFrequencies(bars);
        setAudioVolume(Math.round((energy / (NUM_BARS * 255)) * 100));
        animFrameRef.current = requestAnimationFrame(drawFrame);
      };

      drawFrame();
      console.log('[BoloSafe Viz] ✅ Audio visualizer started');
    } catch (err) {
      console.warn('[BoloSafe Viz] getUserMedia error:', err.name, err.message);
      // Visualizer failure is non-fatal — STT can still function
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicState('error');
        setMicError('Microphone permission denied. Please allow mic access in Chrome and reload.');
      }
    }
  }

  function _stopVisualizer() {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      try { mediaStreamRef.current.getTracks().forEach(t => t.stop()); } catch (_) {}
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try { audioContextRef.current.close(); } catch (_) {}
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioFrequencies([3, 3, 3, 3, 3, 3]);
    setAudioVolume(0);
  }

  /* ════════════════════════════════════════════════════════════
     PUBLIC API
  ═══════════════════════════════════════════════════════════════ */

  /**
   * Start voice input.
   * ORDER: SpeechRecognition.start() → (200ms delay) → getUserMedia for visualizer
   */
  const startListening = useCallback((onResultCallback) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setMicState('error');
      setMicError(
        'Speech recognition is not supported in this browser. ' +
        'Please use Google Chrome or Microsoft Edge (Chromium).'
      );
      return;
    }

    // Reset state for new session
    shouldListenRef.current     = true;
    onResultCallbackRef.current = onResultCallback;
    accumulatedFinalRef.current = '';
    setTranscript('');
    setMicError(null);
    setMicState('listening');

    // ── STEP 1: Start SpeechRecognition FIRST ──
    // Chrome's STT engine claims audio input priority.
    const rec = _buildRecognition();
    if (!rec) return;

    try {
      rec.start();
      console.log('[BoloSafe STT] 🚀 recognition.start() called, lang:', rec.lang);
    } catch (err) {
      if (err.name !== 'InvalidStateError') {
        console.error('[BoloSafe STT] start() error:', err);
        setMicState('error');
        setMicError(err.message || 'Failed to start speech recognition');
        return;
      }
      console.log('[BoloSafe STT] Already running (InvalidStateError ignored)');
    }

    // ── STEP 2: Start visualizer 200 ms later ──
    // SpeechRecognition has had time to claim the mic; getUserMedia
    // will now receive a shared copy of the same audio track.
    setTimeout(() => {
      if (shouldListenRef.current) {
        _startVisualizer();
      }
    }, 200);

  }, []); // no deps — all state is in refs

  /** Stop voice input manually */
  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);

    // FIX 3: null onend BEFORE stop() so the restart loop cannot trigger
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch (_) {
        try { recognitionRef.current.abort(); } catch (__) {}
      }
      recognitionRef.current = null;
    }

    _stopVisualizer();
    setMicState('stopped');
  }, []);

  /** Text-to-speech playback */
  const speak = useCallback((text, langCode = currentLanguage) => {
    if (!('speechSynthesis' in window) || !text?.trim()) return;

    window.speechSynthesis.cancel();

    // Strip emojis and markdown for cleaner speech
    const clean = text
      .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
      .replace(/[*_#`~[\]]/g, '');

    const utt = new SpeechSynthesisUtterance(clean);
    const cfg = LANGUAGES.find(l => l.code === langCode) || LANGUAGES[0];
    utt.lang  = cfg.bcp47;

    const voices = window.speechSynthesis.getVoices();
    const match  = voices.find(v => v.lang === cfg.bcp47 || v.lang.startsWith(langCode));
    if (match) utt.voice = match;

    utt.rate    = 0.95;
    utt.pitch   = 1.0;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend   = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utt);
  }, [currentLanguage]);

  const stopSpeaking = useCallback(() => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  }, []);

  /* ── Public return ─────────────────────────────────────────── */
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
    availableVoices,
    startListening,
    stopListening,
    speak,
    stopSpeaking,
  };
}
