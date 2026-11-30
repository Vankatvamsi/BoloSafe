"""
BoloSafe — Backend Local Whisper Speech-to-English Endpoint
===========================================================
Converts all microphone speech (English, Hindi, Telugu, Tamil, Bengali, Hinglish, etc.)
into English text before entering the scam-analysis pipeline.

Architecture:
  - selectedUiLanguage: controls UI, AI responses, and TTS (handled by analysis/UI APIs).
  - sourceSpeechLanguage: optional spoken language hint ('auto' by default).
  - transcriptionOutputLanguage: ALWAYS 'en' (English).

Pipeline:
  Microphone -> MediaRecorder -> original browser audio container (WebM/Opus, WAV, etc.)
    -> POST /api/transcribe (source_language='auto')
    -> PyAV decodes to 16 kHz mono PCM -> faster-whisper (small, CPU int8)
       - Non-English speech -> task="translate" -> English text
       - English speech     -> task="transcribe" -> verbatim English text
    -> JSON { transcript, transcription_output_language: "en", detected_source_language, ... }
"""

import io
import logging
import os
import importlib.util
import re
import numpy as np

from fastapi import APIRouter, UploadFile, File, Form, HTTPException

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Transcription"])

WHISPER_MODEL_SIZE = os.getenv("WHISPER_MODEL_SIZE", "small")

_model = None
_model_error = None
_model_loading = False


def _get_model():
    """Lazy-load faster-whisper 'small' model on CPU (int8)."""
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
    """Report Whisper installation state without loading/downloading the model."""
    package_available = importlib.util.find_spec("faster_whisper") is not None
    model_ready = _model is not None
    return {
        "available": package_available,
        "ready": model_ready,
        "loading": _model_loading,
        "engine": f"faster-whisper-{WHISPER_MODEL_SIZE} (local CPU int8)",
        "mode": "local",
        "transcription_output_language": "en",
        "error": None if package_available else "faster-whisper is not installed",
        "supported_source_languages": (
            "auto, en, hi, te, ta, kn, bn, mr, gu, ml, pa, or, as, ur, sa"
        ),
        "note": (
            f"Local Whisper ({WHISPER_MODEL_SIZE}) is installed. The model loads on the first recording."
            if package_available
            else "Local Whisper is unavailable because faster-whisper is not installed."
        ),
    }


_SOURCE_LANG_MAP = {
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
    "or": "or",
    "as": "as",
    "ur": "ur",
    "sa": "sa",
}


def _decode_audio_with_av(audio_bytes: bytes) -> tuple[np.ndarray, float]:
    import av

    with av.open(io.BytesIO(audio_bytes)) as container:
        if not container.streams.audio:
            raise ValueError("Recording contains no audio stream.")

        resampler = av.AudioResampler(format="fltp", layout="mono", rate=16000)
        samples = []
        for frame in container.decode(audio=0):
            samples.extend(
                output.to_ndarray().reshape(-1)
                for output in resampler.resample(frame)
            )
        samples.extend(
            output.to_ndarray().reshape(-1)
            for output in resampler.resample(None)
        )

    if not samples:
        raise ValueError("Recording contains no decodable audio samples.")

    audio_array = np.concatenate(samples).astype(np.float32, copy=False)
    if audio_array.size == 0:
        raise ValueError("Recording contains no decodable audio samples.")
    return audio_array, round(audio_array.size / 16000, 2)


@router.post("/api/transcribe")
async def transcribe_audio(
    audio: UploadFile = File(..., description="Browser-recorded audio (WebM/Opus, Ogg, MP4, or WAV)"),
    source_language: str = Form(
        default="auto",
        description="Optional spoken source language ('auto', 'hi', 'en', 'te', etc.). Never UI language.",
    ),
):
    """
    Convert spoken microphone audio (any supported language) into English text
    for BoloSafe's cybersecurity analysis pipeline.
    """
    audio_bytes = await audio.read()

    if len(audio_bytes) < 500:
        raise HTTPException(
            status_code=400,
            detail="Audio recording is too short or empty. Please speak for at least 1 second.",
        )

    base_src = source_language.split("-")[0].lower().strip() if source_language else "auto"
    whisper_src_lang = _SOURCE_LANG_MAP.get(base_src, None)

    model, err = _get_model()
    if model is None:
        raise HTTPException(
            status_code=503,
            detail=err or "Local Whisper model is not available.",
        )

    audio_array = None
    duration_s = 0.0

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
            logger.info("soundfile could not decode recording; trying PyAV: %s", sf_err)
            try:
                audio_array, duration_s = _decode_audio_with_av(audio_bytes)
            except Exception as decode_err:
                logger.warning("PyAV could not decode uploaded recording: %s", decode_err)
                raise HTTPException(
                    status_code=415,
                    detail="Could not decode this microphone recording. Please retry or use a browser that records WebM/Opus, Ogg, MP4, or WAV audio.",
                ) from decode_err

        if audio_array.size == 0:
            raise HTTPException(
                status_code=400,
                detail="No audio samples were recorded. Please speak clearly and try again.",
            )

        input_arg = audio_array

        if whisper_src_lang == "en":
            # Explicit English speech: preserve exact English wording
            task_used = "transcribe"
            segments_gen, info = model.transcribe(
                input_arg,
                language="en",
                task="transcribe",
                beam_size=5,
                vad_filter=False,
                condition_on_previous_text=False,
                word_timestamps=False,
            )
            segments = list(segments_gen)
        else:
            # Auto-detect or explicit non-English speech -> translate to English
            task_used = "translate"
            segments_gen, info = model.transcribe(
                input_arg,
                language=whisper_src_lang,
                task="translate",
                beam_size=5,
                vad_filter=False,
                condition_on_previous_text=False,
                word_timestamps=False,
            )
            segments = list(segments_gen)

            # If auto-detect confidently identified English, re-run verbatim transcribe
            # so English wording and cybersecurity terms are preserved without translation drift.
            if whisper_src_lang is None and info.language == "en" and info.language_probability >= 0.75:
                task_used = "transcribe"
                segments_gen, info = model.transcribe(
                    input_arg,
                    language="en",
                    task="transcribe",
                    beam_size=5,
                    vad_filter=False,
                    condition_on_previous_text=False,
                    word_timestamps=False,
                )
                segments = list(segments_gen)

        transcript_parts = [seg.text.strip() for seg in segments if seg.text.strip()]
        english_text = " ".join(transcript_parts)

        avg_logprob = (
            sum(getattr(s, "avg_logprob", -0.3) for s in segments) / len(segments)
            if segments
            else -2.0
        )
        low_confidence = bool(
            not english_text
            or info.language_probability < 0.60
            or avg_logprob < -1.0
        )
        sensitive_review_required = bool(
            re.search(r"\b(?:otp|upi|pin|cvv|kyc|account|phone|amount)\b", english_text, re.I)
            or re.search(r"https?://|www\.|[A-Za-z0-9.-]+\.[A-Za-z]{2,}", english_text)
            or re.search(r"\b\d{6,}\b", english_text)
        )
        confidence_warning = None
        if (low_confidence or sensitive_review_required) and english_text:
            confidence_warning = (
                "Please carefully review any OTP, UPI ID, URL, phone number, account number, "
                "PIN, and monetary amount in the text box before analyzing."
            )

        logger.info(
            f"Whisper ({WHISPER_MODEL_SIZE}) src_req={whisper_src_lang or 'auto'} "
            f"det={info.language} ({info.language_probability:.2f}) task={task_used} "
            f"avg_logprob={avg_logprob:.2f} -> '{english_text[:90]}'"
        )

        return {
            "transcript": english_text,
            "transcription_output_language": "en",
            "detected_source_language": info.language,
            "language_probability": round(info.language_probability, 3),
            "task_used": task_used,
            "low_confidence": low_confidence,
            "sensitive_review_required": sensitive_review_required,
            "confidence_warning": confidence_warning,
            "duration_seconds": duration_s,
            "engine": f"faster-whisper-{WHISPER_MODEL_SIZE} (local)",
        }

    except HTTPException:
        raise
    except Exception as exc:
        logger.error(f"Local Whisper transcription error: {exc}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Audio transcription failed: {exc}")
