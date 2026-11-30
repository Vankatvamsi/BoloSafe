from enum import Enum
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class RiskLevel(str, Enum):
    LOW = "LOW RISK"
    SUSPICIOUS = "SUSPICIOUS"
    HIGH = "HIGH RISK"

class WarningSign(BaseModel):
    category: str = Field(..., description="Category of threat e.g. Urgency, Impersonation, OTP")
    severity: str = Field(..., description="Low, Medium, High, Critical")
    indicator: str = Field(..., description="Short title of the warning sign")
    explanation: str = Field(..., description="Friendly explanation of why this is dangerous")
    evidence: Optional[str] = Field(None, description="Triggering snippet or pattern")

class AnalysisResponse(BaseModel):
    risk_level: RiskLevel
    risk_score: int = Field(..., ge=0, le=100, description="Explainable score 0-100")
    summary: str
    warning_signs: List[WarningSign]
    recommended_actions: List[str]
    safety_tips: List[str]
    detected_language: str
    ai_enhanced: bool = False
    ai_status_message: str = "Local rule-based cybersecurity engine"
    raw_input: str

class MessageAnalysisRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=5000, description="The suspicious message content")
    language: Optional[str] = Field("en", description="User preferred language code e.g. en, hi, te, etc.")

class UrlAnalysisRequest(BaseModel):
    url: str = Field(..., min_length=1, max_length=2000, description="The suspicious website URL")
    language: Optional[str] = Field("en", description="User preferred language code")

class GeneralQuestionRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000, description="General question about digital safety or scam")
    language: Optional[str] = Field("en", description="User preferred language code")

class LanguageInfo(BaseModel):
    code: str
    name: str
    native_name: str
    speech_recognition: bool
    text_to_speech: Optional[bool] = None
    voice_support_level: str  # Runtime-detected browser/provider TTS availability

class SafetyTipItem(BaseModel):
    id: str
    title: str
    category: str
    description: str
    dos: List[str]
    donts: List[str]
    icon: str
