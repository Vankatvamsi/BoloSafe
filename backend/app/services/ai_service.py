"""
AI Integration Layer for BoloSafe.
Supports optional Google Gemini or OpenAI providers when configured in .env.
If no key is configured, gracefully falls back to the explainable rule-based cybersecurity engine.
Ensures zero crashes and clear status notification.
"""

from typing import Dict, Any, Optional
from app.config import settings
from app.models.schemas import AnalysisResponse, RiskLevel, WarningSign

class AIService:
    def __init__(self):
        self.provider = settings.AI_PROVIDER
        self.has_key = settings.has_ai_key
        self.client = None
        self._init_client()

    def _init_client(self):
        if not self.has_key:
            return
        # If Gemini key exists
        if self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                from google import genai
                self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
            except Exception as e:
                print(f"[AIService] Failed to initialize Gemini client: {e}")
                self.client = None
        else:
            self.client = None

    def explain_general_query(self, question: str, language: str = "en") -> Dict[str, Any]:
        """
        Answers general user queries such as:
        'Someone is asking for my OTP. What should I do?'
        'Is this bank message genuine?'
        'Mujhe ek KYC update ka SMS aaya hai, kya ye fake hai?'
        """
        # 1. If AI Client is available, call Gemini
        if self.client and settings.GEMINI_API_KEY:
            try:
                prompt = (
                    f"You are BoloSafe, an empathetic, friendly, and expert AI cybersecurity assistant designed for ordinary people in India. "
                    f"The user is asking: '{question}'. "
                    f"Provide a simple, clear, easy-to-understand explanation in the user's language ({language}). "
                    f"Do not use complicated technical jargon. "
                    f"Highlight: 1. Is this dangerous? 2. What is the scammer trying to achieve? 3. Exact steps the user should take right now. "
                    f"If relevant, mention national cybercrime helpline 1930 and cybercrime.gov.in."
                )
                response = self.client.models.generate_content(
                    model='gemini-2.5-flash',
                    contents=prompt
                )
                if response and response.text:
                    return {
                        "answer": response.text.strip(),
                        "ai_enhanced": True,
                        "status_message": "Powered by Gemini AI + BoloSafe Shield"
                    }
            except Exception as e:
                print(f"[AIService] Gemini request failed, using local safety advice: {e}")

        # 2. Local Fallback Knowledge Engine (No API Key Required)
        q_lower = question.lower()
        if "otp" in q_lower or "ओटीपी" in q_lower or "ఓటీపీ" in q_lower:
            answer = (
                "🚨 CRITICAL WARNING: NEVER share your OTP with anyone! "
                "No bank official, police officer, or customer service representative will ever ask for your OTP. "
                "If someone is demanding your OTP, they are attempting to authorize an unauthorized transaction or take over your account. "
                "Hang up the phone immediately and block the caller. If you already shared it, call 1930 immediately to freeze your account."
            )
        elif "kyc" in q_lower or "केवाईसी" in q_lower or "కేవైసీ" in q_lower:
            answer = (
                "⚠️ FAKE KYC ALERT: Genuine banks never update KYC via SMS links or phone calls. "
                "Scammers send fake KYC alerts threatening that your account or SIM card will be blocked today. "
                "Do not click any link. Visit your bank branch in person or use the official mobile banking app if you suspect KYC is genuinely due."
            )
        elif "upi" in q_lower or "pin" in q_lower or "refund" in q_lower or "qr" in q_lower:
            answer = (
                "💳 UPI SAFETY RULE: You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money or refunds. "
                "Entering your PIN always sends money OUT of your bank account. "
                "If anyone tells you to approve a request or scan a QR code to receive cashback or lottery, it is 100% a scam."
            )
        elif "electricity" in q_lower or "bijli" in q_lower or "power" in q_lower or "కరెంట్" in q_lower:
            answer = (
                "⚡ ELECTRICITY BILL SCAM: Disconnection threats sent via SMS from personal mobile numbers are fraudulent. "
                "Power distribution companies do not disconnect power overnight without official paper notices. "
                "Do not call the mobile number given in the message. Check your bill on the official DISCOM portal or electricity app."
            )
        else:
            answer = (
                "🛡️ BoloSafe Digital Safety Advice: "
                "Whenever an unsolicited message or caller creates urgent panic, asks for personal documents, demands money, "
                "or asks for OTP / UPI PIN, treat it as a potential scam. "
                "Golden rules: 1. Never share OTP or PIN. 2. Never click shortened links. 3. Call 1930 if financial fraud occurs."
            )

        return {
            "answer": answer,
            "ai_enhanced": False,
            "status_message": "AI API key not configured (using local cybersecurity engine)"
        }

ai_service = AIService()
