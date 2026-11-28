"""
BoloSafe — Backend Whisper Transcription Endpoint
==================================================
Provides local offline speech-to-text using faster-whisper (tiny model).
Automatically activated when Chrome's Google Speech API is unavailable.

Endpoints:
  GET  /api/transcribe/status   — check availability, trigger lazy model load
  POST /api/transcribe          — upload audio WAV, receive transcript

Audio pipeline:
  Browser MediaRecorder (WebM/Opus)
    → AudioContext.decodeAudioData (browser-side, pure JS)
    → encodeWav (browser-side, pure JS WAV encoder)
    → POST audio/wav to this endpoint
    → soundfile.read() → numpy float32 array (no ffmpeg needed)
    → faster-whisper.transcribe(numpy_array)
    → JSON { transcript, language, engine }

If OPENAI_API_KEY is set in .env, OpenAI Whisper-1 API is used instead
(higher quality, all 99 languages, requires internet + paid key).
"""

import io
import os
import logging
import tempfile
import numpy as np

from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import JSONResponse

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Transcription"])

# ── Lazy Whisper model (loaded on first transcription request) ──────────────
_model = None          # WhisperModel instance
_model_error = None    # Error string if model failed to load
_model_loading = False # Prevent concurrent init


def _get_model():
    """
    Lazy-load faster-whisper tiny model.
    Downloads ~39 MB from HuggingFace on first call, cached permanently.
    Returns (model, error_string) tuple.
    """
    global _model, _model_error, _model_loading
    if _model is not None:
        return _model, None
    if _model_error is not None:
        return None, _model_error
    if _model_loading:
        return None, "Model is loading, please retry in a few seconds"

    _model_loading = True
    try:
        from faster_whisper import WhisperModel
        logger.info("⏳ Loading Whisper tiny model (first-time download ~39MB)…")
        _model = WhisperModel(
            "tiny",
            device="cpu",
            compute_type="int8",   # fastest CPU inference
        )
        logger.info("✅ Whisper tiny model ready")
        return _model, None
    except ImportError:
        _model_error = (
            "faster-whisper is not installed. "
            "Run: pip install faster-whisper soundfile numpy"
        )
        logger.warning(f"⚠️ {_model_error}")
        return None, _model_error
    except Exception as exc:
        _model_error = str(exc)
        logger.error(f"❌ Whisper load error: {exc}")
        return None, _model_error
    finally:
        _model_loading = False


# ── Status endpoint ─────────────────────────────────────────────────────────

@router.get("/api/transcribe/status")
async def transcribe_status():
    """
    Check whether local Whisper transcription is available.
    Also triggers the lazy model load so the first real request is faster.
    """
    # Check if OpenAI Whisper API key is configured
    openai_key = os.environ.get("OPENAI_API_KEY", "")
    has_openai = bool(openai_key and openai_key.startswith("sk-"))

    if has_openai:
        return {
            "available": True,
            "engine": "openai-whisper-1 (cloud, via API key)",
            "mode": "openai",
            "supported_languages": "99 languages",
            "note": "Using OpenAI Whisper API — excellent multilingual quality",
        }

    # Try to init local model (non-blocking — returns current state)
    model, err = _get_model()
    return {
        "available": model is not None,
        "engine": "faster-whisper-tiny (local CPU, ~39MB)" if model else "unavailable",
        "mode": "local",
        "error": err,
        "supported_languages": (
            "en, hi, te, ta, kn, bn, mr, gu, ml, pa, ur (and 88 more via Whisper)"
            if model else "none"
        ),
        "note": (
            "Local Whisper model loaded and ready"
            if model
            else "Model not yet loaded. First transcription request will trigger download."
        ),
    }


# ── Transcription endpoint ──────────────────────────────────────────────────

# Language codes accepted by this BoloSafe → Whisper ISO 639-1 mapping
_LANG_MAP = {
    "en": "en", "hi": "hi", "te": "te", "ta": "ta", "kn": "kn",
    "bn": "bn", "mr": "mr", "gu": "gu", "ml": "ml", "pa": "pa",
    "ur": "ur", "or": None,  # Odia not in Whisper tiny vocab → auto-detect
    "as": None,  # Assamese not in Whisper tiny → auto-detect
    "sa": None,  # Sanskrit → auto-detect
}

_WHISPER_LANGS = {
    "en", "hi", "te", "ta", "kn", "bn", "mr", "gu", "ml", "pa", "ur",
    "zh", "de", "es", "fr", "ja", "ko", "pt", "ru", "ar"
}


@router.post("/api/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(..., description="WAV audio file (16-bit PCM, 16 kHz mono preferred)"),
    language: str = Form(default="en", description="BCP-47 or ISO 639-1 language code"),
):
    """
    Transcribe uploaded audio using local Whisper or OpenAI Whisper API.

    Frontend sends:
      • audio: WAV blob converted by AudioContext in browser (no ffmpeg needed)
      • language: 'en', 'hi', 'te', etc.

    Returns:
      { transcript, language, engine, duration_seconds }
    """
    # ── Read audio bytes ───────────────────────────────────────────────────
    audio_bytes = await audio.read()

    if len(audio_bytes) < 500:
        raise HTTPException(
            status_code=400,
            detail="Audio file is too small or empty. Please speak for at least 1 second.",
        )

    logger.info(
        f"Transcribe request: {len(audio_bytes):,} bytes | "
        f"content_type={audio.content_type} | lang={language}"
    )

    # ── Normalise language code ────────────────────────────────────────────
    # Accept 'en-IN', 'hi-IN', 'en', 'hi', etc.
    base_lang = language.split("-")[0].lower() if language else "en"
    whisper_lang = _LANG_MAP.get(base_lang, base_lang)
    if whisper_lang not in _WHISPER_LANGS:
        whisper_lang = None  # let Whisper auto-detect

    # ── OpenAI Whisper API (optional) ─────────────────────────────────────
    openai_key = os.environ.get("OPENAI_API_KEY", "")
    if openai_key and openai_key.startswith("sk-"):
        return await _transcribe_openai(audio_bytes, audio.filename or "audio.wav", whisper_lang, openai_key)

    # ── Local faster-whisper ───────────────────────────────────────────────
    model, err = _get_model()
    if model is None:
        raise HTTPException(
            status_code=503,
            detail=(
                f"Local Whisper is unavailable: {err}. "
                "To install: pip install faster-whisper soundfile numpy. "
                "Or set OPENAI_API_KEY in .env for cloud transcription."
            ),
        )

    return await _transcribe_local(model, audio_bytes, whisper_lang)


# ── Local faster-whisper ────────────────────────────────────────────────────

async def _transcribe_local(model, audio_bytes: bytes, lang_code) -> dict:
    """
    Transcribe WAV bytes using local faster-whisper (no ffmpeg required).
    Uses soundfile to read PCM WAV → numpy array → Whisper.
    Falls back to temp-file approach if soundfile parse fails.
    """
    audio_array = None
    sample_rate = 16000
    duration_s = 0.0
    tmp_path = None

    try:
        # ── Attempt 1: soundfile (fast, no ffmpeg, WAV/FLAC/OGG) ──────────
        try:
            import soundfile as sf
            buf = io.BytesIO(audio_bytes)
            audio_array, sample_rate = sf.read(buf, dtype="float32", always_2d=False)
            # Mix stereo → mono
            if audio_array.ndim > 1:
                audio_array = audio_array.mean(axis=1)
            # Resample to 16 kHz using linear interpolation if needed
            if sample_rate != 16000:
                target_len = int(len(audio_array) * 16000 / sample_rate)
                audio_array = np.interp(
                    np.linspace(0, len(audio_array) - 1, target_len),
                    np.arange(len(audio_array)),
                    audio_array,
                ).astype(np.float32)
            duration_s = round(len(audio_array) / 16000, 2)
            logger.info(f"soundfile decoded: {duration_s}s @ 16 kHz (orig {sample_rate} Hz)")
        except Exception as sf_err:
            logger.warning(f"soundfile failed ({sf_err}), trying temp-file fallback")
            audio_array = None

        # ── Attempt 2: temp file (lets faster-whisper use internal av/ffmpeg) ──
        if audio_array is None:
            suffix = ".wav"
            with tempfile.NamedTemporaryFile(suffix=suffix, delete=False) as tmp:
                tmp.write(audio_bytes)
                tmp_path = tmp.name
            logger.info(f"Using temp file: {tmp_path}")

        # ── Transcribe ─────────────────────────────────────────────────────
        input_arg = audio_array if audio_array is not None else tmp_path

        segments_gen, info = model.transcribe(
            input_arg,
            language=lang_code,
            beam_size=5,
            vad_filter=True,
            vad_parameters={"min_silence_duration_ms": 400},
            word_timestamps=False,
        )

        # Materialise generator (important: must iterate before returning)
        transcript_parts = [seg.text.strip() for seg in segments_gen if seg.text.strip()]
        transcript = " ".join(transcript_parts)

        logger.info(
            f"✅ Whisper result: '{transcript[:80]}' | "
            f"detected_lang={info.language} (p={info.language_probability:.2f})"
        )

        return {
            "transcript": transcript,
            "language": info.language,
            "language_probability": round(info.language_probability, 3),
            "duration_seconds": duration_s or 0,
            "engine": "faster-whisper-tiny (local)",
        }

    except Exception as exc:
        logger.error(f"Local Whisper transcription error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Transcription failed: {exc}")

    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError:
                pass


# ── OpenAI Whisper-1 API ────────────────────────────────────────────────────

async def _transcribe_openai(
    audio_bytes: bytes, filename: str, lang_code, api_key: str
) -> dict:
    """Transcribe using OpenAI Whisper-1 (optional, requires OPENAI_API_KEY)."""
    try:
        from openai import AsyncOpenAI

        client = AsyncOpenAI(api_key=api_key)
        # OpenAI expects a file-like tuple: (filename, bytes, content_type)
        response = await client.audio.transcriptions.create(
            model="whisper-1",
            file=(filename, audio_bytes, "audio/wav"),
            language=lang_code or "en",
            response_format="text",
        )
        transcript = response.strip() if isinstance(response, str) else str(response)
        logger.info(f"✅ OpenAI Whisper: '{transcript[:80]}'")
        return {
            "transcript": transcript,
            "language": lang_code or "en",
            "language_probability": 1.0,
            "duration_seconds": 0,
            "engine": "openai-whisper-1 (cloud)",
        }
    except Exception as exc:
        logger.error(f"OpenAI Whisper error: {exc}")
        raise HTTPException(status_code=500, detail=f"OpenAI transcription failed: {exc}")
