"""
Analysis API router for BoloSafe.
Handles message analysis, URL analysis, and general digital safety questions.
"""

from fastapi import APIRouter, HTTPException
from app.models.schemas import (
    MessageAnalysisRequest,
    UrlAnalysisRequest,
    GeneralQuestionRequest,
    AnalysisResponse
)
from app.detection.message_detector import message_detector
from app.detection.url_detector import url_detector
from app.services.ai_service import ai_service
from app.config import settings

router = APIRouter(prefix="/analyze", tags=["Cybersecurity Analysis"])

@router.post("/message", response_model=AnalysisResponse)
async def analyze_message(payload: MessageAnalysisRequest):
    """
    Analyze suspicious SMS, WhatsApp message, email, or digital payment alert.
    Identifies KYC scams, OTP theft, UPI fraud, electricity threats, and malicious links.
    """
    try:
        result = message_detector.analyze(
            text=payload.message,
            user_language=payload.language or "en"
        )
        # Indicate AI key status
        if not settings.has_ai_key:
            result.ai_status_message = "Local rule-based cybersecurity engine (AI API key not configured)"
        else:
            result.ai_status_message = "Enhanced with BoloSafe Threat Engine"
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@router.post("/url", response_model=AnalysisResponse)
async def analyze_url(payload: UrlAnalysisRequest):
    """
    Analyze suspicious URLs, looking for IP hosts, typosquatting lookalikes,
    dangerous TLDs, excessive subdomains, and credential theft parameters.
    """
    try:
        result = url_detector.analyze(
            raw_url=payload.url,
            user_language=payload.language or "en"
        )
        if not settings.has_ai_key:
            result.ai_status_message = "Local rule-based URL engine (AI API key not configured)"
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"URL Analysis failed: {str(e)}")

@router.post("/general")
async def analyze_general(payload: GeneralQuestionRequest):
    """
    Ask BoloSafe general cybersecurity questions naturally in any supported language.
    """
    try:
        response = ai_service.explain_general_query(
            question=payload.question,
            language=payload.language or "en"
        )
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"General consultation failed: {str(e)}")
