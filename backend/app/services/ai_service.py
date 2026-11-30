"""
AI Integration Layer for BoloSafe.
Supports optional Google Gemini provider when configured in .env.
If no key is configured, gracefully falls back to the multilingual local cybersecurity engine,
always responding in the user's selected UI language (selectedUiLanguage).
"""

from typing import Dict, Any
from app.config import settings

# Localized fallback safety responses keyed by (topic, language_code)
_LOCALIZED_ADVICE = {
    "otp": {
        "en": (
            "CRITICAL WARNING: NEVER share your OTP with anyone! "
            "No bank official, police officer, or customer service representative will ever ask for your OTP. "
            "If someone is demanding your OTP, they are attempting to authorize an unauthorized transaction or take over your account. "
            "Hang up immediately and block the caller. If you already shared it, call 1930 immediately."
        ),
        "hi": (
            "गंभीर चेतावनी: अपना OTP कभी किसी के साथ साझा न करें! "
            "कोई भी बैंक अधिकारी, पुलिस या कस्टमर केयर कभी आपका OTP नहीं मांगता। "
            "यदि कोई आपसे OTP मांग रहा है, तो वह आपके खाते से पैसे निकालने या खाता हैक करने की कोशिश कर रहा है। "
            "तुरंत कॉल काट दें और नंबर ब्लॉक करें। यदि आपने OTP बता दिया है, तो तुरंत 1930 पर कॉल करें।"
        ),
        "te": (
            "తీవ్ర హెచ్చరిక: మీ OTPని ఎవరితోనూ ఎప్పుడూ షేర్ చేయవద్దు! "
            "ఏ బ్యాంక్ అధికారి, పోలీసు లేదా కస్టమర్ కేర్ ప్రతినిధి మీ OTPని అడగరు. "
            "ఎవరైనా మీ OTP అడిగితే, వారు మీ ఖాతా నుండి డబ్బు దొంగిలించడానికి ప్రయత్నిస్తున్నారు. "
            "వెంటనే ఫోన్ కట్ చేసి నంబర్‌ను బ్లాక్ చేయండి. మీరు ఇప్పటికే OTP చెప్పి ఉంటే వెంటనే 1930కి కాల్ చేయండి."
        ),
        "ta": (
            "முக்கிய எச்சரிக்கை: உங்கள் OTP-ஐ யாருடனும் பகிர வேண்டாம்! "
            "எந்த வங்கி அதிகாரியும் உங்கள் OTP-ஐ கேட்க மாட்டார்கள். "
            "உடனே அழைப்பைத் துண்டிக்கவும். ஏற்கனவே பகிர்ந்திருந்தால் உடனடியாக 1930-க்கு அழைக்கவும்."
        ),
        "kn": (
            "ಗಂಭೀರ ಎಚ್ಚರಿಕೆ: ನಿಮ್ಮ OTP ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ! "
            "ಯಾವುದೇ ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿ ನಿಮ್ಮ OTP ಕೇಳುವುದಿಲ್ಲ. "
            "ತಕ್ಷಣ ಕರೆ ಕಡಿತಗೊಳಿಸಿ. ನೀವು ಈಗಾಗಲೇ OTP ಹಂಚಿಕೊಂಡಿದ್ದರೆ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ."
        ),
        "bn": (
            "সতর্কতা: আপনার OTP কখনো কারও সাথে শেয়ার করবেন না! "
            "কোনো ব্যাংক কর্মকর্তা বা পুলিশ কখনো OTP চায় না। "
            "এখনি কলটি কেটে দিন। ইতিমধ্যে শেয়ার করে থাকলে অবিলম্বে 1930 নম্বরে কল করুন।"
        ),
        "mr": (
            "महत्त्वाची सूचना: तुमचा OTP कधीही कोणाशीही शेअर करू नका! "
            "कोणताही बँक अधिकारी तुमचा OTP मागत नाही. "
            "तात्काळ कॉल बंद करा. जर तुम्ही OTP दिला असेल तर लगेच 1930 वर कॉल करा."
        ),
        "gu": (
            "મહત્વની ચેતવણી: તમારો OTP ક્યારેય કોઈની સાથે શેર કરશો નહીં! "
            "કોઈ પણ બેંક અધિકારી તમારો OTP માંગતો નથી. "
            "તરત જ કોલ કાપી નાખો. જો તમે OTP આપી દીધો હોય તો તરત 1930 પર કોલ કરો."
        ),
        "ml": (
            "അടിയന്തര മുന്നറിയിപ്പ്: നിങ്ങളുടെ OTP ആരുമായും പങ്കിടരുത്! "
            "ഒരു ബാങ്ക് ഉദ്യോഗസ്ഥനും നിങ്ങളുടെ OTP ചോദിക്കില്ല. "
            "ഉടൻ കോൾ കട്ട് ചെയ്യുക. ഇതിനകം പങ്കിട്ടിട്ടുണ്ടെങ്കിൽ ഉടൻ 1930-ൽ വിളിക്കുക."
        ),
        "pa": (
            "ਜ਼ਰੂਰੀ ਚੇਤਾਵਨੀ: ਆਪਣਾ OTP ਕਦੇ ਵੀ ਕਿਸੇ ਨਾਲ ਸਾਂਝਾ ਨਾ ਕਰੋ! "
            "ਕੋਈ ਵੀ ਬੈਂਕ ਅਧਿਕਾਰੀ ਤੁਹਾਡਾ OTP ਨਹੀਂ ਮੰਗਦਾ। "
            "ਤੁਰੰਤ ਕਾਲ ਕੱਟ ਦਿਓ। ਜੇ ਤੁਸੀਂ OTP ਦੱਸ ਦਿੱਤਾ ਹੈ ਤਾਂ ਤੁਰੰਤ 1930 'ਤੇ ਕਾਲ ਕਰੋ।"
        ),
        "ur": (
            "اہم انتباہ: اپنا OTP کبھی کسی کے ساتھ شیئر نہ کریں! "
            "کوئی بینک افسر یا پولیس کبھی آپ کا OTP نہیں مانگتی۔ "
            "فوراً کال بند کریں۔ اگر آپ نے OTP بتا دیا ہے تو فوراً 1930 پر کال کریں۔"
        ),
    },
    "kyc": {
        "en": (
            "FAKE KYC ALERT: Genuine banks never update KYC via SMS links or phone calls. "
            "Scammers send fake KYC alerts threatening that your account or SIM card will be blocked today. "
            "Do not click any link. Visit your bank branch in person or use the official mobile banking app."
        ),
        "hi": (
            "नकली KYC चेतावनी: असली बैंक कभी भी SMS लिंक या फोन कॉल के जरिए KYC अपडेट नहीं करते। "
            "ठग डराने के लिए कहते हैं कि आपका खाता या सिम आज बंद हो जाएगा। "
            "किसी भी लिंक पर क्लिक न करें। सीधे अपनी बैंक शाखा जाएं या आधिकारिक बैंकिंग ऐप का उपयोग करें।"
        ),
        "te": (
            "నకిలీ KYC హెచ్చరిక: అసలైన బ్యాంకులు SMS లింకులు లేదా ఫోన్ కాల్స్ ద్వారా KYC అప్‌డేట్ చేయవు. "
            "మీ ఖాతా ఈరోజే బ్లాక్ అవుతుందని మోసగాళ్లు భయపెడతారు. "
            "ఏ లింక్‌పైనా క్లిక్ చేయకండి. మీ బ్యాంక్ బ్రాంచ్‌కు వెళ్లండి లేదా అధికారిక బ్యాంకింగ్ యాప్ వాడండి."
        ),
        "ta": (
            "போலி KYC எச்சரிக்கை: வங்கிகள் SMS இணைப்பு மூலம் KYC புதுப்பிக்கச் சொல்லாது. "
            "எந்த இணைப்பையும் கிளிக் செய்யாமல் உங்கள் வங்கி கிளையை அணுகவும்."
        ),
        "kn": (
            "ನಕಲಿ KYC ಎಚ್ಚರಿಕೆ: ನಿಜವಾದ ಬ್ಯಾಂಕುಗಳು SMS ಲಿಂಕ್ ಮೂಲಕ KYC ಅಪ್‌ಡೇಟ್ ಕೇಳುವುದಿಲ್ಲ. "
            "ಯಾವುದೇ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ, ನೇರವಾಗಿ ಬ್ಯಾಂಕ್ ಶಾಖೆಗೆ ಭೇಟಿ ನೀಡಿ."
        ),
        "bn": (
            "ভুয়া KYC সতর্কতা: আসল ব্যাংক কখনো SMS লিংকের মাধ্যমে KYC আপডেট করে না। "
            "কোনো লিংকে ক্লিক করবেন না, সরাসরি আপনার ব্যাংক শাখায় যোগাযোগ করুন।"
        ),
        "mr": (
            "बनावट KYC सूचना: खरी बँक कधीही SMS लिंकद्वारे KYC अपडेट मागत नाही. "
            "कोणत्याही लिंकवर क्लिक करू नका, थेट बँक शाखेत जा."
        ),
        "gu": (
            "નકલી KYC ચેતવણી: અસલી બેંક ક્યારેય SMS લિંક દ્વારા KYC અપડેટ કરતી નથી. "
            "કોઈ પણ લિંક પર ક્લિક કરશો નહીં, સીધા તમારી બેંક શાખામાં જાઓ."
        ),
        "ml": (
            "വ്യാജ KYC മുന്നറിയിപ്പ്: ബാങ്കുകൾ SMS ലിങ്ക് വഴി KYC അപ്‌ഡേറ്റ് ആവശ്യപ്പെടില്ല. "
            "ലിങ്കുകളിൽ ക്ലിക്ക് ചെയ്യാതെ ബാങ്ക് ശാഖയുമായി ബന്ധപ്പെടുക."
        ),
        "pa": (
            "ਨਕਲੀ KYC ਚੇਤਾਵਨੀ: ਅਸਲੀ ਬੈਂਕ ਕਦੇ ਵੀ SMS ਲਿੰਕ ਰਾਹੀਂ KYC ਅਪਡੇਟ ਨਹੀਂ ਮੰਗਦੇ। "
            "ਕਿਸੇ ਲਿੰਕ 'ਤੇ ਕਲਿੱਕ ਨਾ ਕਰੋ, ਸਿੱਧਾ ਆਪਣੀ ਬੈਂਕ ਸ਼ਾਖਾ ਜਾਓ।"
        ),
        "ur": (
            "جعلی KYC انتباہ: اصلی بینک کبھی SMS لنک کے ذریعے KYC اپڈیٹ نہیں کرتے۔ "
            "کسی لنک پر کلک نہ کریں اور براہ راست اپنی بینک برانچ جائیں۔"
        ),
    },
    "upi": {
        "en": (
            "UPI SAFETY RULE: You NEVER need to enter your UPI PIN or scan a QR code to RECEIVE money or refunds. "
            "Entering your PIN always sends money OUT of your bank account. "
            "If anyone tells you to approve a request or scan a QR code to receive cashback or a refund, it is 100% a scam."
        ),
        "hi": (
            "UPI सुरक्षा नियम: पैसे या रिफंड पाने के लिए आपको कभी भी UPI PIN डालने या QR कोड स्कैन करने की जरूरत नहीं होती। "
            "PIN डालने से हमेशा आपके खाते से पैसे कटते हैं। "
            "यदि कोई कहे कि पैसे लेने के लिए रिक्वेस्ट स्वीकार करें या PIN डालें, तो वह 100% धोखाधड़ी है।"
        ),
        "te": (
            "UPI భద్రతా నియమం: డబ్బు లేదా రీఫండ్ పొందడానికి మీరు ఎప్పుడూ UPI PIN ఎంటర్ చేయాల్సిన అవసరం లేదు లేదా QR కోడ్ స్కాన్ చేయాల్సిన అవసరం లేదు. "
            "PIN ఎంటర్ చేస్తే మీ ఖాతా నుండి డబ్బు పోతుంది. ఇది 100% మోసం."
        ),
        "ta": (
            "UPI பாதுகாப்பு விதி: பணம் பெற உங்கள் UPI PIN-ஐ உள்ளிடத் தேவையில்லை. "
            "PIN உள்ளிட்டால் உங்கள் கணக்கிலிருந்து பணம் வெளியேறும். இது 100% மோசடி."
        ),
        "kn": (
            "UPI ಸುರಕ್ಷತಾ ನಿಯಮ: ಹಣ ಪಡೆಯಲು UPI PIN ಹಾಕುವ ಅಥವಾ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡುವ ಅಗತ್ಯವಿಲ್ಲ. "
            "PIN ಹಾಕಿದರೆ ಹಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಕಡಿತವಾಗುತ್ತದೆ."
        ),
        "bn": (
            "UPI নিরাপত্তা নিয়ম: টাকা পাওয়ার জন্য কখনো UPI PIN দিতে হয় না বা QR কোড স্ক্যান করতে হয় না। "
            "PIN দিলে আপনার অ্যাকাউন্ট থেকে টাকা কেটে যাবে।"
        ),
        "mr": (
            "UPI सुरक्षा नियम: पैसे मिळवण्यासाठी कधीही UPI PIN टाकण्याची किंवा QR कोड स्कॅन करण्याची गरज नसते. "
            "PIN टाकल्यास तुमच्या खात्यातून पैसे जातात."
        ),
        "gu": (
            "UPI સુરક્ષા નિયમ: પૈસા મેળવવા માટે ક્યારેય UPI PIN નાખવો પડતો નથી. "
            "PIN નાખવાથી તમારા ખાતામાંથી પૈસા કપાય છે."
        ),
        "ml": (
            "UPI സുരക്ഷാ നിയമം: പണം ലഭിക്കാൻ UPI PIN നൽകേണ്ടതില്ല. "
            "PIN നൽകിയാൽ നിങ്ങളുടെ അക്കൗണ്ടിൽ നിന്ന് പണം നഷ്ടപ്പെടും."
        ),
        "pa": (
            "UPI ਸੁਰੱਖਿਆ ਨਿਯਮ: ਪੈਸੇ ਲੈਣ ਲਈ ਕਦੇ ਵੀ UPI PIN ਪਾਉਣ ਦੀ ਲੋੜ ਨਹੀਂ ਹੁੰਦੀ। "
            "PIN ਪਾਉਣ ਨਾਲ ਤੁਹਾਡੇ ਖਾਤੇ ਵਿੱਚੋਂ ਪੈਸੇ ਕੱਟੇ ਜਾਂਦੇ ਹਨ।"
        ),
        "ur": (
            "UPI حفاظتی اصول: پیسے وصول کرنے کے لیے کبھی UPI PIN درج کرنے یا QR کوڈ اسکین کرنے کی ضرورت نہیں ہوتی۔ "
            "PIN درج کرنے سے ہمیشہ آپ کے اکاؤنٹ سے پیسے نکلتے ہیں۔"
        ),
    },
    "electricity": {
        "en": (
            "ELECTRICITY BILL SCAM: Disconnection threats sent via SMS from personal mobile numbers are fraudulent. "
            "Power companies do not disconnect power overnight without official notices. "
            "Do not call the mobile number in the SMS. Check your bill only on the official electricity app or portal."
        ),
        "hi": (
            "बिजली बिल धोखाधड़ी: व्यक्तिगत मोबाइल नंबर से बिजली काटने की धमकी देने वाले SMS नकली होते हैं। "
            "बिजली विभाग बिना आधिकारिक नोटिस के रातों-रात बिजली नहीं काटता। "
            "संदेश में दिए गए नंबर पर कॉल न करें और केवल आधिकारिक बिजली ऐप पर बिल जांचें।"
        ),
        "te": (
            "విద్యుత్ బిల్లు మోసం: వ్యక్తిగత మొబైల్ నంబర్ల నుండి కరెంట్ కట్ చేస్తామని వచ్చే SMSలు నకిలీవి. "
            "ఆ నంబర్లకు కాల్ చేయకండి; అధికారిక విద్యుత్ యాప్‌లో మాత్రమే బిల్లు తనిఖీ చేయండి."
        ),
    },
    "general": {
        "en": (
            "BoloSafe Digital Safety Advice: "
            "Whenever an unknown message or caller creates urgent panic, asks for personal documents, demands money, "
            "or asks for OTP / UPI PIN, treat it as a potential scam. "
            "Golden rules: 1. Never share OTP or PIN. 2. Never click unknown links. 3. Call 1930 if financial fraud occurs."
        ),
        "hi": (
            "BoloSafe डिजिटल सुरक्षा सलाह: "
            "जब भी कोई अनजान संदेश या कॉल डर पैदा करे, तुरंत कार्रवाई करने को कहे, या OTP / UPI PIN मांगे, तो उसे संभावित धोखाधड़ी मानें। "
            "स्वर्णिम नियम: 1. कभी OTP या PIN साझा न करें। 2. अनजान लिंक पर क्लिक न करें। 3. किसी भी वित्तीय धोखाधड़ी की स्थिति में तुरंत 1930 पर कॉल करें।"
        ),
        "te": (
            "BoloSafe డిజిటల్ భద్రతా సలహా: "
            "తెలియని సందేశం లేదా కాల్ మిమ్మల్ని భయపెట్టి తక్షణమే స్పందించమని కోరినా, లేదా OTP / UPI PIN అడిగినా అది మోసమని భావించండి. "
            "ముఖ్య సూత్రాలు: 1. OTP లేదా PIN ఎవరికీ చెప్పకండి. 2. అనుమానాస్పద లింక్‌లను క్లిక్ చేయకండి. 3. మోసం జరిగితే వెంటనే 1930కి కాల్ చేయండి."
        ),
        "ta": (
            "BoloSafe டிஜிட்டல் பாதுகாப்பு ஆலோசனை: "
            "தெரியாத நபர் அவசரப்படுத்தி OTP, UPI PIN அல்லது பணம் கேட்டால் அது மோசடியாக இருக்கலாம். "
            "1. OTP/PIN பகிர வேண்டாம். 2. சந்தேகத்திற்கிடமான இணைப்புகளை கிளிக் செய்ய வேண்டாம். 3. மோசடி நடந்தால் 1930-க்கு அழைக்கவும்."
        ),
        "kn": (
            "BoloSafe ಡಿಜಿಟಲ್ ಸುರಕ್ಷತಾ ಸಲಹೆ: "
            "ಯಾವುದೇ ಅಪರಿಚಿತ ಸಂದೇಶ ಅಥವಾ ಕರೆ ಭಯ ಹುಟ್ಟಿಸಿ OTP ಅಥವಾ UPI PIN ಕೇಳಿದರೆ ಅದು ಮೋಸವಾಗಿರಬಹುದು. "
            "1. OTP/PIN ಹಂಚಿಕೊಳ್ಳಬೇಡಿ. 2. ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ. 3. ಮೋಸವಾದರೆ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ."
        ),
        "bn": (
            "BoloSafe ডিজিটাল নিরাপত্তা পরামর্শ: "
            "অজানা মেসেজ বা কল জরুরি ভয় দেখিয়ে OTP বা UPI PIN চাইলে তা প্রতারণা হতে পারে। "
            "১. OTP/PIN শেয়ার করবেন না। ২. অজানা লিংকে ক্লিক করবেন না। ৩. প্রতারণার শিকার হলে ১৯৩০ নম্বরে কল করুন।"
        ),
        "mr": (
            "BoloSafe डिजिटल सुरक्षा सल्ला: "
            "अनोळखी संदेश किंवा कॉल भीती दाखवून OTP किंवा UPI PIN मागत असल्यास ती फसवणूक असू शकते. "
            "१. OTP/PIN शेअर करू नका. २. अनोळखी लिंकवर क्लिक करू नका. ३. फसवणूक झाल्यास १९३० वर कॉल करा."
        ),
        "gu": (
            "BoloSafe ડિજિટલ સુરક્ષા સલાહ: "
            "અજાણ્યો મેસેજ કે કોલ ડર બતાવીને OTP કે UPI PIN માંગે તો તે છેતરપિંડી હોઈ શકે છે. "
            "૧. OTP/PIN શેર ન કરો. ૨. શંકાસ્પદ લિંક પર ક્લિક ન કરો. ૩. છેતરપિંડી થાય તો ૧૯૩૦ પર કોલ કરો."
        ),
        "ml": (
            "BoloSafe ഡിജിറ്റൽ സുരക്ഷാ ഉപദേശം: "
            "അജ്ഞാത സന്ദേശങ്ങളോ കോളുകളോ ഭയപ്പെടുത്തി OTP അല്ലെങ്കിൽ UPI PIN ചോദിച്ചാൽ അത് തട്ടിപ്പാകാം. "
            "1. OTP/PIN പങ്കിടരുത്. 2. സംശയാസ്പദമായ ലിങ്കുകളിൽ ക്ലിക്ക് ചെയ്യരുത്. 3. തട്ടിപ്പ് നടന്നാൽ 1930-ൽ വിളിക്കുക."
        ),
        "pa": (
            "BoloSafe ਡਿਜੀਟਲ ਸੁਰੱਖਿਆ ਸਲਾਹ: "
            "ਜੇ ਕੋਈ ਅਣਜਾਣ ਸੁਨੇਹਾ ਜਾਂ ਕਾਲ ਡਰਾ ਕੇ OTP ਜਾਂ UPI PIN ਮੰਗੇ ਤਾਂ ਉਹ ਧੋਖਾਧੜੀ ਹੋ ਸਕਦੀ ਹੈ। "
            "1. OTP/PIN ਸਾਂਝਾ ਨਾ ਕਰੋ। 2. ਸ਼ੱਕੀ ਲਿੰਕ 'ਤੇ ਕਲਿੱਕ ਨਾ ਕਰੋ। 3. ਧੋਖਾਧੜੀ ਹੋਣ 'ਤੇ 1930 'ਤੇ ਕਾਲ ਕਰੋ।"
        ),
        "ur": (
            "BoloSafe ڈیجیٹل حفاظتی مشورہ: "
            "اگر کوئی نامعلوم پیغام یا کال خوف پیدا کر کے OTP یا UPI PIN مانگے تو اسے دھوکہ دہی سمجھیں۔ "
            "1. OTP/PIN شیئر نہ کریں۔ 2. مشکوک لنکس پر کلک نہ کریں۔ 3. مالی فراڈ ہونے پر فوراً 1930 پر کال کریں۔"
        ),
        "or": (
            "BoloSafe ଡିଜିଟାଲ ସୁରକ୍ଷା ପରାମର୍ଶ: "
            "ଅଜଣା ସନ୍ଦେଶ କିମ୍ବା କଲ OTP କିମ୍ବା UPI PIN ମାଗିଲେ ତାକୁ ଠକାମି ଭାବନ୍ତୁ। "
            "1. OTP/PIN ସେୟାର କରନ୍ତୁ ନାହିଁ। 2. ସନ୍ଦେହଜନକ ଲିଙ୍କକୁ କ୍ଲିକ କରନ୍ତୁ ନାହିଁ। 3. ଠକାମି ହେଲେ 1930 କୁ କଲ କରନ୍ତୁ।"
        ),
        "as": (
            "BoloSafe ডিজিটাল সুৰক্ষা পৰামৰ্শ: "
            "অজ্ঞাত বাৰ্তা বা কল OTP বা UPI PIN বিচাৰিলে তাক প্ৰতাৰণা বুলি ভাবিব। "
            "1. OTP/PIN শ্বেয়াৰ নকৰিব। 2. সন্দেহজনক লিংকত ক্লিক নকৰিব। 3. প্ৰতাৰণা হলে 1930ত কল কৰক।"
        ),
        "sa": (
            "BoloSafe अङ्कीयसुरक्षा-उपदेशः: "
            "अज्ञातः सन्देशः वा दूरभाषः OTP अथवा UPI PIN याचति चेत् प्रवञ्चना इति भावयतु। "
            "1. OTP/PIN न ददात। 2. संशयास्पद-बन्धेषु न क्लीक कुरुत। 3. प्रवञ्चना जाता चेत् 1930 सम्पर्कयतु।"
        ),
    },
}


class AIService:
    def __init__(self):
        self.provider = settings.AI_PROVIDER
        self.has_key = settings.has_ai_key
        self.client = None
        self._init_client()

    def _init_client(self):
        if not self.has_key:
            return
        if self.provider == "gemini" and settings.GEMINI_API_KEY:
            try:
                from google import genai
                self.client = genai.Client(api_key=settings.GEMINI_API_KEY)
            except Exception as e:
                print(f"[AIService] Failed to initialize Gemini client: {e}")
                self.client = None
        else:
            self.client = None

    def _pick_topic(self, question: str) -> str:
        q = question.lower()
        if any(k in q for k in ("otp", "ओटीपी", "ఓటీపీ", "one time password", "verification code")):
            return "otp"
        if any(k in q for k in ("kyc", "केवाईसी", "కేవైసీ", "pan", "aadhaar")):
            return "kyc"
        if any(k in q for k in ("upi", "pin", "refund", "qr", "cashback", "collect")):
            return "upi"
        if any(k in q for k in ("electricity", "bijli", "power", "discom", "కరెంట్")):
            return "electricity"
        return "general"

    def explain_general_query(self, question: str, language: str = "en") -> Dict[str, Any]:
        """
        Answers user queries (typically translated to English from speech, or typed)
        and ALWAYS responds in the user's selectedUiLanguage (`language`).
        """
        lang = (language or "en").split("-")[0].lower()

        if self.client and settings.GEMINI_API_KEY:
            try:
                prompt = (
                    f"You are BoloSafe, an empathetic, friendly, and expert AI cybersecurity assistant designed for ordinary people in India. "
                    f"The user's input (in English or their language) is: '{question}'. "
                    f"Respond strictly in language code '{lang}' in simple, clear, everyday language without technical jargon. "
                    f"Highlight: 1. Is this dangerous? 2. What is the scammer trying to achieve? 3. Exact steps the user should take right now. "
                    f"Mention national cybercrime helpline 1930 and cybercrime.gov.in if relevant."
                )
                response = self.client.models.generate_content(
                    model="gemini-2.5-flash",
                    contents=prompt,
                )
                if response and response.text:
                    return {
                        "answer": response.text.strip(),
                        "response_language": lang,
                        "ai_enhanced": True,
                        "status_message": "Powered by Gemini AI + BoloSafe Shield",
                    }
            except Exception as e:
                print(f"[AIService] Gemini request failed, using local safety advice: {e}")

        topic = self._pick_topic(question)
        topic_map = _LOCALIZED_ADVICE.get(topic, _LOCALIZED_ADVICE["general"])
        answer = topic_map.get(lang) or _LOCALIZED_ADVICE["general"].get(lang) or topic_map["en"]

        return {
            "answer": answer,
            "response_language": lang if lang in topic_map or lang in _LOCALIZED_ADVICE["general"] else "en",
            "ai_enhanced": False,
            "status_message": "AI API key not configured (using local cybersecurity engine)",
        }


ai_service = AIService()
