"""
Message Detection Engine for BoloSafe.
Explainable rule-based cybersecurity analysis for SMS, WhatsApp, bank notices, and payment messages.
Evaluates threat indicators: KYC panic, OTP extraction, UPI collect requests, utility disconnection threats,
lottery/prize baits, remote-desktop app installations, shortened links, and bank impersonation.
"""

import re
from typing import List, Tuple
from app.models.schemas import RiskLevel, WarningSign, AnalysisResponse
from app.detection.multilingual_helper import MULTILINGUAL_PATTERNS, get_localized_summary

# Known prominent institutions frequently impersonated in India
IMPERSONATION_TARGETS = [
    ("sbi", "State Bank of India (SBI)"),
    ("hdfc", "HDFC Bank"),
    ("icici", "ICICI Bank"),
    ("axis", "Axis Bank"),
    ("pnb", "Punjab National Bank (PNB)"),
    ("rbi", "Reserve Bank of India (RBI)"),
    ("paytm", "Paytm"),
    ("phonepe", "PhonePe"),
    ("google pay", "Google Pay / GPay"),
    ("gpay", "Google Pay / GPay"),
    ("income tax", "Income Tax Department"),
    ("trai", "Telecom Regulatory Authority (TRAI)"),
    ("india post", "India Post"),
    ("bsnl", "BSNL Telecom"),
    ("jio", "Reliance Jio"),
    ("airtel", "Airtel Telecom")
]

# Suspicious URL patterns inside SMS text
SHORTENER_DOMAINS = [
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "rb.gy", "cutt.ly", "goo.gl", 
    "wa.me", "shorturl.at", "ow.ly", "buff.ly", "bl.ink"
]

SUSPICIOUS_SMS_EXTENSIONS = [".apk", ".xyz", ".top", ".info", ".buzz", ".online", ".site", ".club", ".click"]

class MessageDetector:
    def __init__(self):
        pass

    def analyze(self, text: str, user_language: str = "en") -> AnalysisResponse:
        cleaned_text = text.strip()
        lower_text = cleaned_text.lower()
        warning_signs: List[WarningSign] = []
        score = 0
        detected_lang = self._detect_language(cleaned_text, user_language)

        # 1. Impersonation Check
        for keyword, institution in IMPERSONATION_TARGETS:
            if re.search(r'\b' + re.escape(keyword) + r'\b', lower_text):
                # Check if it has a suspicious follow-up (link, request for action)
                has_link = bool(re.search(r'https?://|www\.|\.com|\.in|\.xyz|\.top', lower_text))
                has_action = any(act in lower_text for act in ["block", "suspend", "kyc", "update", "verify", "link", "pan"])
                if has_link or has_action:
                    warning_signs.append(WarningSign(
                        category="Impersonation",
                        severity="High",
                        indicator=f"Claims to be from {institution}",
                        explanation=f"Message claims to represent {institution} while requesting urgent action or containing an external link. Scammers impersonate trusted brands.",
                        evidence=keyword
                    ))
                    score += 25
                    break

        # 2. Pattern Matching against Threat Lexicon (using word boundary search)
        for threat_key, threat_data in MULTILINGUAL_PATTERNS.items():
            matched_pattern = None
            for pattern in threat_data["patterns"]:
                # Use word boundary search for English words to prevent 'credit' matching 'credited'
                if re.search(r'(?:\b|^)' + re.escape(pattern.lower()) + r'(?:\b|$)', lower_text):
                    matched_pattern = pattern
                    break
            
            if matched_pattern:
                severity = "Critical" if threat_key in ["otp_pin", "upi_scam", "remote_access"] else "High"
                weight = 35 if severity == "Critical" else 25
                score += weight
                warning_signs.append(WarningSign(
                    category=threat_data["category"],
                    severity=severity,
                    indicator=threat_data["category"],
                    explanation=threat_data["description"],
                    evidence=matched_pattern
                ))

        # 2b. Contextual Cross-Check Rules for UPI Collect Fraud
        has_upi_context = any(u in lower_text for u in ["upi", "gpay", "phonepe", "paytm", "bhim"])
        has_action_request = any(r in lower_text for r in ["approve", "accept request", "collect request", "refund request", "receive refund", "enter pin"])
        if has_upi_context and has_action_request and not any(w.category == "UPI Payment Manipulation" for w in warning_signs):
            score += 35
            warning_signs.append(WarningSign(
                category="UPI Payment Manipulation",
                severity="Critical",
                indicator="UPI Collect / Refund Request Detected",
                explanation="Scammers send UPI payment requests claiming you need to approve them to receive money. Approving transfers your money to the scammer.",
                evidence="UPI payment request language"
            ))

        # 3. URL presence and structure inside message
        urls = re.findall(r'(https?://[^\s]+|www\.[^\s]+|[a-zA-Z0-9\-\.]+\.[a-zA-Z]{2,4}/[^\s]*)', cleaned_text)
        if urls:
            for url in urls:
                lower_url = url.lower()
                is_shortener = any(s in lower_url for s in SHORTENER_DOMAINS)
                has_suspicious_ext = any(ext in lower_url for ext in SUSPICIOUS_SMS_EXTENSIONS)
                has_ip = bool(re.search(r'\b\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\b', lower_url))

                if is_shortener or has_suspicious_ext or has_ip:
                    score += 25
                    warning_signs.append(WarningSign(
                        category="Suspicious Link in SMS",
                        severity="High",
                        indicator="Obfuscated / High-Risk Web Link",
                        explanation="The link hides its true destination using a shortener, IP address, or suspicious extension commonly used in phishing campaigns.",
                        evidence=url
                    ))
                else:
                    score += 15
                    warning_signs.append(WarningSign(
                        category="External Link",
                        severity="Medium",
                        indicator="Direct Web Link in Message",
                        explanation="Genuine Indian banks do not send raw links asking users to log in or update documents due to RBI security guidelines.",
                        evidence=url
                    ))

        # 4. Phone number / WhatsApp redirect bait
        phone_matches = re.findall(r'(\+?91[\-\s]?)?[6-9]\d{9}', cleaned_text)
        if phone_matches and any(call_word in lower_text for call_word in ["call", "contact", "dial", "whatsapp", "helpline", "officer"]):
            score += 15
            warning_signs.append(WarningSign(
                category="Fake Helpline Number",
                severity="Medium",
                indicator="Unverified Contact Number Provided",
                explanation="Scammers provide personal mobile numbers masked as 'official customer care' or 'electricity officer' numbers.",
                evidence="Contact instruction with personal number"
            ))

        # Check if this is a standard informational transaction alert (credit/debit notification with no action requests)
        is_transaction_notice = bool(re.search(r'\b(credited with|debited for|debited with|available balance|avl bal|a/c xx\d*|account xx\d*)\b', lower_text))
        has_urgency_or_panic = any(w.category in ["Urgency Indicator", "Fake KYC / Verification", "Credential / OTP Theft", "UPI Payment Manipulation", "Utility Bill Scam"] for w in warning_signs)
        if is_transaction_notice and not has_urgency_or_panic and not urls:
            warning_signs = []
            score = 0

        # Cap score between 0 and 100
        final_score = min(score, 100)

        # Classify risk level
        if final_score >= 50 or any(ws.severity == "Critical" for ws in warning_signs):
            risk_level = RiskLevel.HIGH
        elif final_score >= 20 or len(warning_signs) >= 1:
            risk_level = RiskLevel.SUSPICIOUS
        else:
            risk_level = RiskLevel.LOW
            final_score = max(0, final_score)

        # Generate Recommendations & Tips
        recommended_actions = self._build_recommendations(risk_level, warning_signs)
        safety_tips = self._build_safety_tips(warning_signs)
        summary = get_localized_summary(risk_level.value, detected_lang)

        return AnalysisResponse(
            risk_level=risk_level,
            risk_score=final_score,
            summary=summary,
            warning_signs=warning_signs,
            recommended_actions=recommended_actions,
            safety_tips=safety_tips,
            detected_language=detected_lang,
            ai_enhanced=False,
            ai_status_message="Evaluated using BoloSafe Explainable Rule Engine",
            raw_input=cleaned_text
        )

    def _detect_language(self, text: str, preferred: str) -> str:
        # Check Devanagari script (Hindi, Marathi, Sanskrit)
        if re.search(r'[\u0900-\u097F]', text):
            return "hi"
        # Telugu script
        if re.search(r'[\u0C00-\u0C7F]', text):
            return "te"
        # Tamil script
        if re.search(r'[\u0B80-\u0BFF]', text):
            return "ta"
        # Kannada script
        if re.search(r'[\u0C80-\u0CFF]', text):
            return "kn"
        # Bengali / Assamese script
        if re.search(r'[\u0980-\u09FF]', text):
            return "bn"
        # Odia script
        if re.search(r'[\u0B00-\u0B7F]', text):
            return "or"
        # Default to user's explicitly selected preferred language or English
        return preferred or "en"

    def _build_recommendations(self, risk: RiskLevel, warnings: List[WarningSign]) -> List[str]:
        if risk == RiskLevel.HIGH:
            return [
                "DO NOT CLICK any link or dial numbers mentioned in this message.",
                "NEVER share your OTP, UPI PIN, ATM PIN, or banking passwords with anyone.",
                "DO NOT install any application (like AnyDesk, TeamViewer, or APK files) suggested by the sender.",
                "If financial loss occurred, call national cyber helpline 1930 immediately.",
                "Report this fraudulent sender to your telecom operator and on cybercrime.gov.in."
            ]
        elif risk == RiskLevel.SUSPICIOUS:
            return [
                "Do not respond directly to this message or click enclosed links.",
                "Verify the claim by logging into your official banking app or visiting the official branch.",
                "Call the customer care number printed on the back of your debit card, NOT the number in the SMS.",
                "Block and report the sender number on WhatsApp / SMS."
            ]
        else:
            return [
                "While no obvious scam signals were found, stay alert.",
                "Never share OTP or PIN even if a future message asks for it.",
                "Verify sender details before clicking any attached files."
            ]

    def _build_safety_tips(self, warnings: List[WarningSign]) -> List[str]:
        tips = [
            "RBI Rule: Banks never ask you to update KYC, PAN, or Aadhaar through SMS links.",
            "UPI Golden Rule: Entering your UPI PIN always DEBITS money from your account, never credits it."
        ]
        categories = {w.category for w in warnings}
        if "Credential / OTP Theft" in categories:
            tips.append("Bank officials or customer care representatives will NEVER ask for your OTP.")
        if "Utility Bill Scam" in categories:
            tips.append("Electricity boards never disconnect power within 2 hours without prior official paper notices.")
        if "Malicious App / Remote Access" in categories:
            tips.append("Screen-sharing apps allow remote hackers to view your screen, SMS, and banking passwords.")
        return tips

message_detector = MessageDetector()
