import logging
import re
import time
from typing import Optional
from xml.sax.saxutils import escape, quoteattr

import requests
from fastapi import APIRouter, HTTPException
from fastapi.responses import Response
from pydantic import BaseModel, Field

from app.config import settings
from app.detection.multilingual_helper import SUPPORTED_LANGUAGES

router = APIRouter(prefix="/tts", tags=["Text to Speech"])
logger = logging.getLogger(__name__)

VOICE_CACHE_SECONDS = 300
_voice_cache: tuple[str, float, list[dict]] | None = None


class SynthesisRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2500)
    language: str = Field(..., min_length=2, max_length=10)


def _speech_configuration() -> Optional[tuple[str, str]]:
    if not settings.azure_speech_configured:
        return None
    if not settings.azure_speech_enabled:
        raise HTTPException(
            status_code=503,
            detail="Azure Speech is only partially configured. Set both AZURE_SPEECH_KEY and AZURE_SPEECH_REGION.",
        )
    region = settings.AZURE_SPEECH_REGION.strip().lower()
    if not re.fullmatch(r"[a-z0-9-]+", region):
        raise HTTPException(status_code=503, detail="AZURE_SPEECH_REGION is invalid.")
    return settings.AZURE_SPEECH_KEY, region


def _language_config(language: str) -> dict:
    language_code = language.strip().lower().split("-", 1)[0]
    for item in SUPPORTED_LANGUAGES:
        if item["code"] == language_code:
            return item
    raise HTTPException(status_code=422, detail="Unsupported TTS language.")


def _fetch_azure_voices(key: str, region: str) -> list[dict]:
    global _voice_cache
    if _voice_cache and _voice_cache[0] == region and time.monotonic() - _voice_cache[1] < VOICE_CACHE_SECONDS:
        return _voice_cache[2]

    try:
        response = requests.get(
            f"https://{region}.tts.speech.microsoft.com/cognitiveservices/voices/list",
            headers={"Ocp-Apim-Subscription-Key": key},
            timeout=(5, 15),
        )
        response.raise_for_status()
        payload = response.json()
    except (requests.RequestException, ValueError):
        logger.exception("Azure Speech voice discovery failed for region %s", region)
        raise HTTPException(
            status_code=502,
            detail="Could not retrieve Azure Speech voices. Check the configured key, region, and backend network access.",
        )

    if not isinstance(payload, list):
        logger.error("Azure Speech voice discovery returned an unexpected response.")
        raise HTTPException(status_code=502, detail="Azure Speech returned an invalid voice list.")

    supported_codes = {item["code"].lower() for item in SUPPORTED_LANGUAGES}
    voices = []
    for voice in payload:
        if not isinstance(voice, dict):
            continue
        locale = voice.get("Locale")
        name = voice.get("ShortName") or voice.get("Name")
        if (
            isinstance(locale, str)
            and isinstance(name, str)
            and locale
            and name
            and locale.split("-", 1)[0].lower() in supported_codes
        ):
            voices.append({"name": name, "locale": locale})

    _voice_cache = (region, time.monotonic(), voices)
    return voices


def _matching_azure_voice(voices: list[dict], language: dict) -> Optional[dict]:
    language_code = language["code"].lower()
    locale = language["tts_locale"].lower()
    matching = [
        voice for voice in voices
        if voice["locale"].split("-", 1)[0].lower() == language_code
    ]
    matching.sort(
        key=lambda voice: (
            voice["locale"].lower() != locale,
            "neural" not in voice["name"].lower(),
            voice["name"].lower(),
        )
    )
    return matching[0] if matching else None


@router.get("/voices")
def get_tts_voices():
    configuration = _speech_configuration()
    if configuration is None:
        return {"azure_enabled": False, "voices": []}

    key, region = configuration
    return {"azure_enabled": True, "voices": _fetch_azure_voices(key, region)}


@router.post("/synthesize")
def synthesize_speech(payload: SynthesisRequest):
    if not payload.text.strip():
        raise HTTPException(status_code=422, detail="Text to speak cannot be blank.")

    configuration = _speech_configuration()
    if configuration is None:
        raise HTTPException(status_code=503, detail="No external TTS provider is configured.")

    language = _language_config(payload.language)
    key, region = configuration
    voices = _fetch_azure_voices(key, region)
    voice = _matching_azure_voice(voices, language)
    if voice is None:
        raise HTTPException(
            status_code=422,
            detail=f"No Azure Speech voice is available for {language['name']} ({language['tts_locale']}).",
        )

    ssml = (
        '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" '
        f'xml:lang={quoteattr(voice["locale"])}>'
        f'<voice name={quoteattr(voice["name"])}>{escape(payload.text)}</voice>'
        "</speak>"
    )
    try:
        response = requests.post(
            f"https://{region}.tts.speech.microsoft.com/cognitiveservices/v1",
            headers={
                "Ocp-Apim-Subscription-Key": key,
                "Content-Type": "application/ssml+xml",
                "X-Microsoft-OutputFormat": "audio-24khz-48kbitrate-mono-mp3",
                "User-Agent": "BoloSafe",
            },
            data=ssml.encode("utf-8"),
            timeout=(5, 30),
        )
        response.raise_for_status()
    except requests.RequestException:
        logger.exception("Azure Speech synthesis failed for locale %s", voice["locale"])
        raise HTTPException(
            status_code=502,
            detail=f"Azure Speech could not synthesize audio for {language['name']}. Check provider configuration and try again.",
        )

    if not response.content:
        logger.error("Azure Speech returned empty audio for locale %s", voice["locale"])
        raise HTTPException(status_code=502, detail="Azure Speech returned empty audio.")

    return Response(
        content=response.content,
        media_type="audio/mpeg",
        headers={"Cache-Control": "no-store"},
    )
