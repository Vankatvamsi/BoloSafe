"""
Multilingual helper for Indian and international languages.
Contains language mappings, scam keyword lexicons in native scripts and transliterated Roman text,
and fallback message templates for friendly explanations in user's selected language.
"""

from typing import Dict, List, Tuple

SUPPORTED_LANGUAGES = [
    {"code": "en", "name": "English", "native_name": "English", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "hi", "name": "Hindi", "native_name": "हिन्दी", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "te", "name": "Telugu", "native_name": "తెలుగు", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "ta", "name": "Tamil", "native_name": "தமிழ்", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "kn", "name": "Kannada", "native_name": "ಕನ್ನಡ", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "bn", "name": "Bengali", "native_name": "বাংলা", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "mr", "name": "Marathi", "native_name": "मराठी", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "gu", "name": "Gujarati", "native_name": "ગુજરાતી", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "ml", "name": "Malayalam", "native_name": "മലയാളം", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "pa", "name": "Punjabi", "native_name": "ਪੰਜਾਬੀ", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "or", "name": "Odia", "native_name": "ଓଡ଼ିଆ", "speech_recognition": False, "text_to_speech": False, "voice_support_level": "Text Analysis (Voice Engine Limited in Browsers)"},
    {"code": "as", "name": "Assamese", "native_name": "অসমীয়া", "speech_recognition": False, "text_to_speech": False, "voice_support_level": "Text Analysis (Voice Engine Limited in Browsers)"},
    {"code": "ur", "name": "Urdu", "native_name": "اردو", "speech_recognition": True, "text_to_speech": True, "voice_support_level": "Full Voice Support"},
    {"code": "sa", "name": "Sanskrit", "native_name": "संस्कृतम्", "speech_recognition": False, "text_to_speech": False, "voice_support_level": "Text Analysis"}
]

# Multilingual keywords dictionary for detecting cyberthreats across Hindi, Telugu, Odia, Bengali, Tamil, etc. and Romanized variations
MULTILINGUAL_PATTERNS = {
    "urgency": {
        "patterns": [
            "immediately", "urgent", "today itself", "within 24 hours", "account blocked",
            "turant", "aaj hi", "block ho jayega", "turant karein", "samay seema",
            "వెంటనే", "ఈరోజే", "బ్లాక్ చేయబడుతుంది", "24 గంటల్లో",
            "तुरंत", "आज ही", "ब्लॉक हो जाएगा", "बंद हो जाएगा", "अंतिम चेतावनी",
            "शीघ्र", "आजकल", "বন্ধ হয়ে যাবে", "আজি", "ବନ୍ଦ ହୋଇଯିବ", "ତୁରନ୍ତ",
            "உடனடியாக", "இன்றே", "முடக்கப்படும்", "ತಕ್ಷಣ", "ಇಂದೇ", "ಅಮಾನತು"
        ],
        "category": "Urgency Indicator",
        "description": "Scammers create artificial urgency to panic you into taking hasty actions without thinking."
    },
    "kyc": {
        "patterns": [
            "kyc", "pan card", "aadhaar", "update kyc", "kyc pending", "kyc suspended",
            "kyc verify", "kyc update", "aadhaar link", "pan update",
            "केवाईसी", "आधार", "पैन कार्ड", "केवाईसी अपडेट", "खाता ब्लॉक",
            "కేవైసీ", "పాన్ కార్డ్", "ఆధార్", "ఖాతా తాత్కాలికంగా నిలిపివేయబడింది",
            "কেওয়াইসি", "প্যান কার্ড", "আধার", "କେୱାଇସି", "ପାନ କାର୍ଡ"
        ],
        "category": "Fake KYC / Verification",
        "description": "Genuine banks never ask you to update KYC over SMS links or phone calls."
    },
    "otp_pin": {
        "patterns": [
            "otp", "pin", "upi pin", "password", "cvv", "share code", "verification code",
            "secret pin", "4 digit pin", "6 digit pin", "otp bataye", "pin dale",
            "ओटीपी", "पिन", "पासवर्ड", "सीवीवी", "ओटीपी शेयर", "कोड बताएं",
            "ఓటీపీ", "పిన్", "పాస్‌వర్డ్", "యూపీఐ పిన్", "ఓటీపీ ఎవరికీ చెప్పవద్దు",
            "ওটিপি", "পিন", "பாஸ்வேர்ட்", "ரகசிய எண்"
        ],
        "category": "Credential / OTP Theft",
        "description": "Sharing OTP, UPI PIN, or passwords grants direct access to your bank account."
    },
    "upi_scam": {
        "patterns": [
            "upi collect", "approve request", "approve this upi", "upi request", "enter pin to receive",
            "refund credit", "cashback", "receive your refund", "receive refund", "refund of rs",
            "scan qr to receive", "receive money enter pin", "paise lene ke liye pin",
            "upi pin to receive", "accept request", "collect request", "approve payment",
            "पैसे पाने के लिए पिन", "रिफंड", "कैशबैक", "क्यूआर कोड स्कैन करें", "यूपीआई रिक्वेस्ट",
            "డబ్బులు రావడానికి పిన్ నొక్కండి", "రీఫండ్", "యూపీఐ రిక్వెస్ట్", "యూపీఐ పిన్", "పిన్ ఎంటర్ చేయండి",
            "টাকা পাওয়ার জন্য পিন দিন", "பணம் பெற பின்னை உள்ளிடவும்"
        ],
        "category": "UPI Payment Manipulation",
        "description": "Golden rule of UPI: You NEVER need to enter your UPI PIN or approve collect requests to RECEIVE money!"
    },
    "lottery_reward": {
        "patterns": [
            "lottery", "congratulations", "won 25 lakh", "kbc lottery", "lucky draw",
            "gift voucher", "claim prize", "crorepati", "inam", "inaam",
            "बधाई", "लॉटरी", "जीत गए", "इनाम", "लाख रुपये",
            "అభినందనలు", "లాటరీ", "బహుమతి గెలుచుకున్నారు",
            "লটারি", "পুরস্কার", "பரிசு வென்றுள்ளீர்கள்"
        ],
        "category": "Lottery / Prize Scam",
        "description": "Fake prize and lottery messages lure victims into paying 'processing fees' or tax advances."
    },
    "remote_access": {
        "patterns": [
            "anydesk", "teamviewer", "rustdesk", "quicksupport", "screen share",
            "apk download", "download app", "install app", "support assistant",
            "ऐप डाउनलोड करें", "स्क्रीन शेयर", "एनीडेस्क",
            "యాప్ డౌన్‌లోడ్ చేసుకోండి", "ఎనీడెస్క్", "యాప్ ఇన్‌స్టాల్ చేయండి"
        ],
        "category": "Malicious App / Remote Access",
        "description": "Fraudsters trick victims into installing screen-sharing apps to capture passwords and OTPs."
    },
    "electricity_utility": {
        "patterns": [
            "electricity power will be disconnected", "bijli bill", "power cut tonight",
            "electricity officer", "unpaid bill", "contact electricity officer",
            "बिजली बिल", "बिजली काट दी जाएगी", "विद्युत अधिकारी",
            "విద్యుత్ బిల్లు", "కరెంట్ కట్ చేస్తారు", "లైట్ బిల్లు బకాయి"
        ],
        "category": "Utility Bill Scam",
        "description": "Fake electricity disconnection threats scare victims into paying fake helpline operators."
    }
}

LOCALIZED_SUMMARIES = {
    "hi": {
        "HIGH": "चेतावनी! इस संदेश में गंभीर धोखाधड़ी (Scam) के स्पष्ट संकेत पाए गए हैं। कोई भी लिंक न खोलें और पैसे या ओटीपी कभी साझा न करें।",
        "SUSPICIOUS": "सावधानी बरतें! इस संदेश में संदेहास्पद संकेत मिले हैं। किसी भी कार्रवाई से पहले अपने बैंक या संबंधित विभाग से सीधे संपर्क करें।",
        "LOW": "इस संदेश में कोई स्पष्ट दुर्भावनापूर्ण संकेत नहीं मिले हैं। फिर भी, कभी भी अनजान व्यक्तियों के साथ वित्तीय जानकारी साझा न करें।"
    },
    "te": {
        "HIGH": "హెచ్చరిక! ఈ సందేశంలో తీవ్రమైన మోసం (Scam) సంకేతాలు ఉన్నాయి. ఎలాంటి లింక్స్‌పై క్లిక్ చేయకండి మరియు OTP లేదా పిన్ ఎవరికీ చెప్పకండి.",
        "SUSPICIOUS": "జాగ్రత్త! ఈ సందేశంలో అనుమానాస్పద సంకేతాలు గుర్తించబడ్డాయి. స్పందించే ముందు మీ బ్యాంకును సంప్రదించండి.",
        "LOW": "ఈ సందేశంలో స్పష్టమైన మోసపూరిత సంకేతాలు కనిపించలేదు. అయినప్పటికీ, తెలియని వ్యక్తులతో ఆర్థిక వివరాలు పంచుకోవద్దు."
    },
    "en": {
        "HIGH": "WARNING! High risk of fraud or scam detected. Do not click any links, never enter your UPI PIN, and do not share any OTP.",
        "SUSPICIOUS": "CAUTION! Suspicious indicators detected. Independently verify with your bank or the official entity before taking any action.",
        "LOW": "No obvious malicious warning signs detected. However, always exercise caution and never share financial credentials."
    }
}

def get_localized_summary(risk_level: str, lang_code: str) -> str:
    lang = lang_code if lang_code in LOCALIZED_SUMMARIES else "en"
    level_key = "HIGH" if "HIGH" in risk_level else ("SUSPICIOUS" if "SUSPICIOUS" in risk_level else "LOW")
    return LOCALIZED_SUMMARIES[lang].get(level_key, LOCALIZED_SUMMARIES["en"][level_key])
