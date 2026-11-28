"""
BoloSafe — Backend Local Whisper Transcription Endpoint
=======================================================
Provides 100% local, offline speech-to-text using faster-whisper (small model, CPU int8).
Zero paid API keys, zero Google Speech servers, zero cloud transcription dependency.

Endpoints:
  GET  /api/transcribe/status   — check availability and load local Whisper model
  POST /api/transcribe          — upload 16 kHz mono WAV, receive verbatim transcript

Audio pipeline:
  Microphone -> MediaRecorder -> Browser WAV Encoder (16 kHz mono 16-bit PCM)
    -> POST /api/transcribe
    -> soundfile.read() -> numpy float32 array (no ffmpeg needed)
    -> faster-whisper (small, CPU int8, task="transcribe")
    -> JSON { transcript, language, language_probability, duration_seconds, engine }
"""

import io
import os
import logging
import tempfile
import numpy as np

from fastapi import APIRouter, UploadFile, File, Form, HTTPException

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Transcription"])

WHISPER_MODEL_SIZE = "small"

# Lazy-loaded Whisper model
_model = None
_model_error = None
_model_loading = False


def _get_model():
    """
    Lazy-load faster-whisper 'small' model on CPU (int8).
    Selected over 'tiny' (garbled Hindi) and 'base' (Urdu script for Hindi)
    based on measured Hindi/Hinglish/English accuracy (~325 MB RAM delta).
    """
    global _model, _model_error, _model_loading
    if _model is not None:
        return _model, None
    if _model_error is not None:
        return None, _model_error
    if _model_loading:
        return None, "Local Whisper model is currently loading. Please retry in a few seconds."

    _model_loading = True
    try:
        from faster_whisper import WhisperModel
        logger.info(f"Loading local Whisper '{WHISPER_MODEL_SIZE}' model (CPU int8)...")
        _model = WhisperModel(
            WHISPER_MODEL_SIZE,
            device="cpu",
            compute_type="int8",
        )
        logger.info(f"Local Whisper '{WHISPER_MODEL_SIZE}' model ready.")
        return _model, None
    except ImportError:
        _model_error = (
            "faster-whisper is not installed. "
            "Run: pip install faster-whisper soundfile numpy python-multipart"
        )
        logger.warning(_model_error)
        return None, _model_error
    except Exception as exc:
        _model_error = str(exc)
        logger.error(f"Whisper load error: {exc}")
        return None, _model_error
    finally:
        _model_loading = False


@router.get("/api/transcribe/status")
async def transcribe_status():
    """Check whether local Whisper transcription is available and ready."""
    model, err = _get_model()
    return {
        "available": model is not None,
        "loading": _model_loading,
        "engine": f"faster-whisper-{WHISPER_MODEL_SIZE} (local CPU int8)" if model else "unavailable",
        "mode": "local",
        "error": err,
        "supported_languages": (
            "en, hi, te, ta, kn, bn, mr, gu, ml, pa, ur (and Whisper auto-detect)"
            if model else "none"
        ),
        "note": (
            f"Local Whisper ({WHISPER_MODEL_SIZE}) loaded and ready."
            if model
            else (err or "Local Whisper model is unavailable.")
        ),
    }


_LANG_MAP = {
    "auto": None,
    "en": "en",
    "hi": "hi",
    "te": "te",
    "ta": "ta",
    "kn": "kn",
    "bn": "bn",
    "mr": "mr",
    "gu": "gu",
    "ml": "ml",
    "pa": "pa",
    "ur": "ur",
    "or": None,
    "as": None,
    "sa": None,
}

_WHISPER_LANGS = {
    "en", "hi", "te", "ta", "kn", "bn", "mr", "gu", "ml", "pa", "ur",
}


@router.post("/api/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(..., description="16 kHz mono 16-bit PCM WAV audio file"),
    language: str = Form(default="en", description="Language code ('en', 'hi', 'auto', etc.)"),
):
    """
    Transcribe uploaded WAV audio verbatim using local faster-whisper.
    Never translates, paraphrases, or removes repeated spoken words.
    """
    audio_bytes = await audio.read()

    if len(audio_bytes) < 500:
        raise HTTPException(
            status_code=400,
            detail="Audio recording is too short or empty. Please speak for at least 1 second.",
        )

    base_lang = language.split("-")[0].lower().strip() if language else "en"
    if base_lang == "auto":
        whisper_lang = None
    else:
        whisper_lang = _LANG_MAP.get(base_lang, base_lang)
        if whisper_lang not in _WHISPER_LANGS:
            whisper_lang = None

    model, err = _get_model()
    if model is None:
        status_code = 503
        raise HTTPException(
            status_code=status_code,
            detail=err or "Local Whisper model is not available.",
        )

    audio_array = None
    duration_s = 0.0
    tmp_path = None

    try:
        try:
            import soundfile as sf
            buf = io.BytesIO(audio_bytes)
            audio_array, sample_rate = sf.read(buf, dtype="float32", always_2d=False)
            if audio_array.ndim > 1:
                audio_array = audio_array.mean(axis=1)
            if sample_rate != 16000:
                target_len = int(len(audio_array) * 16000 / sample_rate)
                audio_array = np.interp(
                    np.linspace(0, len(audio_array) - 1, target_len),
                    np.arange(len(audio_array)),
                    audio_array,
                ).astype(np.float32)
            duration_s = round(len(audio_array) / 16000, 2)
        except Exception as sf_err:
            logger.warning(f"soundfile decode fallback ({sf_err}), using temp file")
            audio_array = None

        if audio_array is None:
            with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
                tmp.write(audio_bytes)
                tmp_path = tmp.name

        input_arg = audio_array if audio_array is not None else tmp_path

        # Exact verbatim transcription settings:
        # - task="transcribe": never translate Hindi/regional languages to English
        # - vad_filter=False: preserve quiet words and sentence endings
        # - condition_on_previous_text=False: avoid rewriting/suppressing repeated words
        segments_gen, info = model.transcribe(
            input_arg,
            language=whisper_lang,
            task="transcribe",
            beam_size=5,
            vad_filter=False,
            condition_on_previous_text=False,
            word_timestamps=False,
        )

        transcript_parts = [seg.text.strip() for seg in segments_gen if seg.text.strip()]
        transcript = " ".join(transcript_parts)

        logger.info(
            f"Whisper ({WHISPER_MODEL_SIZE}) req_lang={whisper_lang} det={info.language} "
            f"({info.language_probability:.2f}) dur={duration_s}s -> '{transcript[:80]}'"
        )

        return {
            "transcript": transcript,
            "language": info.language,
            "language_probability": round(info.language_probability, 3),
            "duration_seconds": duration_s,
            "engine": f"faster-whisper-{WHISPER_MODEL_SIZE} (local)",
        }

    except Exception as exc:
        logger.error(f"Local Whisper transcription error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Audio transcription failed: {exc}")

    finally:
        if tmp_path and os.path.exists(tmp_path):
            try:
                os.unlink(tmp_path)
            except OSError:
                pass
