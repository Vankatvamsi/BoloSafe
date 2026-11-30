"""
Message Detection Engine for BoloSafe.
Explainable rule-based cybersecurity analysis for SMS, WhatsApp, bank notices, and payment messages.
Evaluates threat indicators: KYC panic, OTP extraction, UPI collect requests, utility disconnection threats,
lottery/prize baits, remote-desktop app installations, shortened links, and bank impersonation.
"""

import re
from typing import List, Tuple
from app.models.schemas import RiskLevel, WarningSign, AnalysisResponse
from app.detection.multilingual_helper import (
    MULTILINGUAL_PATTERNS,
    get_localized_summary,
    localize_warning_sign,
)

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
        recommended_actions = self._build_recommendations(risk_level, warning_signs, detected_lang)
        safety_tips = self._build_safety_tips(warning_signs, detected_lang)
        summary = get_localized_summary(risk_level.value, detected_lang)
        localized_warnings = [localize_warning_sign(ws, detected_lang) for ws in warning_signs]

        return AnalysisResponse(
            risk_level=risk_level,
            risk_score=final_score,
            summary=summary,
            warning_signs=localized_warnings,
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

    def _build_recommendations(self, risk: RiskLevel, warnings: List[WarningSign], lang: str = "en") -> List[str]:
        if lang == "hi":
            if risk == RiskLevel.HIGH:
                return [
                    "इस संदेश में दिए गए किसी भी लिंक पर क्लिक न करें और न ही दिए गए नंबर पर कॉल करें।",
                    "अपना OTP, UPI PIN, ATM PIN या बैंकिंग पासवर्ड कभी किसी के साथ साझा न करें।",
                    "भेजने वाले के कहने पर AnyDesk, TeamViewer या कोई भी APK ऐप डाउनलोड न करें।",
                    "यदि पैसे कट गए हैं, तो तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें।",
                    "इस धोखाधड़ी वाले नंबर की रिपोर्ट cybercrime.gov.in पर करें।"
                ]
            elif risk == RiskLevel.SUSPICIOUS:
                return [
                    "इस संदेश का सीधे जवाब न दें और न ही किसी लिंक पर क्लिक करें।",
                    "अपने आधिकारिक बैंकिंग ऐप में लॉगिन करके या बैंक शाखा जाकर जानकारी की पुष्टि करें।",
                    "SMS में दिए गए नंबर के बजाय अपने डेबिट कार्ड के पीछे लिखे कस्टमर केयर नंबर पर कॉल करें।",
                    "WhatsApp / SMS पर भेजने वाले नंबर को ब्लॉक और रिपोर्ट करें।"
                ]
            else:
                return [
                    "हालांकि कोई स्पष्ट धोखाधड़ी का संकेत नहीं मिला, फिर भी सतर्क रहें।",
                    "भविष्य में भी कोई संदेश मांगे तो OTP या PIN साझा न करें।",
                    "किसी भी अटैचमेंट को खोलने से पहले भेजने वाले की पुष्टि करें।"
                ]
        elif lang == "te":
            if risk == RiskLevel.HIGH:
                return [
                    "ఈ సందేశంలోని ఏ లింక్‌పైనా క్లిక్ చేయవద్దు మరియు అందులో ఉన్న నంబర్లకు కాల్ చేయవద్దు.",
                    "మీ OTP, UPI PIN, ATM PIN లేదా బ్యాంకింగ్ పాస్‌వర్డ్‌లను ఎవరితోనూ ఎప్పుడూ షేర్ చేయవద్దు.",
                    "పంపినవారు చెప్పిన AnyDesk, TeamViewer లేదా APK యాప్‌లను ఇన్‌స్టాల్ చేయవద్దు.",
                    "ఆర్థిక నష్టం జరిగితే వెంటనే జాతీయ సైబర్ హెల్ప్‌లైన్ 1930కు కాల్ చేయండి.",
                    "ఈ మోసపూరిత నంబర్‌ను cybercrime.gov.in లో రిపోర్ట్ చేయండి."
                ]
            elif risk == RiskLevel.SUSPICIOUS:
                return [
                    "ఈ సందేశానికి నేరుగా స్పందించవద్దు లేదా లింక్‌లపై క్లిక్ చేయవద్దు.",
                    "మీ అధికారిక బ్యాంకింగ్ యాప్ ద్వారా లేదా బ్యాంక్ బ్రాంచ్‌కు వెళ్లి నిర్ధారించుకోండి.",
                    "SMS లో ఉన్న నంబర్‌కు కాకుండా మీ డెబిట్ కార్డ్ వెనుక ఉన్న కస్టమర్ కేర్ నంబర్‌కు కాల్ చేయండి.",
                    "WhatsApp / SMS లో పంపిన నంబర్‌ను బ్లాక్ చేసి రిపోర్ట్ చేయండి."
                ]
            else:
                return [
                    "స్పష్టమైన మోసపూరిత సంకేతాలు కనిపించకపోయినా అప్రమత్తంగా ఉండండి.",
                    "భవిష్యత్తులో ఏ సందేశం అడిగినా OTP లేదా PIN చెప్పవద్దు.",
                    "ఏదైనా ఫైల్ లేదా లింక్ తెరిచే ముందు పంపినవారి వివరాలను నిర్ధారించుకోండి."
                ]

        native_recommendations = {
            "bn": ["এই বার্তার লিংকগুলিতে ক্লিক করবেন না।","OTP বা UPI PIN কারও সাথে শেয়ার করবেন না।","আর্থিক ক্ষতি হলে এখনই 1930 নম্বরে কল করুন।","cybercrime.gov.in-এ এই ফ্রড রিপোর্ট করুন।"],
            "ta": ["இந்தச் செய்தியில் உள்ள இணைப்புகளைக் கிளிக் செய்யாதீர்கள்.","OTP அல்லது UPI PIN யாருடனும் பகிராதீர்கள்.","நிதி நஷ்டம் ஏற்பட்டால் உடனே 1930 அழைக்கவும்.","இந்தச் செய்தியை cybercrime.gov.in இல் புகாரளிக்கவும்."],
            "kn": ["ಈ ಸಂದೇಶದ ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ.","OTP ಅಥವಾ UPI PIN ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.","ಹಣ ನಷ್ಟವಾದರೆ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ.","ಈ ಮೋಸವನ್ನು cybercrime.gov.in ನಲ್ಲಿ ವರದಿ ಮಾಡಿ."],
            "mr": ["या संदेशातील लिंकवर क्लिक करू नका.","OTP किंवा UPI PIN कोणाशीही शेअर करू नका.","पैशांचे नुकसान झाले तर लगेच 1930 वर कॉल करा.","हा घोटाळा cybercrime.gov.in वर नोंदवा."],
            "gu": ["આ મેસેજની લિંક પર ક્લિક કરશો નહીં.","OTP અથવા UPI PIN ક્યારેય કોઈને આપશો નહીં.","નાણાકીય નુકસાન થયું હોય તો તરત 1930 પર કૉલ કરો.","આ धोखाधड़ी cybercrime.gov.in પર રિપોર્ટ કરો."],
            "ml": ["ഈ സന്ദേശത്തിലെ ലിങ്കുകളിൽ ക്ലിക്ക് ചെയ്യരുത്.","OTP അല്ലെങ്കിൽ UPI PIN ആരുമായും പങ്കിടരുത്.","പണം നഷ്ടപ്പെട്ടാൽ ഉടൻ 1930 ൽ വിളിക്കുക.","cybercrime.gov.in-ൽ ഈ തട്ടിപ്പ് റിപ്പോർട്ട് ചെയ്യുക."],
            "pa": ["ਇਸ ਸੁਨੇਹੇ ਦੀ ਕਿਸੇ ਲਿੰਕ 'ਤੇ ਕਲਿੱਕ ਨਾ ਕਰੋ.","OTP ਜਾਂ UPI PIN ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ.","ਪੈਸੇ ਗੁਆਏ ਤਾਂ ਤੁਰੰਤ 1930 'ਤੇ ਕਾਲ ਕਰੋ.","cybercrime.gov.in 'ਤੇ ਇਸ ਧੋਖੇ ਦੀ ਰਿਪੋਰਟ ਕਰੋ."],
            "or": ["ଏହି ସନ୍ଦେଶର ଲିଙ୍କକୁ କ୍ଲିକ୍ କରନ୍ତୁ ନାହିଁ.","OTP କିମ୍ବା UPI PIN କାହାକୁ ଦିଅନ୍ତୁ ନାହିଁ.","ପଇସା ହଜିଗଲେ 1930 କୁ କଲ କରନ୍ତୁ.","cybercrime.gov.in ରେ ଏହି ଠକାମି ରିପୋର୍ଟ କରନ୍ତୁ."],
            "as": ["এই বাৰ্তাৰ লিংকত ক্লিক নকৰিব.","OTP বা UPI PIN কাকো দিয় নকৰিব.","পইসা হেৰুৱালে তৎক্ষণাত 1930ত কল কৰক.","cybercrime.gov.inত এই প্ৰতাৰণা অভিযোগ কৰক."],
            "ur": ["اس پیغام کے لنک پر کلک نہ کریں۔","OTP یا UPI PIN کسی کے ساتھ شیئر نہ کریں۔","مالی نقصان ہو تو فوراً 1930 پر کال کریں۔","cybercrime.gov.in پر اس فراڈ کی رپورٹ کریں۔"],
            "sa": ["अस्मिन् सन्देशे दत्तेषु बन्धेषु न क्लीक कुर्वन्तु।","OTP अथवा UPI PIN कस्यापि सह न दातव्यम्।","वित्तनाशे जाते शीघ्रं 1930 सम्पर्कयन्तु।","cybercrime.gov.in इत्यत्र प्रवञ्चनां निवेदयन्तु।"]
        }
        if lang in native_recommendations:
            return native_recommendations[lang]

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

    def _build_safety_tips(self, warnings: List[WarningSign], lang: str = "en") -> List[str]:
        if lang == "hi":
            tips = [
                "RBI नियम: बैंक कभी भी SMS लिंक के जरिए KYC, PAN या आधार अपडेट करने को नहीं कहते।",
                "UPI स्वर्णिम नियम: UPI PIN डालने से हमेशा पैसे खाते से कटते हैं, कभी आते नहीं हैं।"
            ]
            categories = {w.category for w in warnings}
            if "Credential / OTP Theft" in categories:
                tips.append("बैंक अधिकारी या कस्टमर केयर कभी आपका OTP नहीं मांगते।")
            if "Utility Bill Scam" in categories:
                tips.append("बिजली विभाग बिना आधिकारिक नोटिस के रातों-रात बिजली नहीं काटता।")
            if "Malicious App / Remote Access" in categories:
                tips.append("स्क्रीन-शेयरिंग ऐप से ठग आपकी स्क्रीन, SMS और बैंकिंग पासवर्ड देख सकते हैं।")
            return tips
        elif lang == "te":
            tips = [
                "RBI నియమం: బ్యాంకులు ఎప్పుడూ SMS లింక్‌ల ద్వారా KYC, PAN లేదా ఆధార్ అప్‌డేట్ చేయమని అడగవు.",
                "UPI ముఖ్య నియమం: UPI PIN ఎంటర్ చేస్తే ఎప్పుడూ మీ ఖాతా నుండి డబ్బు కట్ అవుతుంది, డబ్బు రాదు."
            ]
            categories = {w.category for w in warnings}
            if "Credential / OTP Theft" in categories:
                tips.append("బ్యాంక్ అధికారులు లేదా కస్టమర్ కేర్ ప్రతినిధులు ఎప్పుడూ మీ OTP అడగరు.")
            if "Utility Bill Scam" in categories:
                tips.append("విద్యుత్ శాఖ ముందస్తు అధికారిక నోటీసు లేకుండా రాత్రికి రాత్రే కరెంట్ కట్ చేయదు.")
            if "Malicious App / Remote Access" in categories:
                tips.append("స్క్రీన్-షేరింగ్ యాప్‌ల ద్వారా మోసగాళ్లు మీ స్క్రీన్, SMS మరియు పాస్‌వర్డ్‌లను చూడగలరు.")
            return tips

        native_tips = {
            "bn": ["ব্যাংক SMS লিঙ্কে KYC, PAN বা Aadhaar আপডেট করতে বলে না।","UPI PIN দেওয়া মানে টাকা খরচ; টাকা পাওয়ার জন্য PIN লাগে না।","OTP কোনো ব্যাংক কর্মকর্তা বা কাস্টমার কেয়ার চাইবে না।"],
            "ta": ["வங்கி SMS இணைப்பில் KYC அல்லது PAN கேட்காது.","UPI PIN உள்ளிட்டால் பணம் கணக்கிலிருந்து வெளியேறும்.","எந்த வங்கி அதிகாரியும் OTP கேட்கமாட்டார்கள்."],
            "kn": ["ಬ್ಯಾಂಕ್ SMS ಲಿಂಕ್ ಮೂಲಕ KYC ಅಥವಾ PAN ಕೇಳುವುದಿಲ್ಲ.","UPI PIN ಹಾಕಿದರೆ ಹಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಕಳೆಯುತ್ತದೆ.","ಯಾವುದೇ ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ OTP ಕೇಳುವುದಿಲ್ಲ."],
            "mr": ["बँक SMS लिंकवरून KYC किंवा PAN अपडेट मागत नाही.","UPI PIN टाकल्यास पैसे खात्यातून जातात.","कोणताही बँक अधिकारी OTP मागत नाही."],
            "gu": ["બૅંક SMS લિંક દ્વારા KYC અથવા PAN અપડેટ માંગતી નથી.","UPI PIN નાખવાથી પૈસા ખાતામાંથી કપાય છે.","કોઈ બેંક અધિકારી OTP નથી માંગતો."],
            "ml": ["ബാങ്ക് SMS ലിങ്കിലൂടെ KYC അല്ലെങ്കിൽ PAN ആവശ്യപ്പെടില്ല.","UPI PIN നൽകിയാൽ പണം അക്കൗണ്ടിൽ നിന്ന് പോകും.","ഒരു ബാങ്ക് ഉദ്യോഗസ്ഥനും OTP ചോദിക്കില്ല."],
            "pa": ["ਬੈਂਕ SMS ਲਿੰਕ ਰਾਹੀਂ KYC ਜਾਂ PAN ਨਹੀਂ ਮੰਗਦਾ.","UPI PIN ਪਾਉਣ ਨਾਲ ਪੈਸੇ ਖਾਤੇ ਤੋਂ ਕੱਟਦੇ ਹਨ.","ਕੋਈ ਬੈਂਕ ਅਧਿਕਾਰੀ OTP ਨਹੀਂ ਮੰਗਦਾ."],
            "or": ["ବ୍ୟାଙ୍କ SMS ଲିଙ୍କ ଦ୍ୱାରା KYC କିମ୍ବା PAN ମାଗେନାହିଁ.","UPI PIN ଦେଲେ ପଇସା ଆକାଉଣ୍ଟରୁ କଟିଯାଏ.","କୌଣସି ବ୍ୟାଙ୍କ କର୍ମଚାରୀ OTP ମାଗନ୍ତି ନାହିଁ."],
            "as": ["বেংক SMS লিংকত KYC বা PAN নুশুধিব.","UPI PIN দিলে ধন একাউণ্টৰ পৰা কাটিব.","কোনো বেংক কৰ্মচাৰী OTP নুমাব."],
            "ur": ["بینک SMS لنک سے KYC یا PAN نہیں مانگتا۔","UPI PIN ڈالنے سے پیسے اکاؤنٹ سے نکلتے ہیں۔","کوئی بینک افسر OTP نہیں مانگتا۔"],
            "sa": ["बैंक SMS-बन्धेन KYC वा PAN न याचति।","UPI PIN दानेन वित्तं खातात् निर्गच्छति।","कश्चन बैङ्काधिकारी OTP न याचति।"]
        }
        if lang in native_tips:
            return native_tips[lang]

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
