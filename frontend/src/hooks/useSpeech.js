/**
 * useSpeech.js — BoloSafe Local Whisper Speech Hook
 *
 * Three-language-concept architecture:
 *   A. currentLanguage      — UI display language (selectedUiLanguage). Controls TTS voice.
 *   B. sourceSpeechLanguage — Optional spoken mic input language ('auto' by default).
 *                             Passed to Whisper as source_language. NOT the UI language.
 *   C. transcript           — ALWAYS English text output from Whisper translate/transcribe.
 *
 * Pipeline:
 *   Microphone -> MediaRecorder -> Browser WAV Encoder (16 kHz Mono PCM)
 *     -> POST /api/transcribe (source_language=sourceSpeechLanguage, local faster-whisper)
 *     -> English transcript in textbox (transcription_output_language is always "en")
 *
 * Features:
 *   - 100% Local Whisper STT (zero Google Speech API, zero Browser SpeechRecognition).
 *   - Real-time Web Audio API AnalyserNode waveform driven by genuine mic audio.
 *   - Browser SpeechSynthesis TTS in selectedUiLanguage (currentLanguage).
 *   - Full cleanup of MediaStream tracks, AudioContext, and animation frames.
 *   - Confidence warning exported when Whisper reports low_confidence (verify OTP/UPI/amounts).
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { LANGUAGES } from '../utils/translations';
import { getTranscribeStatus, transcribeAudio } from '../services/api';
import { encodeBlobToWav } from '../utils/wavEncoder';

/**
 * @param {string} currentLanguage      - selectedUiLanguage BCP-47 code (controls TTS voice).
 * @param {object} [opts]
 * @param {string} [opts.sourceSpeechLanguage='auto'] - Spoken mic language hint for Whisper.
 *   'auto'  — Whisper auto-detects (recommended default).
 *   'en'    — Explicit English speech (preserves exact wording).
 *   'hi','te','ta','kn','bn','mr','gu','ml','pa','ur' — Explicit non-English speech.
 *   NOTE: This must NEVER be set to the UI display language automatically.
 */
export function useSpeech(currentLanguage = 'en', { sourceSpeechLanguage = 'auto' } = {}) {
  // Mic states: 'idle' | 'listening' | 'processing' | 'stopped' | 'error'
  const [micState, setMicState] = useState('idle');
  const [micError, setMicError] = useState(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [ttsError, setTtsError] = useState(null);
  // transcript is ALWAYS English text (Whisper output) regardless of UI language
  const [transcript, setTranscript] = useState('');
  // transcriptWarning is set when Whisper reports low_confidence
  const [transcriptWarning, setTranscriptWarning] = useState(null);
  const [speechSupported, setSpeechSupported] = useState(false);
  const [ttsSupported, setTtsSupported] = useState(false);
  const [availableVoices, setAvailableVoices] = useState([]);
  const [whisperStatus, setWhisperStatus] = useState({ available: null, loading: false, engine: 'checking' });

  // Web Audio API frequency bars (6 bands, 3px-26px)
  const [audioFrequencies, setAudioFrequencies] = useState([3, 3, 3, 3, 3, 3]);
  const [audioVolume, setAudioVolume] = useState(0);

  const shouldListenRef = useRef(false);
  const onResultCallbackRef = useRef(null);
  const currentLangRef = useRef(currentLanguage);
  // sourceSpeechLanguage ref — tracks the spoken mic language hint for Whisper.
  // This is NOT the UI language. It stays 'auto' unless explicitly overridden by the user.
  const sourceSpeechLangRef = useRef(sourceSpeechLanguage);

  // MediaRecorder refs
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);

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
    sourceSpeechLangRef.current = sourceSpeechLanguage;
  }, [sourceSpeechLanguage]);

  useEffect(() => {
    const hasRecorder = !!(navigator.mediaDevices?.getUserMedia && window.MediaRecorder);
    setSpeechSupported(hasRecorder);

    if ('speechSynthesis' in window) {
      setTtsSupported(true);
      const loadVoices = () => setAvailableVoices(window.speechSynthesis.getVoices());
      loadVoices();
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }

    getTranscribeStatus().then((status) => {
      setWhisperStatus(status);
    });

    return () => {
      shouldListenRef.current = false;
      _stopMediaRecorderOnly();
      _stopVisualizer();
    };
  }, []);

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
      console.warn('[useSpeech] Visualizer error:', err);
    }
  }

  const startListening = useCallback(async (onResultCallback) => {
    if (!navigator.mediaDevices?.getUserMedia || !window.MediaRecorder) {
      setMicState('error');
      setMicError('Audio recording is not supported in this browser. Please use Chrome/Edge or type your message.');
      return;
    }

    shouldListenRef.current = true;
    onResultCallbackRef.current = onResultCallback;
    setTranscript('');
    setMicError(null);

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

      recorder.onerror = () => {
        shouldListenRef.current = false;
        _stopVisualizer();
        setMicState('error');
        setMicError('Microphone recording failed. Please check your audio device.');
      };

      recorder.onstop = async () => {
        const chunks = audioChunksRef.current;
        audioChunksRef.current = [];
        _stopVisualizer();

        if (!chunks.length) {
          setMicState('error');
          setMicError('No audio was recorded. Please speak for at least 1 second and try again.');
          return;
        }

        const rawBlob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (rawBlob.size < 400) {
          setMicState('error');
          setMicError('Recording was empty. Please speak clearly into your microphone.');
          return;
        }

        setMicState('processing');
        setMicError(null);

        try {
          const wavBlob = await encodeBlobToWav(rawBlob, 16000);
          // Use sourceSpeechLangRef (spoken language hint) — NEVER the UI display language.
          // 'auto' lets Whisper detect source language automatically.
          // Whisper's task="translate" always returns English text.
          const res = await transcribeAudio(wavBlob, sourceSpeechLangRef.current);
          const text = (res.transcript || '').trim();

          if (!text) {
            setMicState('error');
            setMicError('No speech detected in the recording. Please speak clearly and try again.');
            return;
          }

          // transcript is ALWAYS English (Whisper output). UI language does NOT affect this.
          setTranscript(text);
          // Surface low-confidence warning so user can verify OTP, UPI IDs, amounts
          if (res.low_confidence && res.confidence_warning) {
            setTranscriptWarning(res.confidence_warning);
          } else {
            setTranscriptWarning(null);
          }
          onResultCallbackRef.current?.(text);
          setMicState('stopped');
        } catch (err) {
          setMicState('error');
          setMicError(
            err.message ||
              'Local Whisper transcription failed. Check that the backend server is running.'
          );
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start(250);
      setMicState('listening');
    } catch (err) {
      shouldListenRef.current = false;
      _stopVisualizer();
      setMicState('error');
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setMicError('Microphone permission denied. Allow microphone access in browser settings and retry.');
      } else if (err.name === 'NotFoundError') {
        setMicError('No microphone device found. Please connect a microphone.');
      } else {
        setMicError(err.message || 'Could not start microphone recording.');
      }
    }
  }, []);

  const stopListening = useCallback(() => {
    shouldListenRef.current = false;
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
  }, []);

  const speak = useCallback((text, langCode = currentLanguage) => {
    if (!('speechSynthesis' in window) || !text?.trim()) return;
    window.speechSynthesis.cancel();
    setTtsError(null);

    const cfg = LANGUAGES.find((l) => l.code === langCode) || LANGUAGES[0];
    const baseLang = (cfg.code || langCode || 'en').split('-')[0].toLowerCase();

    if (!cfg.speechOut) {
      setTtsError(`Voice playback is not supported for ${cfg.name} (${cfg.native}).`);
      setIsSpeaking(false);
      return;
    }

    const voices = window.speechSynthesis.getVoices();
    const match = voices.find(
      (v) =>
        v.lang.toLowerCase() === cfg.bcp47.toLowerCase() ||
        v.lang.toLowerCase().startsWith(baseLang + '-') ||
        v.lang.toLowerCase() === baseLang
    );

    // Do not silently fall back to English when a non-English UI language voice is missing
    if (!match && voices.length > 0) {
      setTtsError(
        `No ${cfg.name} (${cfg.bcp47}) TTS voice is installed in this browser. Playback skipped instead of falling back to English.`
      );
      setIsSpeaking(false);
      return;
    }

    const clean = text
      .replace(/[\u{1F000}-\u{1FFFF}]/gu, '')
      .replace(/[*_#`~[\]]/g, '');

    const utt = new SpeechSynthesisUtterance(clean);
    utt.lang = cfg.bcp47;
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
    whisperStatus,
    isListening,
    isProcessing,
    isSpeaking,
    ttsError,
    setTtsError,
    transcript,
    transcriptWarning,
    setTranscript,
    setTranscriptWarning,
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
