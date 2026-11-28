"""
Supported languages router.
Returns details on available languages, native titles, and speech support capability.
"""

from fastapi import APIRouter
from app.detection.multilingual_helper import SUPPORTED_LANGUAGES

router = APIRouter(prefix="/languages", tags=["Languages"])

@router.get("")
async def get_languages():
    return {
        "total": len(SUPPORTED_LANGUAGES),
        "languages": SUPPORTED_LANGUAGES,
        "note": "Voice recognition and synthesis depend on the user's browser/OS voice capabilities. Full fallback to text is provided for all languages."
    }
