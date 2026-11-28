/**
 * useSpeech.js — BoloSafe Dual-Mode Speech Hook
 *
 * Architecture:
 *   Mode 1: Browser Web Speech API (fast, streaming interim results, requires Google STT network)
 *   Mode 2: Local Whisper Backend (MediaRecorder -> WAV -> POST /api/transcribe -> faster-whisper)
 *
 * Key Reliability Fixes:
 *   1. NO INFINITE RESTART LOOP ON NETWORK ERROR:
 *      When Chrome's SpeechRecognition fires `onerror: network`, we immediately abort
 *      the browser recognition loop (never endlessly restarting on `onend`).
 *      In 'auto' mode, it automatically falls back to Local Whisper recording.
 *      In 'browser' mode (or if backend Whisper is unavailable), it stops cleanly
 *      with `micState = 'error'` and provides manual Retry / Switch options.
 *   2. REAL WEB AUDIO API WAVEFORM:
 *      Both modes drive `audioFrequencies` and `audioVolume` from `AnalyserNode.getByteFrequencyData()`
 *      connected to the genuine microphone MediaStream. Silent = flat 3px bars.
 *   3. CLEANUP & RESOURCE RELEASE:
 *      Stopping the mic always stops MediaStream tracks, closes AudioContext, cancels
 *      animation frames, and clears timers.
 *   4. LANGUAGE SUPPORT:
 *      Uses valid BCP-47 codes for Web Speech API and ISO 639-1 for Whisper.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { LANGUAGES } from '../utils/translations';
import { getTranscribeStatus, transcribeAudio } from '../services/api';
import { encodeBlobToWav } from '../utils/wavEncoder';

export function useSpeech(currentLanguage = 'en') {
  // Mic states: 'idle' | 'listening' | 'processing' | 'stopped' | 'error'
  const [micState, setMicState] = useState('idle');
  const [micError, setMicError] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);

  // Dual-mode STT state: 'auto' | 'browser' | 'whisper'
  const [sttMode, setSttMode] = useState('auto');
  const [sttEngine, setSttEngine] = useState('browser'); // currently active engine
  const [whisperStatus, setWhisperStatus] = useState({ available: null, engine: 'checking' });
  const [sttNotice, setSttNotice] = useState(null);

  // Web Audio API frequency bars (6 bands, 3px–26px)
  const [audioFrequencies, setAudioFrequencies] = useState([3, 3, 3, 3, 3, 3]);
  const [audioVolume, setAudioVolume] = useState(0);

  // Refs
  const recognitionRef = useRef(null);
  const shouldListenRef = useRef(false);
  const restartTimerRef = useRef(null);
  const onResultCallbackRef = useRef(null);
  const accumulatedFinalRef = useRef('');
  const currentLangRef = useRef(currentLanguage);
  const sttModeRef = useRef(sttMode);
  const browserNetworkBlockedRef = useRef(false);

  // MediaRecorder (Whisper mode) refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const activeEngineRef = useRef('browser');

  // Web Audio API visualizer refs
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const animFrameRef = useRef(null);

  const isListening = micState === 'listening';
  const isProcessing = micState === 'processing';

  useEffect(() => {
    currentLangRef.current = currentLanguage;
  }, [currentLanguage]);

  useEffect(() => {
    sttModeRef.current = sttMode;
  }, [sttMode]);

  // Check capabilities and backend Whisper status on mount
  useEffect(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const hasMediaRecorder = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    setSpeechSupported(!!(SR || hasMediaRecorder));

    if ('speechSynthesis' in window) {
      setTtsSupported(true);
      const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    // Probe backend Whisper status non-blockingly
    getTranscribeStatus().then((status) => {
      setWhisperStatus(status);
    });

    return () => {
      shouldListenRef.current = false;
      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      _abortRecognition();
      _stopMediaRecorderOnly();
      _stopVisualizer();
    };
  }, []); // eslint-disable-line

  /* ── Cleanup Helpers ──────────────────────────────────────────── */

  function _abortRecognition() {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onstart = null;
        recognitionRef.current.onaudiostart = null;
        recognitionRef.current.onspeechstart = null;
        recognitionRef.current.onresult = null;
        recognitionRef.current.onerror = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.abort();
      } catch (_) {
        // ignore
      }
      recognitionRef.current = null;
    }
  }

  function _stopMediaRecorderOnly() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.onstop = null;
        mediaRecorderRef.current.stop();
      } catch (_) {
        // ignore
      }
    }
    mediaRecorderRef.current = null;
  }

  function _stopVisualizer() {
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    if (mediaStreamRef.current) {
      try {
        mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      } catch (_) {
        // ignore
      }
      mediaStreamRef.current = null;
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      try {
        audioContextRef.current.close();
      } catch (_) {
        // ignore
      }
      audioContextRef.current = null;
    }
    analyserRef.current = null;
    setAudioFrequencies([3, 3, 3, 3, 3, 3]);
    setAudioVolume(0);
  }

  /* ── Web Audio API Visualizer ─────────────────────────────────── */

  function _attachVisualizerToStream(stream) {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;

      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      audioContextRef.current = ctx;

      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.65;
      src.connect(analyser);
      analyserRef.current = analyser;

      const data = new Uint8Array(analyser.frequencyBinCount);

      const drawFrame = () => {
        if (!analyserRef.current || !shouldListenRef.current) {
          setAudioFrequencies([3, 3, 3, 3, 3, 3]);
          setAudioVolume(0);
          return;
        }

        analyserRef.current.getByteFrequencyData(data);

        const NUM_BARS = 6;
        const BIN_STEP = Math.max(1, Math.floor(18 / NUM_BARS));
        const bars = [];
        let energy = 0;

        for (let b = 0; b < NUM_BARS; b++) {
          const start = 1 + b * BIN_STEP;
          let sum = 0;
          for (let k = 0; k < BIN_STEP; k++) sum += data[start + k] || 0;
          const avg = sum / BIN_STEP;
          energy += avg;
          bars.push(avg < 14 ? 3 : Math.min(26, 4 + Math.round(((avg - 14) / 241) * 22)));
        }

        setAudioFrequencies(bars);
        setAudioVolume(Math.round((energy / (NUM_BARS * 255)) * 100));
        animFrameRef.current = requestAnimationFrame(drawFrame);
      };

      drawFrame();
    } catch (err) {
      console.warn('[BoloSafe Viz] Visualizer error:', err);
    }
  }

  async function _startVisualizerWithOwnStream() {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      if (!shouldListenRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      mediaStreamRef.current = stream;
      _attachVisualizerToStream(stream);
    } catch (err) {
      console.warn('[BoloSafe Viz] getUserMedia error:', err.name, err.message);
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        shouldListenRef.current = false;
        setMicState('error');
        setMicError('Microphone permission denied. Please allow mic access in Chrome and reload.');
      }
    }
  }

  /* ── Mode B: Local Whisper Recording ──────────────────────────── */

  async function _startWhisperRecording() {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      shouldListenRef.current = false;
      setMicState('error');
      setMicError('Audio recording is not supported in this browser. Please type your message manually.');
      return;
    }

    activeEngineRef.current = 'whisper';
    setSttEngine('whisper');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });

      if (!shouldListenRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      mediaStreamRef.current = stream;
      _attachVisualizerToStream(stream);

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      recorder.onerror = (e) => {
        console.error('[BoloSafe Whisper] MediaRecorder error:', e);
        shouldListenRef.current = false;
        _stopVisualizer();
        setMicState('error');
        setMicError('Microphone recording failed. Please check your audio input device.');
      };

      recorder.onstop = async () => {
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        _stopVisualizer();

        if (!chunks.length) {
          setMicState('stopped');
          setMicError('No audio recorded. Please speak for at least 1 second and try again.');
          return;
        }

        const rawBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (rawBlob.size < 400) {
          setMicState('stopped');
          setMicError('Recording was empty. Please speak clearly into your microphone.');
          return;
        }

        setMicState('processing');
        setMicError(null);

        try {
          console.log(`[BoloSafe Whisper] Encoding ${rawBlob.size} bytes to 16kHz WAV...`);
          const wavBlob = await encodeBlobToWav(rawBlob, 16000);
          console.log(`[BoloSafe Whisper] Uploading ${wavBlob.size} bytes WAV for lang=${currentLangRef.current}...`);

          const res = await transcribeAudio(wavBlob, currentLangRef.current);
          const text = (res.transcript || '').trim();

          if (!text) {
            setMicState('stopped');
            setSttNotice('No speech detected in the recording. Please speak closer to the mic and try again.');
            return;
          }

          console.log(`[BoloSafe Whisper] Transcribed (${res.engine}): "${text}"`);
          setTranscript(text);
          setSttNotice(`Transcribed via ${res.engine || 'Local Whisper'}`);
          onResultCallbackRef.current?.(text);
          setMicState('stopped');
        } catch (err) {
          console.error('[BoloSafe Whisper] Transcription error:', err);
          setMicState('error');
          setMicError(
            err.message ||
              'Local Whisper transcription failed. Ensure the backend is running or type manually.'
          );
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250); // collect chunks every 250ms
      setMicState('listening');
      console.log('[BoloSafe Whisper] Recording started for local Whisper transcription');
    } catch (err) {
      console.error('[BoloSafe Whisper] Failed to access microphone:', err);
      shouldListenRef.current = false;
      _stopVisualizer();
      setMicState('error');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError('Microphone permission denied. Allow mic access in Chrome address bar and retry.');
      } else if (err.name === 'NotFoundError') {
        setMicError('No microphone device found. Please connect a microphone.');
      } else {
        setMicError(err.message || 'Could not start microphone recording.');
      }
    }
  }

  /* ── Mode A: Browser Web Speech API ───────────────────────────── */

  function _buildRecognition() {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return null;

    _abortRecognition();

    const rec = new SR();
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    const langConfig = LANGUAGES.find((l) => l.code === currentLangRef.current) || LANGUAGES[0];
    rec.lang = langConfig.bcp47;

    rec.onstart = () => {
      console.log(`[BoloSafe STT] onstart (lang=${rec.lang})`);
      setMicState('listening');
      setMicError(null);
    };

    rec.onaudiostart = () => {
      console.log('[BoloSafe STT] onaudiostart');
    };

    rec.onspeechstart = () => {
      console.log('[BoloSafe STT] onspeechstart');
    };

    rec.onresult = (event) => {
      let interimText = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        const text = result[0].transcript;
        if (result.isFinal) {
          accumulatedFinalRef.current =
            (accumulatedFinalRef.current ? accumulatedFinalRef.current + ' ' : '') + text.trim();
        } else {
          interimText += text;
        }
      }

      const display = (
        accumulatedFinalRef.current +
        (interimText ? (accumulatedFinalRef.current ? ' ' : '') + interimText : '')
      ).trim();

      if (display) {
        setTranscript(display);
        onResultCallbackRef.current?.(display);
      }
    };

    rec.onerror = (event) => {
      console.warn('[BoloSafe STT] onerror:', event.error);

      if (event.error === 'no-speech') {
        // Non-fatal silence timeout — let onend handle clean restart if still listening
        return;
      }

      if (event.error === 'aborted') {
        return;
      }

      if (event.error === 'network') {
        // CRITICAL FIX: Stop the infinite restart loop immediately!
        browserNetworkBlockedRef.current = true;
        _abortRecognition();
        _stopVisualizer();

        if (sttModeRef.current === 'auto') {
          console.warn('[BoloSafe STT] Google STT network error -> switching to Local Whisper fallback');
          setSttNotice('Google Speech API blocked/unreachable on this network — switched to Local Whisper recording. Click Stop when done speaking.');
          setMicError(null);
          _startWhisperRecording();
          return;
        }

        // Explicit 'browser' mode: stop cleanly and show clear error + manual retry
        shouldListenRef.current = false;
        setMicState('error');
        setMicError(
          'Browser Speech Recognition failed due to a network error (Google STT servers unreachable). ' +
            'Switch to "Local Whisper" mode or type your message manually.'
        );
        return;
      }

      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        shouldListenRef.current = false;
        _abortRecognition();
        _stopVisualizer();
        setMicState('error');
        setMicError('Microphone permission denied. Allow microphone access in browser settings and retry.');
        return;
      }

      if (event.error === 'audio-capture') {
        shouldListenRef.current = false;
        _abortRecognition();
        _stopVisualizer();
        setMicState('error');
        setMicError('No microphone detected. Please connect an audio input device.');
        return;
      }

      if (event.error === 'language-not-supported') {
        shouldListenRef.current = false;
        _abortRecognition();
        _stopVisualizer();
        setMicState('error');
        setMicError(
          `Browser speech recognition does not support ${langConfig.native}. ` +
            'Try Local Whisper mode or English.'
        );
        return;
      }

      // Unknown fatal error: stop loop cleanly
      shouldListenRef.current = false;
      _abortRecognition();
      _stopVisualizer();
      setMicState('error');
      setMicError(`Speech recognition error (${event.error}). Please retry or switch to Local Whisper.`);
    };

    rec.onend = () => {
      // Only restart if user still intends to listen AND we are still in browser mode
      if (!shouldListenRef.current || activeEngineRef.current !== 'browser') {
        return;
      }

      if (restartTimerRef.current) clearTimeout(restartTimerRef.current);
      restartTimerRef.current = setTimeout(() => {
        if (!shouldListenRef.current || activeEngineRef.current !== 'browser') return;
        const freshRec = _buildRecognition();
        if (!freshRec) return;
        try {
          freshRec.start();
        } catch (err) {
          if (err.name !== 'InvalidStateError') {
            shouldListenRef.current = false;
            _stopVisualizer();
            setMicState('error');
            setMicError('Speech recognition ended unexpectedly. Please click Retry.');
          }
        }
      }, 300);
    };

    recognitionRef.current = rec;
    return rec;
  }

  /* ── Public Controls ──────────────────────────────────────────── */

  const startListening = useCallback((onResultCallback) => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const hasMediaRecorder = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);

    if (!SR && !hasMediaRecorder) {
      setMicState('error');
      setMicError('Voice input is not supported in this browser. Please type your message below.');
      return;
    }

    shouldListenRef.current = true;
    onResultCallbackRef.current = onResultCallback;
    accumulatedFinalRef.current = '';
    setTranscript('');
    setMicError(null);
    setSttNotice(null);

    // Decide which engine to use:
    // Use Whisper if user selected 'whisper', OR browser has no SR, OR in 'auto' mode after Google network failed
    const useWhisper =
      sttModeRef.current === 'whisper' ||
      !SR ||
      (sttModeRef.current === 'auto' && browserNetworkBlockedRef.current);

    if (useWhisper) {
      if (sttModeRef.current === 'auto' && browserNetworkBlockedRef.current) {
        setSttNotice('Using Local Whisper (click Stop when finished speaking to transcribe).');
      }
      _startWhisperRecording();
      return;
    }

    // Try Browser Web Speech API first
    activeEngineRef.current = 'browser';
    setSttEngine('browser');
    setMicState('listening');

    const rec = _buildRecognition();
    if (!rec) return;

    try {
      rec.start();
    } catch (err) {
      if (err.name !== 'InvalidStateError') {
        shouldListenRef.current = false;
        setMicState('error');
        setMicError(err.message || 'Failed to start speech recognition.');
        return;
      }
    }

    // Start visualizer 200ms after SpeechRecognition claims mic
    setTimeout(() => {
      if (shouldListenRef.current && activeEngineRef.current === 'browser') {
        _startVisualizerWithOwnStream();
      }
    }, 200);
  }, []); // eslint-disable-line

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
    if (restartTimerRef.current) clearTimeout(restartTimerRef.current);

    if (activeEngineRef.current === 'whisper') {
      // Stopping MediaRecorder triggers its async `onstop` handler -> WAV encode -> /api/transcribe
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        try {
          mediaRecorderRef.current.stop();
        } catch (_) {
          _stopVisualizer();
          setMicState('stopped');
        }
      } else {
        _stopVisualizer();
        setMicState('stopped');
      }
      return;
    }

    // Browser mode stop
    if (recognitionRef.current) {
      try {
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      } catch (_) {
        try {
          recognitionRef.current.abort();
        } catch (__) {
          // ignore
        }
      }
      recognitionRef.current = null;
    }
    _stopVisualizer();
    setMicState('stopped');
  }, []);

  const switchSttMode = useCallback((mode) => {
    if (shouldListenRef.current) {
      stopListening();
    }
    if (mode === 'browser') {
      browserNetworkBlockedRef.current = false;
    }
    setSttMode(mode);
    setMicError(null);
    setSttNotice(null);
  }, [stopListening]);

  /* ── Text-to-Speech ───────────────────────────────────────────── */

  const speak = useCallback((text, langCode = currentLanguage) => {
    if (!('speechSynthesis' in window) || !text?.trim()) return;
    window.speechSynthesis.cancel();

    const clean = text
      .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
      .replace(/[*_#`~[\]]/g, '');

    const utt = new SpeechSynthesisUtterance(clean);
    const cfg = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
    utt.lang = cfg.bcp47;

    const voices = window.speechSynthesis.getVoices();
    const match = voices.find((v) => v.lang === cfg.bcp47 || v.lang.startsWith(langCode));
    if (match) utt.voice = match;

    utt.rate = 0.95;
    utt.pitch = 1.0;
    utt.onstart = () => setIsSpeaking(true);
    utt.onend = () => setIsSpeaking(false);
    utt.onerror = () => setIsSpeaking(false);

    window.speechSynthesis.speak(utt);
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
    sttMode,
    sttEngine,
    sttNotice,
    whisperStatus,
    switchSttMode,
    isListening,
    isProcessing,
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
