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


_WARNING_CATEGORY_MAP = {
    "hi": {
        "Impersonation": "नकली पहचान (Impersonation)",
        "Urgency Indicator": "तत्काल दबाव / घबराहट का संकेत",
        "Fake KYC / Verification": "नकली KYC / सत्यापन धोखाधड़ी",
        "Credential / OTP Theft": "OTP / पासवर्ड चोरी का प्रयास",
        "UPI Payment Manipulation": "UPI भुगतान हेरफेर (धोखाधड़ी)",
        "Lottery / Prize Scam": "लॉटरी / इनाम धोखाधड़ी",
        "Malicious App / Remote Access": "खतरनाक ऐप / रिमोट एक्सेस",
        "Utility Bill Scam": "बिजली / यूटिलिटी बिल धोखाधड़ी",
        "Suspicious Link in SMS": "SMS में संदिग्ध लिंक",
        "External Link": "संदेश में बाहरी लिंक",
        "Fake Helpline Number": "नकली हेल्पलाइन नंबर",
        "Host Structure": "होस्ट संरचना जोखिम",
        "Obfuscation": "लिंक छिपाना (URL Shortener)",
        "Domain Extension": "खतरनाक डोमेन एक्सटेंशन",
        "Impersonation / Lookalike": "ब्रांड की नकल (Lookalike)",
        "Domain Structure": "संदिग्ध डोमेन संरचना",
        "Sensitive Path Elements": "संवेदनशील फ़िशिंग पथ",
        "URL Obfuscation": "URL में भ्रामक अक्षर",
        "IDN Homograph Attack": "हमशक्ल डोमेन हमला (Homograph)",
        "Malformed Link": "अमान्य / टूटा हुआ लिंक",
    },
    "te": {
        "Impersonation": "నకిలీ గుర్తింపు (Impersonation)",
        "Urgency Indicator": "అత్యవసర ఒత్తిడి సంకేతం",
        "Fake KYC / Verification": "నకిలీ KYC / ధృవీకరణ మోసం",
        "Credential / OTP Theft": "OTP / పాస్‌వర్డ్ దొంగతనం ప్రయత్నం",
        "UPI Payment Manipulation": "UPI చెల్లింపు మోసం",
        "Lottery / Prize Scam": "లాటరీ / బహుమతి మోసం",
        "Malicious App / Remote Access": "హానికరమైన యాప్ / రిమోట్ యాక్సెస్",
        "Utility Bill Scam": "విద్యుత్ / యుటిలిటీ బిల్లు మోసం",
        "Suspicious Link in SMS": "SMS లో అనుమానాస్పద లింక్",
        "External Link": "సందేశంలో బాహ్య లింక్",
        "Fake Helpline Number": "నకిలీ హెల్ప్‌లైన్ నంబర్",
        "Host Structure": "హోస్ట్ నిర్మాణ ప్రమాదం",
        "Obfuscation": "లింక్ దాచిపెట్టడం (URL Shortener)",
        "Domain Extension": "ప్రమాదకరమైన డొమైన్ ఎక్స్‌టెన్షన్",
        "Impersonation / Lookalike": "నకిలీ బ్రాండ్ అనుకరణ (Lookalike)",
        "Domain Structure": "అనుమానాస్పద డొమైన్ నిర్మాణం",
        "Sensitive Path Elements": "సున్నితమైన ఫిషింగ్ పాత్",
        "URL Obfuscation": "URL మభ్యపెట్టడం",
        "IDN Homograph Attack": "నకిలీ అక్షరాల డొమైన్ దాడి",
        "Malformed Link": "తప్పుగా ఉన్న URL ఫార్మాట్",
    },
}

_WARNING_EXPLANATION_MAP = {
    "hi": {
        "Urgency Indicator": "ठग कृत्रिम घबराहट पैदा करते हैं ताकि आप बिना सोचे-समझे जल्दी कदम उठा लें।",
        "Fake KYC / Verification": "असली बैंक कभी भी SMS लिंक या फोन कॉल के जरिए KYC अपडेट करने को नहीं कहते।",
        "Credential / OTP Theft": "OTP, UPI PIN या पासवर्ड साझा करने से आपके बैंक खाते का सीधा नियंत्रण ठगों को मिल जाता है।",
        "UPI Payment Manipulation": "UPI का स्वर्णिम नियम: पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN डालने या रिक्वेस्ट स्वीकार करने की जरूरत नहीं होती!",
        "Lottery / Prize Scam": "नकली इनाम और लॉटरी संदेश लोगों को 'प्रोसेसिंग फीस' या टैक्स देने के लिए फंसाते हैं।",
        "Malicious App / Remote Access": "ठग स्क्रीन-शेयरिंग ऐप इंस्टॉल करवाकर आपकी स्क्रीन, OTP और पासवर्ड देख लेते हैं।",
        "Utility Bill Scam": "नकली बिजली कटौती की धमकी देकर ठग फर्जी हेल्पलाइन नंबर पर पैसे वसूलते हैं।",
        "Suspicious Link in SMS": "यह लिंक शॉर्टनर, IP एड्रेस या संदिग्ध एक्सटेंशन का उपयोग करके असली वेबसाइट को छुपाता है।",
        "External Link": "RBI सुरक्षा नियमों के अनुसार, असली भारतीय बैंक लॉगिन या दस्तावेज़ अपडेट के लिए SMS में सीधे लिंक नहीं भेजते।",
        "Fake Helpline Number": "ठग व्यक्तिगत मोबाइल नंबर को 'कस्टमर केयर' या 'बिजली अधिकारी' बताकर देते हैं।",
        "Host Structure": "असली संस्थाएं रजिस्टर्ड डोमेन नाम (जैसे sbi.co.in) का उपयोग करती हैं, न कि कच्चे IP एड्रेस का।",
        "Obfuscation": "यह लिंक URL शॉर्टनर सेवा के पीछे छुपा है, जिससे असली वेबसाइट दिखाई नहीं देती।",
        "Domain Structure": "ठग असली ब्रांड नाम को जटिल सबडोमेन या कई हाइफन में मिलाकर उपयोगकर्ताओं को भ्रमित करते हैं।",
        "Sensitive Path Elements": "इस URL का पथ संवेदनशील लॉगिन, KYC अपडेट या भुगतान संग्रह को निशाना बनाता है।",
        "URL Obfuscation": "URL में '@' अक्षर पहले के टेक्स्ट को अनदेखा कर आगे दिए गए डोमेन पर भेजता है।",
        "IDN Homograph Attack": "यह परिचित वेबसाइटों की नकल करने के लिए दिखने में समान विदेशी अक्षरों का उपयोग करता है।",
        "Malformed Link": "दिए गए इनपुट से कोई मान्य डोमेन प्राप्त नहीं हो सका।",
    },
    "te": {
        "Urgency Indicator": "మీరు ఆలోచించకుండా త్వరపడి స్పందించేలా మోసగాళ్లు కృత్రిమ అత్యవసర పరిస్థితిని సృష్టిస్తారు.",
        "Fake KYC / Verification": "అసలైన బ్యాంకులు SMS లింకులు లేదా ఫోన్ కాల్స్ ద్వారా KYC అప్‌డేట్ చేయమని ఎప్పుడూ అడగవు.",
        "Credential / OTP Theft": "OTP, UPI PIN లేదా పాస్‌వర్డ్‌లను పంచుకోవడం వల్ల మీ బ్యాంక్ ఖాతాపై మోసగాళ్లకు నేరుగా నియంత్రణ లభిస్తుంది.",
        "UPI Payment Manipulation": "UPI ముఖ్య నియమం: డబ్బు పొందడానికి మీరు ఎప్పుడూ UPI PIN ఎంటర్ చేయాల్సిన అవసరం లేదా రిక్వెస్ట్ ఆమోదించాల్సిన అవసరం లేదు!",
        "Lottery / Prize Scam": "నకిలీ బహుమతి మరియు లాటరీ సందేశాలు 'ప్రాసెసింగ్ ఫీజు' చెల్లించమని బాధితులను మోసం చేస్తాయి.",
        "Malicious App / Remote Access": "స్క్రీన్-షేరింగ్ యాప్‌లను ఇన్‌స్టాల్ చేయించి మోసగాళ్లు మీ పాస్‌వర్డ్‌లు మరియు OTPలను దొంగిలిస్తారు.",
        "Utility Bill Scam": "నకిలీ కరెంట్ కట్ బెదిరింపులతో మోసగాళ్లు నకిలీ హెల్ప్‌లైన్ నంబర్లకు డబ్బు వసూలు చేస్తారు.",
        "Suspicious Link in SMS": "ఈ లింక్ షార్ట్‌నర్, IP చిరునామా లేదా అనుమానాస్పద ఎక్స్‌టెన్షన్‌తో అసలు గమ్యాన్ని దాచిపెడుతుంది.",
        "External Link": "RBI భద్రతా నిబంధనల ప్రకారం, అసలైన భారతీయ బ్యాంకులు లాగిన్ లేదా పత్రాల అప్‌డేట్ కోసం SMSలో డైరెక్ట్ లింకులు పంపవు.",
        "Fake Helpline Number": "మోసగాళ్లు వ్యక్తిగత మొబైల్ నంబర్లను 'అధికారిక కస్టమర్ కేర్'గా చూపిస్తారు.",
        "Host Structure": "అసలైన సంస్థలు రిజిస్టర్డ్ డొమైన్ పేర్లను (ఉదా. sbi.co.in) వాడతాయి, నేరుగా IP చిరునామాలను కాదు.",
        "Obfuscation": "ఈ లింక్ URL షార్ట్‌నర్ వెనుక అసలు వెబ్‌సైట్‌ను దాచిపెడుతుంది.",
        "Domain Structure": "వినియోగదారులను గందరగోళానికి గురిచేయడానికి మోసగాళ్లు సంక్లిష్ట సబ్‌డొమైన్లు లేదా అధిక హైఫన్‌లను వాడతారు.",
        "Sensitive Path Elements": "ఈ URL పాత్ సున్నితమైన లాగిన్ వివరాలు, KYC అప్‌డేట్లు లేదా చెల్లింపులను లక్ష్యంగా చేసుకుంటుంది.",
        "URL Obfuscation": "URL లోని '@' గుర్తు ముందున్న టెక్స్ట్‌ను విస్మరించి తర్వాత ఉన్న డొమైన్‌కు మళ్లిస్తుంది.",
        "IDN Homograph Attack": "తెలిసిన వెబ్‌సైట్‌లను అనుకరించడానికి ఒకేలా కనిపించే విదేశీ అక్షరాలను ఉపయోగిస్తుంది.",
        "Malformed Link": "ఇచ్చిన ఇన్‌పుట్ నుండి సరైన డొమైన్‌ను గుర్తించలేకపోయాము.",
    },
}

_STATIC_INDICATOR_MAP = {
    "hi": {
        "UPI Collect / Refund Request Detected": "UPI कलेक्ट / रिफंड अनुरोध पाया गया",
        "Obfuscated / High-Risk Web Link": "छुपा हुआ / उच्च-जोखिम वाला वेब लिंक",
        "Direct Web Link in Message": "संदेश में सीधा वेब लिंक",
        "Unverified Contact Number Provided": "असत्यापित संपर्क नंबर दिया गया",
        "Raw IP Address Used Instead of Domain Name": "डोमेन नाम के बजाय कच्चा IP एड्रेस",
        "URL Shortener Detected": "URL शॉर्टनर पाया गया",
        "Unusually Complex Subdomain Hierarchy": "असामान्य रूप से जटिल सबडोमेन संरचना",
        "Contains '@' Character": "URL में '@' अक्षर मौजूद है",
        "Excessive Hyphenation in Domain": "डोमेन में अत्यधिक हाइफन (-)",
        "Internationalized Domain Name (Punycode)": "अंतर्राष्ट्रीयकृत डोमेन नाम (Punycode)",
        "Invalid URL Format": "अमान्य URL प्रारूप",
    },
    "te": {
        "UPI Collect / Refund Request Detected": "UPI కలెక్ట్ / రీఫండ్ అభ్యర్థన గుర్తించబడింది",
        "Obfuscated / High-Risk Web Link": "దాచబడిన / అత్యధిక ప్రమాదకర వెబ్ లింక్",
        "Direct Web Link in Message": "సందేశంలో నేరుగా వెబ్ లింక్",
        "Unverified Contact Number Provided": "ధృవీకరించని సంప్రదింపు నంబర్",
        "Raw IP Address Used Instead of Domain Name": "డొమైన్ పేరుకు బదులుగా నేరుగా IP చిరునామా",
        "URL Shortener Detected": "URL షార్ట్‌నర్ గుర్తించబడింది",
        "Unusually Complex Subdomain Hierarchy": "అసాధారణమైన సంక్లిష్ట సబ్‌డొమైన్ నిర్మాణం",
        "Contains '@' Character": "URL లో '@' గుర్తు ఉంది",
        "Excessive Hyphenation in Domain": "డొమైన్‌లో అధిక హైఫన్లు (-)",
        "Internationalized Domain Name (Punycode)": "అంతర్జాతీయ డొమైన్ పేరు (Punycode)",
        "Invalid URL Format": "చెల్లని URL ఫార్మాట్",
    },
}


def localize_warning_sign(ws, lang_code: str):
    """Return a WarningSign with user-facing text localized for hi/te while preserving severity & evidence."""
    if lang_code not in ("hi", "te"):
        return ws

    raw_cat = ws.category
    raw_ind = ws.indicator
    loc_cat = _WARNING_CATEGORY_MAP[lang_code].get(raw_cat, raw_cat)
    loc_ind = _STATIC_INDICATOR_MAP[lang_code].get(raw_ind)
    loc_exp = _WARNING_EXPLANATION_MAP[lang_code].get(raw_cat)

    # Handle dynamic indicators/explanations
    if loc_ind is None:
        if raw_ind.startswith("Claims to be from "):
            inst = raw_ind[len("Claims to be from "):]
            if lang_code == "hi":
                loc_ind = f"{inst} होने का दावा"
                loc_exp = f"संदेश {inst} का प्रतिनिधित्व करने का दावा करता है और तत्काल कार्रवाई या बाहरी लिंक देता है। ठग भरोसेमंद ब्रांड की नकल करते हैं।"
            else:
                loc_ind = f"{inst} పేరుతో నకిలీ సందేశం"
                loc_exp = f"ఈ సందేశం {inst} నుండి వచ్చినట్లు నటిస్తూ అత్యవసర చర్య లేదా బాహ్య లింక్‌ను ఇస్తోంది. మోసగాళ్లు నమ్మకమైన బ్రాండ్‌లను అనుకరిస్తారు."
        elif raw_ind.startswith("High-Risk Domain Extension ("):
            tld = raw_ind[len("High-Risk Domain Extension ("):-1]
            if lang_code == "hi":
                loc_ind = f"उच्च-जोखिम वाला डोमेन एक्सटेंशन ({tld})"
                loc_exp = f"डोमेन '{tld}' पर समाप्त होता है, जिसका उपयोग ठग अक्सर अस्थायी फ़िशिंग वेबसाइटों के लिए करते हैं।"
            else:
                loc_ind = f"ప్రమాదకరమైన డొమైన్ ఎక్స్‌టెన్షన్ ({tld})"
                loc_exp = f"ఈ డొమైన్ '{tld}' తో ముగుస్తుంది; నకిలీ ఫిషింగ్ వెబ్‌సైట్‌ల కోసం మోసగాళ్లు దీనిని ఎక్కువగా వాడతారు."
        elif raw_ind.startswith("Deceptive Brand Lookalike ("):
            brand = raw_ind[len("Deceptive Brand Lookalike ("):-1]
            if lang_code == "hi":
                loc_ind = f"भ्रामक ब्रांड नकल ({brand})"
                loc_exp = f"डोमेन या पथ में '{brand}' का उल्लेख है, लेकिन यह आधिकारिक पंजीकृत डोमेन नहीं है। यह फ़िशिंग का स्पष्ट संकेत है।"
            else:
                loc_ind = f"నకిలీ బ్రాండ్ అనుకరణ ({brand})"
                loc_exp = f"డొమైన్ లేదా పాత్‌లో '{brand}' పేరు ఉంది, కానీ ఇది అధికారిక డొమైన్ కాదు. ఇది స్పష్టమైన ఫిషింగ్ సంకేతం."
        elif raw_ind.startswith("Phishing Bait Keywords in URL Path ("):
            kws = raw_ind[len("Phishing Bait Keywords in URL Path ("):-1]
            loc_ind = (
                f"URL पथ में संदिग्ध फ़िशिंग शब्द ({kws})"
                if lang_code == "hi"
                else f"URL పాత్‌లో ఫిషింగ్ పదాలు ({kws})"
            )
        else:
            # Pattern-matched threat categories reuse localized category as indicator
            loc_ind = loc_cat

    if loc_exp is None:
        loc_exp = ws.explanation

    return ws.model_copy(update={
        "category": loc_cat,
        "indicator": loc_ind,
        "explanation": loc_exp,
    })


def get_localized_url_recommendations(risk_level: str, lang_code: str) -> List[str]:
    is_high = "HIGH" in risk_level
    is_susp = "SUSPICIOUS" in risk_level
    if lang_code == "hi":
        if is_high:
            return [
                "इस वेबसाइट को न खोलें और न ही ब्राउज़ करें।",
                "अपना लॉगिन पासवर्ड, PAN कार्ड, आधार नंबर या कार्ड विवरण न डालें।",
                "यदि आपने इस साइट पर पासवर्ड डाला है, तो तुरंत आधिकारिक पोर्टल से पासवर्ड बदलें।",
                "यदि आपने कोई भुगतान किया है, तो तुरंत अपने बैंक को सूचित करें और 1930 पर कॉल करें।"
            ]
        if is_susp:
            return [
                "डोमेन की सटीक वर्तनी जांचे बिना इस वेबसाइट को न खोलें।",
                "लिंक पर क्लिक करने के बजाय कंपनी की आधिकारिक वेबसाइट सीधे सर्च करें।",
                "जांचें कि डोमेन आपके बैंक पासबुक या डेबिट कार्ड पर लिखे आधिकारिक पते से मेल खाता है या नहीं।"
            ]
        return [
            "कोई स्पष्ट खतरा नहीं मिला, लेकिन यह 100% सुरक्षित होने की गारंटी नहीं है।",
            "कोई भी संवेदनशील जानकारी डालने से पहले URL की दोबारा जांच करें।",
            "लॉगिन करते समय टू-फैक्टर ऑथेंटिकेशन (2FA) का उपयोग करें।"
        ]
    if lang_code == "te":
        if is_high:
            return [
                "ఈ వెబ్‌సైట్‌ను ఎట్టి పరిస్థితుల్లోనూ తెరవవద్దు.",
                "మీ లాగిన్ వివరాలు, PAN కార్డ్, ఆధార్ నంబర్ లేదా కార్డ్ వివరాలను నమోదు చేయవద్దు.",
                "మీరు ఈ సైట్‌లో పాస్‌వర్డ్ ఇచ్చి ఉంటే వెంటనే అధికారిక పోర్టల్‌లో మార్చండి.",
                "ఏదైనా చెల్లింపు జరిగితే వెంటనే బ్యాంకుకు తెలియజేసి 1930కి కాల్ చేయండి."
            ]
        if is_susp:
            return [
                "డొమైన్ స్పెల్లింగ్‌ను పూర్తిగా నిర్ధారించుకోకుండా ఈ వెబ్‌సైట్‌ను తెరవవద్దు.",
                "లింక్‌పై క్లిక్ చేయకుండా కంపెనీ అధికారిక వెబ్‌సైట్‌ను నేరుగా వెతకండి.",
                "మీ బ్యాంక్ పాస్‌బుక్ లేదా డెబిట్ కార్డ్‌పై ఉన్న అధికారిక చిరునామాతో డొమైన్ సరిపోలుతుందో లేదో చూడండి."
            ]
        return [
            "స్పష్టమైన ప్రమాద సంకేతాలు కనిపించలేదు, కానీ ఇది 100% సురక్షితమని హామీ కాదు.",
            "సున్నితమైన వివరాలు ఇచ్చే ముందు URL సరైనదేనా అని నిర్ధారించుకోండి.",
            "లాగిన్ అయ్యేటప్పుడు 2FA భద్రతను ఉపయోగించండి."
        ]
    return []


def get_localized_url_tips(lang_code: str) -> List[str]:
    if lang_code == "hi":
        return [
            "महत्वपूर्ण: HTTPS लॉक का मतलब केवल कनेक्शन एन्क्रिप्टेड होना है, यह नहीं कि वेबसाइट असली है। 80% से अधिक फ़िशिंग साइटें HTTPS का उपयोग करती हैं।",
            "संदिग्ध लिंक सीधे न खोलें। अपने बैंक और सरकारी पोर्टल को बुकमार्क करें।",
            "आधिकारिक भारतीय सरकारी वेबसाइटें हमेशा '.gov.in' या '.nic.in' पर समाप्त होती हैं।"
        ]
    if lang_code == "te":
        return [
            "ముఖ్యమైన విషయం: HTTPS తాళం గుర్తు అంటే కనెక్షన్ ఎన్‌క్రిప్ట్ అయిందని మాత్రమే, వెబ్‌సైట్ అసలైనదని కాదు. చాలా ఫిషింగ్ సైట్లు HTTPS వాడుతున్నాయి.",
            "అనుమానాస్పద లింక్‌లను నేరుగా తెరవవద్దు. మీ అధికారిక బ్యాంక్ పోర్టల్‌ను బుక్‌మార్క్ చేసుకోండి.",
            "అధికారిక భారత ప్రభుత్వ వెబ్‌సైట్‌లు ఎప్పుడూ '.gov.in' లేదా '.nic.in' తో ముగుస్తాయి."
        ]
    return [
        "CRITICAL: An HTTPS padlock ONLY means the connection is encrypted, NOT that the website is trustworthy. Over 80% of modern phishing sites use HTTPS.",
        "Never open suspicious links directly. Bookmark your genuine bank and government portals.",
        "Official Indian government sites always end in '.gov.in' or '.nic.in'."
    ]
