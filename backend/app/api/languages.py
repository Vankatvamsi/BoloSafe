"""
Supported languages router.
Returns language metadata and canonical TTS locales; voice availability is checked separately at runtime.
"""

from fastapi import APIRouter
from app.detection.multilingual_helper import SUPPORTED_LANGUAGES

router = APIRouter(prefix="/languages", tags=["Languages"])

@router.get("")
async def get_languages():
    return {
        "total": len(SUPPORTED_LANGUAGES),
        "languages": SUPPORTED_LANGUAGES,
        "note": "Text-to-speech availability is detected at runtime from installed browser voices and the optional configured TTS provider."
    }
