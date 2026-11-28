// Multilingual translations and accurate capability metadata for BoloSafe

export const LANGUAGES = [
  { code: 'en', name: 'English', native: 'English', uiSupported: true, analysisSupported: true, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'en-IN' },
  { code: 'hi', name: 'Hindi', native: 'हिन्दी', uiSupported: true, analysisSupported: true, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'hi-IN' },
  { code: 'te', name: 'Telugu', native: 'తెలుగు', uiSupported: true, analysisSupported: true, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'te-IN' },
  { code: 'ta', name: 'Tamil', native: 'தமிழ்', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'ta-IN' },
  { code: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'kn-IN' },
  { code: 'bn', name: 'Bengali', native: 'বাংলা', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'bn-IN' },
  { code: 'mr', name: 'Marathi', native: 'मराठी', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'mr-IN' },
  { code: 'gu', name: 'Gujarati', native: 'ગુજરાતી', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'gu-IN' },
  { code: 'ml', name: 'Malayalam', native: 'മലയാളം', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'ml-IN' },
  { code: 'pa', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'pa-IN' },
  { code: 'or', name: 'Odia', native: 'ଓଡ଼ିଆ', uiSupported: false, analysisSupported: false, aiAdviceSupported: false, speechIn: false, speechOut: false, bcp47: 'or-IN' },
  { code: 'as', name: 'Assamese', native: 'অসমীয়া', uiSupported: false, analysisSupported: false, aiAdviceSupported: false, speechIn: false, speechOut: false, bcp47: 'as-IN' },
  { code: 'ur', name: 'Urdu', native: 'اردو', uiSupported: false, analysisSupported: false, aiAdviceSupported: true, speechIn: true, speechOut: true, bcp47: 'ur-IN' },
  { code: 'sa', name: 'Sanskrit', native: 'संस्कृतम्', uiSupported: false, analysisSupported: false, aiAdviceSupported: false, speechIn: false, speechOut: false, bcp47: 'sa-IN' }
];

export const UI_TRANSLATIONS = {
  en: {
    // Brand & Nav
    appName: "BoloSafe",
    aiShieldBadge: "AI Shield",
    tagline: "Your Language, Your Voice, Your Digital Safety",
    talkToBoloSafe: "Talk to BoloSafe",
    checkMessage: "Check a Message",
    checkWebsite: "Check a Website",
    upiScams: "UPI Scam Guide",
    emergency: "Emergency 1930",
    dashboard: "My Safety Dashboard",
    selectLanguage: "Language",
    changeLanguageTitle: "Change Language",
    helplineLabel: "Helpline",
    helplineTitle: "Cybercrime Helpline 1930",
    engineBannerPrefix: "BoloSafe Engine:",
    engineBannerText: "Local Cybersecurity Rule Engine Active (AI API Key Not Configured • 100% Free & Autonomous)",

    // Risk Levels & Severities
    riskHigh: "HIGH RISK",
    riskSuspicious: "SUSPICIOUS",
    riskLow: "LOW RISK",
    sevCritical: "Critical",
    sevHigh: "High",
    sevMedium: "Medium",
    sevLow: "Low",

    // Common Actions
    analyzing: "Analyzing threat signals...",
    riskScore: "Cyber Threat Score",
    warningSigns: "Identified Warning Signs",
    recommendedActions: "What You Should Do Now",
    goldenRules: "Golden Safety Rules",
    listen: "Listen",
    mute: "Mute",
    copy: "Copy",
    copied: "Copied",
    clear: "Clear",
    close: "Close",
    analyze: "Analyze",

    // VoiceAssistant
    heroBadge: "Voice-First AI Security Shield",
    welcomePrefix: "Welcome to",
    heroDesc: "Your personal AI-powered digital safety assistant. Speak in any supported language — Whisper converts speech to English for analysis, and BoloSafe replies in your selected language.",
    assistantTitle: "BoloSafe Voice Assistant",
    statusListeningBadge: "Listening",
    statusProcessingBadge: "Processing Speech",
    statusStoppedBadge: "Stopped",
    statusErrorBadge: "Mic Notice",
    statusListeningVoice: "Speech detected — recording audio...",
    statusListeningSilent: "Microphone active — speak now...",
    statusProcessingDesc: "Converting your speech to English via local Whisper...",
    statusSpeakingDesc: "Speaking response in",
    statusReadyDesc: "Ready to assist you in",
    micNoticeLabel: "Microphone Notice:",
    micUnsupportedMsg: "Audio recording is not supported in this browser. Please use Google Chrome, Microsoft Edge, or type your query in the input box below.",
    whisperStatusLabel: "Local Whisper Status:",
    whisperUnavailableMsg: "Local Whisper is loading or unavailable. Manual text input is ready.",
    retryMic: "Retry Mic",
    lowConfidenceLabel: "Translation confidence low —",
    analyzingRisk: "Analyzing cybersecurity risk...",
    quickScenariosLabel: "Quick Scenarios:",
    recLabel: "REC",
    voiceDetectedHint: "Voice detected — click Stop Recording when done",
    recordingSilentHint: "Recording — silent",
    stopRecording: "Stop Recording",
    speakNowPrompt: "Speak now…",
    processingEnglishHint: "Transcribing speech to English via local Whisper…",
    tapToSpeakTitle: "Tap to speak",
    stopListeningTitle: "Stop listening",
    recordingPlaceholder: "Recording… English transcript will appear here when you stop",
    askAssistantPlaceholder: "Ask anything about cyber scams or paste a message...",
    sendQueryTitle: "Send query",
    speakInLabel: "Speak in:",
    autoDetect: "Auto-detect",
    toEnglishHint: "→ English text in box",
    aiResponseInLabel: "AI response in",
    offlineFallbackError: "I couldn't reach the backend server. Please make sure the backend is running at http://localhost:8000.",
    welcomeAssistantMsg: "Namaste! I am BoloSafe, your personal digital safety assistant. You can speak in any supported language or type a question. Speech is transcribed to English for accurate scam detection, and I will respond in",
    quickPrompts: [
      { text: "Someone is asking for my OTP to verify my account. Should I give it?", label: "OTP Request" },
      { text: "Is this bank message genuine or a scam?", label: "Bank SMS Check" },
      { text: "Someone sent a QR code and asked me to scan it to receive money.", label: "QR Code Scam" },
      { text: "Got an SMS that my electricity will be cut tonight at 9:30 PM.", label: "Electricity Scam" }
    ],

    // MessageScanner
    msgBadge: "Cyber Threat Detection Engine",
    msgTitle: "Suspicious Message Scanner",
    msgSubtitle: "Paste or speak any SMS, WhatsApp alert, bank notice, or UPI message to detect fraud indicators.",
    msgTryScenarios: "Try Sample Hackathon Scenarios:",
    msgSpeakBtn: "Speak Message",
    msgListeningBtn: "Listening...",
    pasteMessagePlaceholder: "Paste suspicious SMS, WhatsApp message, bank notice or payment alert here...",
    msgCharsLabel: "characters",
    msgAnalyzedIn: "Analyzed in",
    msgScanningBtn: "Scanning...",
    msgAnalyzeBtn: "Analyze Message",
    msgVerdictTitle: "Threat Assessment Verdict",
    msgListenIn: "Listen in",
    msgExplanationTitle: "Plain Language Explanation",
    msgWarningsTitle: "Detected Warning Signs",
    msgMatchedTrigger: "Matched Trigger:",
    msgRecommendedTitle: "Recommended Actions Right Now",
    msgDemoScenarios: [
      { title: "Scenario 1: Fake KYC Panic", badge: "High Risk", text: "Dear Customer, Your SBI Bank account will be blocked today within 24 hours. Complete your KYC immediately using this link: http://bit.ly/sbi-kyc-verify" },
      { title: "Scenario 2: OTP Theft Attempt", badge: "High Risk", text: "Dear User, Your bank representative needs your 6-digit OTP to verify your recent transaction and unlock your account. Please share it urgently." },
      { title: "Scenario 3: Fraudulent UPI Refund", badge: "High Risk", text: "Congratulations! Your cashback refund of Rs 5,000 has been approved. Approve this UPI collect request and enter your UPI PIN to receive money in bank." },
      { title: "Scenario 4: Fake Electricity Cut", badge: "High Risk", text: "Urgent Notice: Electricity power will be disconnected tonight at 9:30 PM due to unpaid bill. Immediately contact Electricity Officer on 9876543210." },
      { title: "Scenario 5: Legitimate Transaction Alert", badge: "Low Risk", text: "Your SBI A/c XX1234 was credited with INR 2,500.00 on 28-Nov-26 by UPI/Transfer. Available balance: INR 18,450.00. -SBI" }
    ],

    // UrlScanner
    urlBadge: "Domain & URL Security Inspector",
    urlTitle: "Suspicious URL & Website Scanner",
    urlSubtitle: "Check website links for deceptive domains, typosquatting lookalikes, raw IP hosts, and phishing parameters.",
    urlTryLinks: "Try Phishing Test Links:",
    pasteUrlPlaceholder: "Paste suspicious website link (e.g. sbi-kyc-verify.xyz)...",
    urlSafetyNotice: "Safety Guarantee Notice: We NEVER visit or open suspicious links. BoloSafe performs non-intrusive structural inspection safely inside the sandbox.",
    urlVerdictTitle: "URL Threat Assessment",
    urlListenSummary: "Listen Summary",
    urlExplanationTitle: "Verdict & Explanation",
    urlIndicatorsTitle: "Domain Threat Indicators",
    urlHttpsFactTitle: "Critical Cybersecurity Fact: HTTPS ≠ Safe",
    urlHttpsBullet1: "An HTTPS padlock only proves encryption between your browser and the website, NOT that the website owner is genuine. Scammers routinely obtain free SSL certificates.",
    urlHttpsBullet2Prefix: "Official Indian Government websites end strictly in",
    urlHttpsBullet2Or: "or",
    urlDemoLinks: [
      { title: "Lookalike SBI Phishing", url: "http://sbi-kyc-verification.xyz/login.php?update=pan", badge: "High Risk" },
      { title: "Raw IP Host Scam", url: "http://192.168.1.100/paytm-cashback/claim.php", badge: "High Risk" },
      { title: "URL Shortener Mask", url: "https://bit.ly/3xPanCardUpdate", badge: "Suspicious" },
      { title: "Legitimate Bank Domain", url: "https://www.onlinesbi.sbi", badge: "Low Risk" }
    ],

    // UpiScamGuide
    upiBadge: "Digital Payment Protection",
    upiTitle: "UPI & Digital Payment Scam Guide",
    upiSubtitle: "Over 60% of digital scams in India target UPI payments. Learn the top fraud patterns and how to protect your hard-earned money.",
    upiTypesTitle: "Common Payment Scam Types",
    upiThreatSuffix: "THREAT",
    upiHowTitle: "How Scammers Trick Victims",
    upiGoldenTitle: "Golden Protection Rule",
    upiRedFlagsTitle: "Immediate Red Flags",
    upiWhatToDoTitle: "What To Do",

    // Dashboard
    dashTotalTitle: "Total Scans Performed",
    dashTotalSub: "Stored privately in browser",
    dashHighTitle: "High Risk Threats",
    dashHighSub: "Phishing & OTP scams flagged",
    dashSuspTitle: "Suspicious Checks",
    dashSuspSub: "Required independent verification",
    dashLowTitle: "Clean / Low Risk",
    dashLowSub: "No obvious threats found",
    dashPrivacyTitle: "Privacy Guarantee:",
    dashPrivacyBody: "All analysis history is kept strictly in your local browser storage. BoloSafe does not collect personal identity information, phone numbers, or passwords. Numeric strings resembling OTPs or PINs are automatically redacted before logging.",
    dashRecentTitle: "Recent Security Scans",
    dashRecentSub: "Review your past message and URL checks",
    clearHistory: "Clear History",
    dashClearConfirm: "Are you sure you want to clear your local scan history?",
    dashEmptyTitle: "No scan history recorded yet",
    dashEmptySub: "Scan messages or website URLs to see your security logs here.",

    // EmergencyGuidance
    emTitle: "Emergency Digital Safety & Cyber Reporting",
    emSubtitle: "Act immediately during the \"Golden Hour\" to freeze fraudulent fund transfers.",
    emHelplineBannerTitle: "National Financial Cyber Fraud Helpline",
    emDial1930: "Dial 1930",
    emMhaDesc: "Direct emergency helpline run by the Ministry of Home Affairs (MHA), Government of India.",
    emStepsHeading: "Immediate Steps Based on What Happened",
    emScenarios: [
      {
        title: "1. I accidentally shared my OTP or UPI PIN",
        steps: [
          "Call your bank's 24x7 emergency helpline (printed on debit card) and request an immediate card & net banking freeze.",
          "Dial 1930 immediately if any unauthorized SMS debit alert arrives.",
          "Change your mobile banking passwords and UPI PIN from another clean device."
        ]
      },
      {
        title: "2. Money was transferred / deducted from my bank",
        steps: [
          "Call 1930 within the first 2-3 hours (Golden Hour). Indian cyber authorities coordinate with beneficiary banks to freeze the fraudster's account before withdrawal.",
          "Have your transaction UTR / Reference number, debiting bank account, and scammer's UPI ID / account ready.",
          "Visit your home bank branch to file an official dispute/chargeback form."
        ]
      },
      {
        title: "3. I installed an app (AnyDesk, TeamViewer, or APK file)",
        steps: [
          "Immediately turn on Airplane Mode or shut off Wi-Fi and mobile data to break remote access.",
          "Uninstall the application immediately. Check device administrator permissions.",
          "Reset banking credentials using another uncompromised device."
        ]
      }
    ],
    emDisclaimer: "Important: BoloSafe provides cyber guidance and scam identification. BoloSafe is an advisory assistant and cannot reverse transactions or directly file police complaints. Always contact official banking and government authorities directly.",

    // LanguageSelector
    langModalTitle: "Select Your Preferred Language",
    langModalSubtitle: "Full UI & scam analysis translations are available in English, Hindi, and Telugu. Speech-to-English supports 11 languages via local Whisper.",
    langFullSupportTag: "Full UI + Analysis",
    langSpeechAiTag: "Speech-to-EN + AI Advice (English UI)",
    langTextOnlyTag: "English UI Fallback",
    langVoiceIn: "Speech-to-EN",
    langTextIn: "Text Only",
    langSpokenReply: "TTS Capable",
    langNoteLabel: "Note:",
    langNoteBody: "English, Hindi, and Telugu have full UI, scam analysis, AI advice, and Whisper speech-to-English support. Other listed languages provide AI safety advice and/or Whisper speech-to-English while UI labels fall back to English. Browser TTS requires an installed OS/browser voice for that language.",

    // Footer
    footerDesc: "India's AI-powered multilingual voice cybersecurity assistant. Empowering elderly citizens, students, and first-time digital payment users to identify phishing, fake KYC, and UPI fraud.",
    footerBadge1: "Voice-First Architecture",
    footerBadge2: "Local Whisper Speech-to-English",
    footerBadge3: "Zero Credentials Stored",
    footerPortalsTitle: "Official Helplines",
    footerPortal1: "National Cyber Crime Portal",
    footerPortal2: "Sanchar Saathi (Chakshu)",
    footerPortal3: "Helpline 1930 (Golden Hour)",
    footerAdvisoryTitle: "Cyber Advisory Notice",
    footerAdvisoryBody: "BoloSafe is an AI and rule-assisted advisory tool designed for threat detection and public education. It is not an absolute guarantee against digital crime. In case of financial loss, contact your bank and dial 1930 immediately.",
    footerCopyright: "BoloSafe. Developed for Digital Safety across India.",
    footerQuote: "\"Your Language, Your Voice, Your Digital Safety.\""
  },

  hi: {
    appName: "बोलोसेफ (BoloSafe)",
    aiShieldBadge: "AI शील्ड",
    tagline: "आपकी भाषा, आपकी आवाज़, आपकी डिजिटल सुरक्षा",
    talkToBoloSafe: "बोलोसेफ से बात करें",
    checkMessage: "संदेश जांचें (SMS/WhatsApp)",
    checkWebsite: "वेबसाइट लिंक जांचें",
    upiScams: "यूपीआई फ्रॉड गाइड",
    emergency: "आपातकालीन 1930",
    dashboard: "सुरक्षा डैशबोर्ड",
    selectLanguage: "भाषा चुनें",
    changeLanguageTitle: "भाषा बदलें",
    helplineLabel: "हेल्पलाइन",
    helplineTitle: "साइबर क्राइम हेल्पलाइन 1930",
    engineBannerPrefix: "बोलोसेफ इंजन:",
    engineBannerText: "स्थानीय साइबर सुरक्षा नियम इंजन सक्रिय (AI API कुंजी आवश्यक नहीं • 100% निःशुल्क)",

    riskHigh: "उच्च जोखिम (HIGH RISK)",
    riskSuspicious: "संदिग्ध (SUSPICIOUS)",
    riskLow: "कम जोखिम (LOW RISK)",
    sevCritical: "गंभीर",
    sevHigh: "उच्च",
    sevMedium: "मध्यम",
    sevLow: "कम",

    analyzing: "साइबर खतरों की जांच जारी है...",
    riskScore: "साइबर थ्रेट स्कोर",
    warningSigns: "पहचाने गए खतरे के संकेत",
    recommendedActions: "तुरंत क्या करें",
    goldenRules: "सुरक्षा के स्वर्णिम नियम",
    listen: "सुनें",
    mute: "म्यूट करें",
    copy: "कॉपी करें",
    copied: "कॉपी हो गया",
    clear: "साफ़ करें",
    close: "बंद करें",
    analyze: "जांचें",

    heroBadge: "वॉइस-फर्स्ट AI सुरक्षा कवच",
    welcomePrefix: "आपका स्वागत है",
    heroDesc: "आपका व्यक्तिगत डिजिटल सुरक्षा सहायक। किसी भी समर्थित भाषा में बोलें — लोकल Whisper आपकी आवाज़ को जांच के लिए अंग्रेज़ी में बदलता है और बोलोसेफ आपकी चुनी हुई भाषा में जवाब देता है।",
    assistantTitle: "बोलोसेफ वॉइस असिस्टेंट",
    statusListeningBadge: "सुन रहा है",
    statusProcessingBadge: "प्रोसेसिंग",
    statusStoppedBadge: "रुका हुआ",
    statusErrorBadge: "माइक सूचना",
    statusListeningVoice: "आवाज़ मिली — ऑडियो रिकॉर्ड हो रहा है...",
    statusListeningSilent: "माइक्रोफ़ोन सक्रिय — अब बोलें...",
    statusProcessingDesc: "लोकल Whisper से आपकी आवाज़ को अंग्रेज़ी में बदला जा रहा है...",
    statusSpeakingDesc: "जवाब पढ़ा जा रहा है:",
    statusReadyDesc: "आपकी सहायता के लिए तैयार:",
    micNoticeLabel: "माइक्रोफ़ोन सूचना:",
    micUnsupportedMsg: "इस ब्राउज़र में ऑडियो रिकॉर्डिंग समर्थित नहीं है। कृपया Google Chrome या Microsoft Edge का उपयोग करें, या नीचे टाइप करें।",
    whisperStatusLabel: "लोकल Whisper स्थिति:",
    whisperUnavailableMsg: "लोकल Whisper लोड हो रहा है या उपलब्ध नहीं है। आप नीचे टाइप करके पूछ सकते हैं।",
    retryMic: "माइक पुनः प्रयास करें",
    lowConfidenceLabel: "अनुवाद विश्वास कम है —",
    analyzingRisk: "साइबर सुरक्षा जोखिम का विश्लेषण हो रहा है...",
    quickScenariosLabel: "त्वरित उदाहरण:",
    recLabel: "REC",
    voiceDetectedHint: "आवाज़ रिकॉर्ड हो रही है — पूरा होने पर रिकॉर्डिंग रोकें दबाएं",
    recordingSilentHint: "रिकॉर्डिंग चालू — शांत",
    stopRecording: "रिकॉर्डिंग रोकें",
    speakNowPrompt: "अब बोलें…",
    processingEnglishHint: "लोकल Whisper से अंग्रेज़ी में बदला जा रहा है…",
    tapToSpeakTitle: "बोलने के लिए दबाएं",
    stopListeningTitle: "सुनना बंद करें",
    recordingPlaceholder: "रिकॉर्डिंग चालू… रोकने पर अंग्रेज़ी टेक्स्ट यहाँ दिखेगा",
    askAssistantPlaceholder: "धोखाधड़ी के बारे में कुछ भी पूछें या संदेश पेस्ट करें...",
    sendQueryTitle: "संदेश भेजें",
    speakInLabel: "बोलने की भाषा:",
    autoDetect: "स्वतः पहचान (Auto)",
    toEnglishHint: "→ बॉक्स में अंग्रेज़ी टेक्स्ट",
    aiResponseInLabel: "AI उत्तर की भाषा:",
    offlineFallbackError: "बैकएंड सर्वर से संपर्क नहीं हो सका। कृपया सुनिश्चित करें कि बैकएंड http://localhost:8000 पर चल रहा है।",
    welcomeAssistantMsg: "नमस्ते! मैं बोलोसेफ (BoloSafe) हूँ, आपका डिजिटल सुरक्षा सहायक। आप माइक से किसी भी भाषा में बोल सकते हैं या टाइप कर सकते हैं। सटीक स्कैम जांच के लिए आवाज़ को अंग्रेज़ी में बदला जाता है और मैं उत्तर दूँगा:",
    quickPrompts: [
      { text: "Someone is asking for my OTP to verify my account. Should I give it?", label: "OTP अनुरोध" },
      { text: "Is this bank message genuine or a scam?", label: "बैंक SMS जांच" },
      { text: "Someone sent a QR code and asked me to scan it to receive money.", label: "QR कोड स्कैम" },
      { text: "Got an SMS that my electricity will be cut tonight at 9:30 PM.", label: "बिजली बिल स्कैम" }
    ],

    msgBadge: "साइबर खतरा पहचान इंजन",
    msgTitle: "संदिग्ध संदेश स्कैनर",
    msgSubtitle: "धोखाधड़ी के संकेतों का पता लगाने के लिए कोई भी SMS, WhatsApp संदेश, बैंक नोटिस या UPI संदेश पेस्ट करें या बोलें।",
    msgTryScenarios: "डेमो उदाहरण आज़माएं:",
    msgSpeakBtn: "संदेश बोलें",
    msgListeningBtn: "सुन रहा है...",
    pasteMessagePlaceholder: "संदेहास्पद एसएमएस, व्हाट्सएप संदेश या बैंक नोटिस यहां पेस्ट करें...",
    msgCharsLabel: "अक्षर",
    msgAnalyzedIn: "विश्लेषण भाषा:",
    msgScanningBtn: "जांच जारी...",
    msgAnalyzeBtn: "संदेश जांचें",
    msgVerdictTitle: "खतरे का आकलन परिणाम",
    msgListenIn: "सुनें:",
    msgExplanationTitle: "सरल भाषा में व्याख्या",
    msgWarningsTitle: "पहचाने गए खतरे के संकेत",
    msgMatchedTrigger: "पहचाना गया शब्द:",
    msgRecommendedTitle: "तुरंत करने योग्य कार्रवाई",
    msgDemoScenarios: [
      { title: "उदाहरण 1: नकली KYC डर", badge: "उच्च जोखिम", text: "Dear Customer, Your SBI Bank account will be blocked today within 24 hours. Complete your KYC immediately using this link: http://bit.ly/sbi-kyc-verify" },
      { title: "उदाहरण 2: OTP चोरी का प्रयास", badge: "उच्च जोखिम", text: "Dear User, Your bank representative needs your 6-digit OTP to verify your recent transaction and unlock your account. Please share it urgently." },
      { title: "उदाहरण 3: नकली UPI रिफंड", badge: "उच्च जोखिम", text: "Congratulations! Your cashback refund of Rs 5,000 has been approved. Approve this UPI collect request and enter your UPI PIN to receive money in bank." },
      { title: "उदाहरण 4: नकली बिजली कटौती", badge: "उच्च जोखिम", text: "Urgent Notice: Electricity power will be disconnected tonight at 9:30 PM due to unpaid bill. Immediately contact Electricity Officer on 9876543210." },
      { title: "उदाहरण 5: असली लेनदेन अलर्ट", badge: "कम जोखिम", text: "Your SBI A/c XX1234 was credited with INR 2,500.00 on 28-Nov-26 by UPI/Transfer. Available balance: INR 18,450.00. -SBI" }
    ],

    urlBadge: "डोमेन और URL सुरक्षा निरीक्षक",
    urlTitle: "संदिग्ध URL और वेबसाइट स्कैनर",
    urlSubtitle: "भ्रामक डोमेन, नकली ब्रांड नाम, कच्चे IP एड्रेस और फ़िशिंग लिंक के लिए वेबसाइट लिंक जांचें।",
    urlTryLinks: "फ़िशिंग परीक्षण लिंक आज़माएं:",
    pasteUrlPlaceholder: "संदेहास्पद लिंक पेस्ट करें (जैसे sbi-kyc-verify.xyz)...",
    urlSafetyNotice: "सुरक्षा गारंटी: हम कभी भी संदिग्ध लिंक को खोलते या विज़िट नहीं करते। बोलोसेफ सुरक्षित तरीके से लिंक की संरचना की जांच करता है।",
    urlVerdictTitle: "URL खतरा आकलन",
    urlListenSummary: "सारांश सुनें",
    urlExplanationTitle: "निर्णय और व्याख्या",
    urlIndicatorsTitle: "डोमेन खतरा संकेत",
    urlHttpsFactTitle: "महत्वपूर्ण तथ्य: HTTPS ≠ सुरक्षित",
    urlHttpsBullet1: "HTTPS लॉक केवल यह बताता है कि कनेक्शन एन्क्रिप्टेड है, यह नहीं कि वेबसाइट असली है। ठग आसानी से मुफ्त SSL प्रमाणपत्र प्राप्त कर लेते हैं।",
    urlHttpsBullet2Prefix: "आधिकारिक भारतीय सरकारी वेबसाइटें केवल",
    urlHttpsBullet2Or: "या",
    urlDemoLinks: [
      { title: "नकली SBI फ़िशिंग", url: "http://sbi-kyc-verification.xyz/login.php?update=pan", badge: "उच्च जोखिम" },
      { title: "कच्चा IP एड्रेस स्कैम", url: "http://192.168.1.100/paytm-cashback/claim.php", badge: "उच्च जोखिम" },
      { title: "URL शॉर्टनर लिंक", url: "https://bit.ly/3xPanCardUpdate", badge: "संदिग्ध" },
      { title: "असली बैंक डोमेन", url: "https://www.onlinesbi.sbi", badge: "कम जोखिम" }
    ],

    upiBadge: "डिजिटल भुगतान सुरक्षा",
    upiTitle: "UPI और डिजिटल भुगतान धोखाधड़ी गाइड",
    upiSubtitle: "भारत में 60% से अधिक डिजिटल धोखाधड़ी UPI भुगतान को निशाना बनाती हैं। प्रमुख ठगी के तरीकों और बचाव के उपाय जानें।",
    upiTypesTitle: "प्रमुख भुगतान धोखाधड़ी प्रकार",
    upiThreatSuffix: "खतरा",
    upiHowTitle: "ठग लोगों को कैसे फंसाते हैं",
    upiGoldenTitle: "स्वर्णिम सुरक्षा नियम",
    upiRedFlagsTitle: "तुरंत पहचानने योग्य खतरे के संकेत",
    upiWhatToDoTitle: "क्या करें",

    dashTotalTitle: "कुल की गई जांचें",
    dashTotalSub: "ब्राउज़र में निजी रूप से सुरक्षित",
    dashHighTitle: "उच्च जोखिम वाले खतरे",
    dashHighSub: "फ़िशिंग और OTP स्कैम पकड़े गए",
    dashSuspTitle: "संदिग्ध जांचें",
    dashSuspSub: "स्वतंत्र पुष्टि आवश्यक",
    dashLowTitle: "सुरक्षित / कम जोखिम",
    dashLowSub: "कोई स्पष्ट खतरा नहीं मिला",
    dashPrivacyTitle: "गोपनीयता गारंटी:",
    dashPrivacyBody: "सभी जांच इतिहास केवल आपके स्थानीय ब्राउज़र स्टोरेज में रहता है। बोलोसेफ व्यक्तिगत पहचान, फोन नंबर या पासवर्ड एकत्र नहीं करता। OTP या PIN जैसे अंक लॉग से पहले स्वतः हटा दिए जाते हैं।",
    dashRecentTitle: "हाल की सुरक्षा जांचें",
    dashRecentSub: "अपने पिछले संदेश और URL जांच देखें",
    clearHistory: "इतिहास मिटाएं",
    dashClearConfirm: "क्या आप वाकई अपना स्थानीय जांच इतिहास मिटाना चाहते हैं?",
    dashEmptyTitle: "अभी तक कोई जांच इतिहास दर्ज नहीं है",
    dashEmptySub: "अपने सुरक्षा लॉग देखने के लिए संदेश या वेबसाइट URL स्कैन करें।",

    emTitle: "आपातकालीन डिजिटल सुरक्षा और साइबर रिपोर्टिंग",
    emSubtitle: "धोखाधड़ी वाले धन हस्तांतरण को रोकने के लिए 'गोल्डन ऑवर' में तुरंत कार्रवाई करें।",
    emHelplineBannerTitle: "राष्ट्रीय वित्तीय साइबर धोखाधड़ी हेल्पलाइन",
    emDial1930: "1930 डायल करें",
    emMhaDesc: "गृह मंत्रालय (MHA), भारत सरकार द्वारा संचालित सीधी आपातकालीन हेल्पलाइन।",
    emStepsHeading: "जो हुआ उसके आधार पर तुरंत कदम उठाएं",
    emScenarios: [
      {
        title: "1. मैंने गलती से अपना OTP या UPI PIN साझा कर दिया",
        steps: [
          "अपने बैंक के 24x7 आपातकालीन नंबर (डेबिट कार्ड के पीछे लिखा) पर कॉल करें और कार्ड व नेट बैंकिंग तुरंत बंद करवाएं।",
          "यदि कोई अनधिकृत निकासी SMS आए तो तुरंत 1930 पर कॉल करें।",
          "किसी दूसरे सुरक्षित फोन से अपने बैंकिंग पासवर्ड और UPI PIN बदलें।"
        ]
      },
      {
        title: "2. मेरे बैंक खाते से पैसे कट गए / ट्रांसफर हो गए",
        steps: [
          "पहले 2-3 घंटों (गोल्डन ऑवर) के भीतर 1930 पर कॉल करें। साइबर अधिकारी निकासी से पहले ठग के खाते को फ्रीज़ कर सकते हैं।",
          "अपना लेनदेन UTR नंबर, बैंक खाता और ठग की UPI ID / खाता संख्या तैयार रखें।",
          "आधिकारिक विवाद (chargeback) फॉर्म भरने के लिए अपनी बैंक शाखा जाएं।"
        ]
      },
      {
        title: "3. मैंने कोई ऐप (AnyDesk, TeamViewer या APK) इंस्टॉल किया",
        steps: [
          "रिमोट एक्सेस तोड़ने के लिए तुरंत Airplane Mode चालू करें या Wi-Fi और मोबाइल डेटा बंद करें।",
          "उस संदिग्ध ऐप को तुरंत अनइंस्टॉल करें और डिवाइस एडमिन अनुमति जांचें।",
          "किसी दूसरे सुरक्षित डिवाइस से अपने बैंकिंग पासवर्ड बदलें।"
        ]
      }
    ],
    emDisclaimer: "महत्वपूर्ण: बोलोसेफ साइबर मार्गदर्शन और स्कैम पहचान प्रदान करता है। यह एक सलाहकार उपकरण है और लेनदेन को वापस नहीं कर सकता या पुलिस शिकायत दर्ज नहीं कर सकता। हमेशा आधिकारिक बैंक और सरकारी अधिकारियों से संपर्क करें।",

    langModalTitle: "अपनी पसंदीदा भाषा चुनें",
    langModalSubtitle: "अंग्रेज़ी, हिन्दी और तेलुगु में पूर्ण UI और स्कैम विश्लेषण अनुवाद उपलब्ध है। लोकल Whisper 11 भाषाओं से अंग्रेज़ी में वॉइस अनुवाद करता है।",
    langFullSupportTag: "पूर्ण UI + विश्लेषण",
    langSpeechAiTag: "वॉइस-से-अंग्रेज़ी + AI सलाह (अंग्रेज़ी UI)",
    langTextOnlyTag: "अंग्रेज़ी UI फ़ॉलबैक",
    langVoiceIn: "वॉइस-से-अंग्रेज़ी",
    langTextIn: "केवल टेक्स्ट",
    langSpokenReply: "TTS सक्षम",
    langNoteLabel: "नोट:",
    langNoteBody: "अंग्रेज़ी, हिन्दी और तेलुगु में पूर्ण UI, स्कैम विश्लेषण, AI सलाह और Whisper वॉइस-से-अंग्रेज़ी समर्थन उपलब्ध है। अन्य भाषाओं में AI सलाह / वॉइस-से-अंग्रेज़ी काम करती है जबकि UI लेबल अंग्रेज़ी में रहते हैं। ब्राउज़र TTS के लिए डिवाइस में उस भाषा की आवाज़ इंस्टॉल होना आवश्यक है।",

    footerDesc: "भारत का AI-संचालित बहुभाषी वॉइस साइबर सुरक्षा सहायक। बुजुर्गों, छात्रों और नए डिजिटल भुगतान उपयोगकर्ताओं को फ़िशिंग, नकली KYC और UPI धोखाधड़ी से बचाने के लिए।",
    footerBadge1: "वॉइस-फर्स्ट आर्किटेक्चर",
    footerBadge2: "लोकल Whisper वॉइस-से-अंग्रेज़ी",
    footerBadge3: "कोई पासवर्ड सुरक्षित नहीं",
    footerPortalsTitle: "आधिकारिक हेल्पलाइन",
    footerPortal1: "राष्ट्रीय साइबर क्राइम पोर्टल",
    footerPortal2: "संचार साथी (चक्षु)",
    footerPortal3: "हेल्पलाइन 1930 (गोल्डन ऑवर)",
    footerAdvisoryTitle: "साइबर सलाहकार सूचना",
    footerAdvisoryBody: "बोलोसेफ खतरे की पहचान और जन-जागरूकता के लिए एक AI और नियम-आधारित सलाहकार उपकरण है। वित्तीय नुकसान की स्थिति में तुरंत अपने बैंक से संपर्क करें और 1930 पर कॉल करें।",
    footerCopyright: "बोलोसेफ। पूरे भारत में डिजिटल सुरक्षा के लिए विकसित।",
    footerQuote: "\"आपकी भाषा, आपकी आवाज़, आपकी डिजिटल सुरक्षा।\""
  },

  te: {
    appName: "బోలోసేఫ్ (BoloSafe)",
    aiShieldBadge: "AI రక్షణ",
    tagline: "మీ భాష, మీ స్వరం, మీ డిజిటల్ భద్రత",
    talkToBoloSafe: "బోలోసేఫ్‌తో మాట్లాడండి",
    checkMessage: "మెసేజ్ తనిఖీ చేయండి",
    checkWebsite: "వెబ్‌సైట్ లింక్ తనిఖీ",
    upiScams: "యూపీఐ మోసాల గైడ్",
    emergency: "ఎమర్జెన్సీ 1930",
    dashboard: "భద్రతా డాష్‌బోర్డ్",
    selectLanguage: "భాష ఎంచుకోండి",
    changeLanguageTitle: "భాష మార్చండి",
    helplineLabel: "హెల్ప్‌లైన్",
    helplineTitle: "సైబర్ క్రైమ్ హెల్ప్‌లైన్ 1930",
    engineBannerPrefix: "బోలోసేఫ్ ఇంజిన్:",
    engineBannerText: "స్థానిక సైబర్ భద్రతా నియమాల ఇంజిన్ సక్రియంగా ఉంది (AI API కీ అవసరం లేదు • 100% ఉచితం)",

    riskHigh: "అత్యధిక ప్రమాదం (HIGH RISK)",
    riskSuspicious: "అనుమానాస్పదం (SUSPICIOUS)",
    riskLow: "తక్కువ ప్రమాదం (LOW RISK)",
    sevCritical: "తీవ్రమైనది",
    sevHigh: "ఎక్కువ",
    sevMedium: "మధ్యస్థం",
    sevLow: "తక్కువ",

    analyzing: "సైబర్ బెదిరింపులను విశ్లేషిస్తోంది...",
    riskScore: "రిస్క్ స్కోర్",
    warningSigns: "గుర్తించిన ప్రమాద సంకేతాలు",
    recommendedActions: "మీరు తీసుకోవాల్సిన చర్యలు",
    goldenRules: "ముఖ్యమైన భద్రతా సూత్రాలు",
    listen: "వినండి",
    mute: "మ్యూట్",
    copy: "కాపీ",
    copied: "కాపీ అయింది",
    clear: "క్లియర్",
    close: "మూసివేయండి",
    analyze: "విశ్లేషించండి",

    heroBadge: "వాయిస్-ఫస్ట్ AI భద్రతా కవచం",
    welcomePrefix: "స్వాగతం",
    heroDesc: "మీ వ్యక్తిగత డిజిటల్ భద్రతా సహాయకుడు. మైక్ ద్వారా ఏ భాషలోనైనా మాట్లాడండి — లోకల్ Whisper మీ మాటలను విశ్లేషణ కోసం ఇంగ్లీష్‌లోకి మారుస్తుంది మరియు బోలోసేఫ్ మీ ఎంచుకున్న భాషలో సమాధానం ఇస్తుంది.",
    assistantTitle: "బోలోసేఫ్ వాయిస్ అసిస్టెంట్",
    statusListeningBadge: "వింటోంది",
    statusProcessingBadge: "ప్రాసెస్ చేస్తోంది",
    statusStoppedBadge: "ఆగింది",
    statusErrorBadge: "మైక్ సమాచారం",
    statusListeningVoice: "స్వరం గుర్తించబడింది — రికార్డ్ అవుతోంది...",
    statusListeningSilent: "మైక్రోఫోన్ సిద్ధంగా ఉంది — ఇప్పుడు మాట్లాడండి...",
    statusProcessingDesc: "లోకల్ Whisper ద్వారా మీ మాటలను ఇంగ్లీష్‌లోకి మారుస్తోంది...",
    statusSpeakingDesc: "సమాధానం వినిపిస్తోంది:",
    statusReadyDesc: "మీకు సహాయం చేయడానికి సిద్ధం:",
    micNoticeLabel: "మైక్రోఫోన్ గమనిక:",
    micUnsupportedMsg: "ఈ బ్రౌజర్‌లో ఆడియో రికార్డింగ్ సపోర్ట్ లేదు. దయచేసి Google Chrome లేదా Microsoft Edge ఉపయోగించండి లేదా కింద టైప్ చేయండి.",
    whisperStatusLabel: "లోకల్ Whisper స్థితి:",
    whisperUnavailableMsg: "లోకల్ Whisper లోడ్ అవుతోంది లేదా అందుబాటులో లేదు. మీరు కింద టైప్ చేసి అడగవచ్చు.",
    retryMic: "మళ్ళీ ప్రయత్నించండి",
    lowConfidenceLabel: "అనువాద నమ్మకం తక్కువగా ఉంది —",
    analyzingRisk: "సైబర్ భద్రతా ప్రమాదాన్ని విశ్లేషిస్తోంది...",
    quickScenariosLabel: "త్వరిత ఉదాహరణలు:",
    recLabel: "REC",
    voiceDetectedHint: "స్వరం రికార్డ్ అవుతోంది — పూర్తయిన తర్వాత రికార్డింగ్ ఆపండి నొక్కండి",
    recordingSilentHint: "రికార్డింగ్ ఆన్ — నిశ్శబ్దం",
    stopRecording: "రికార్డింగ్ ఆపండి",
    speakNowPrompt: "ఇప్పుడు మాట్లాడండి…",
    processingEnglishHint: "లోకల్ Whisper ద్వారా ఇంగ్లీష్‌లోకి మారుస్తోంది…",
    tapToSpeakTitle: "మాట్లాడటానికి నొక్కండి",
    stopListeningTitle: "వినడం ఆపండి",
    recordingPlaceholder: "రికార్డింగ్… ఆపిన తర్వాత ఇంగ్లీష్ టెక్స్ట్ ఇక్కడ కనిపిస్తుంది",
    askAssistantPlaceholder: "సైబర్ మోసాల గురించి ఏదైనా అడగండి లేదా మెసేజ్ పేస్ట్ చేయండి...",
    sendQueryTitle: "పంపండి",
    speakInLabel: "మాట్లాడే భాష:",
    autoDetect: "ఆటో-డిటెక్ట్",
    toEnglishHint: "→ బాక్స్‌లో ఇంగ్లీష్ టెక్స్ట్",
    aiResponseInLabel: "AI సమాధానం భాష:",
    offlineFallbackError: "బ్యాకెండ్ సర్వర్‌ను చేరుకోలేకపోయాము. దయచేసి http://localhost:8000 వద్ద సర్వర్ నడుస్తోందని నిర్ధారించుకోండి.",
    welcomeAssistantMsg: "నమస్తే! నేను బోలోసేఫ్ (BoloSafe), మీ డిజిటల్ భద్రతా సహాయకుడిని. మీరు మైక్ ద్వారా ఏ భాషలోనైనా మాట్లాడవచ్చు లేదా టైప్ చేయవచ్చు. ఖచ్చితమైన విశ్లేషణ కోసం మాటలు ఇంగ్లీష్‌లోకి మారుతాయి మరియు నేను సమాధానం ఇస్తాను:",
    quickPrompts: [
      { text: "Someone is asking for my OTP to verify my account. Should I give it?", label: "OTP అభ్యర్థన" },
      { text: "Is this bank message genuine or a scam?", label: "బ్యాంక్ SMS తనిఖీ" },
      { text: "Someone sent a QR code and asked me to scan it to receive money.", label: "QR కోడ్ మోసం" },
      { text: "Got an SMS that my electricity will be cut tonight at 9:30 PM.", label: "కరెంట్ బిల్లు మోసం" }
    ],

    msgBadge: "సైబర్ బెదిరింపు గుర్తింపు ఇంజిన్",
    msgTitle: "అనుమానాస్పద సందేశ స్కానర్",
    msgSubtitle: "మోసపూరిత సంకేతాలను గుర్తించడానికి ఏదైనా SMS, WhatsApp అలర్ట్, బ్యాంక్ నోటీసు లేదా UPI మెసేజ్‌ను పేస్ట్ చేయండి లేదా మాట్లాడండి.",
    msgTryScenarios: "డెమో ఉదాహరణలను ప్రయత్నించండి:",
    msgSpeakBtn: "మెసేజ్ మాట్లాడండి",
    msgListeningBtn: "వింటోంది...",
    pasteMessagePlaceholder: "అనుమానాస్పద SMS లేదా వాట్సాప్ మెసేజ్‌ను ఇక్కడ పేస్ట్ చేయండి...",
    msgCharsLabel: "అక్షరాలు",
    msgAnalyzedIn: "విశ్లేషణ భాష:",
    msgScanningBtn: "తనిఖీ చేస్తోంది...",
    msgAnalyzeBtn: "మెసేజ్ విశ్లేషించండి",
    msgVerdictTitle: "ప్రమాద అంచనా ఫలితం",
    msgListenIn: "వినండి:",
    msgExplanationTitle: "సులభమైన భాషలో వివరణ",
    msgWarningsTitle: "గుర్తించిన ప్రమాద సంకేతాలు",
    msgMatchedTrigger: "గుర్తించిన పదం:",
    msgRecommendedTitle: "వెంటనే తీసుకోవాల్సిన చర్యలు",
    msgDemoScenarios: [
      { title: "ఉదాహరణ 1: నకిలీ KYC భయం", badge: "అత్యధిక ప్రమాదం", text: "Dear Customer, Your SBI Bank account will be blocked today within 24 hours. Complete your KYC immediately using this link: http://bit.ly/sbi-kyc-verify" },
      { title: "ఉదాహరణ 2: OTP దొంగతనం", badge: "అత్యధిక ప్రమాదం", text: "Dear User, Your bank representative needs your 6-digit OTP to verify your recent transaction and unlock your account. Please share it urgently." },
      { title: "ఉదాహరణ 3: నకిలీ UPI రీఫండ్", badge: "అత్యధిక ప్రమాదం", text: "Congratulations! Your cashback refund of Rs 5,000 has been approved. Approve this UPI collect request and enter your UPI PIN to receive money in bank." },
      { title: "ఉదాహరణ 4: నకిలీ కరెంట్ కట్", badge: "అత్యధిక ప్రమాదం", text: "Urgent Notice: Electricity power will be disconnected tonight at 9:30 PM due to unpaid bill. Immediately contact Electricity Officer on 9876543210." },
      { title: "ఉదాహరణ 5: అసలైన బ్యాంక్ అలర్ట్", badge: "తక్కువ ప్రమాదం", text: "Your SBI A/c XX1234 was credited with INR 2,500.00 on 28-Nov-26 by UPI/Transfer. Available balance: INR 18,450.00. -SBI" }
    ],

    urlBadge: "డొమైన్ & URL భద్రతా తనిఖీ",
    urlTitle: "అనుమానాస్పద URL & వెబ్‌సైట్ స్కానర్",
    urlSubtitle: "నకిలీ డొమైన్‌లు, బ్రాండ్ అనుకరణలు, IP చిరునామాలు మరియు ఫిషింగ్ లింక్‌ల కోసం వెబ్‌సైట్ లింక్‌లను తనిఖీ చేయండి.",
    urlTryLinks: "ఫిషింగ్ పరీక్ష లింక్‌లను ప్రయత్నించండి:",
    pasteUrlPlaceholder: "అనుమానాస్పద వెబ్‌సైట్ లింక్‌ను పేస్ట్ చేయండి...",
    urlSafetyNotice: "భద్రతా హామీ: మేము అనుమానాస్పద లింక్‌లను ఎప్పుడూ తెరవము. బోలోసేఫ్ సురక్షితంగా లింక్ నిర్మాణాన్ని మాత్రమే తనిఖీ చేస్తుంది.",
    urlVerdictTitle: "URL ప్రమాద అంచనా",
    urlListenSummary: "సారాంశం వినండి",
    urlExplanationTitle: "ఫలితం & వివరణ",
    urlIndicatorsTitle: "డొమైన్ ప్రమాద సంకేతాలు",
    urlHttpsFactTitle: "ముఖ్యమైన నిజం: HTTPS ≠ సురక్షితం",
    urlHttpsBullet1: "HTTPS తాళం గుర్తు కనెక్షన్ ఎన్‌క్రిప్ట్ అయిందని మాత్రమే చూపుతుంది, వెబ్‌సైట్ అసలైనదని కాదు. మోసగాళ్లు ఉచిత SSL సర్టిఫికేట్లు పొందుతున్నారు.",
    urlHttpsBullet2Prefix: "అధికారిక భారత ప్రభుత్వ వెబ్‌సైట్‌లు ఎప్పుడూ",
    urlHttpsBullet2Or: "లేదా",
    urlDemoLinks: [
      { title: "నకిలీ SBI ఫిషింగ్", url: "http://sbi-kyc-verification.xyz/login.php?update=pan", badge: "అత్యధిక ప్రమాదం" },
      { title: "IP చిరునామా మోసం", url: "http://192.168.1.100/paytm-cashback/claim.php", badge: "అత్యధిక ప్రమాదం" },
      { title: "URL షార్ట్‌నర్ లింక్", url: "https://bit.ly/3xPanCardUpdate", badge: "అనుమానాస్పదం" },
      { title: "అసలైన బ్యాంక్ డొమైన్", url: "https://www.onlinesbi.sbi", badge: "తక్కువ ప్రమాదం" }
    ],

    upiBadge: "డిజిటల్ చెల్లింపుల రక్షణ",
    upiTitle: "UPI & డిజిటల్ చెల్లింపుల మోసాల గైడ్",
    upiSubtitle: "భారతదేశంలో 60% పైగా డిజిటల్ మోసాలు UPI చెల్లింపులను లక్ష్యంగా చేసుకుంటున్నాయి. మోసాల రకాలను మరియు రక్షణ మార్గాలను తెలుసుకోండి.",
    upiTypesTitle: "సాధారణ చెల్లింపు మోసాల రకాలు",
    upiThreatSuffix: "ప్రమాదం",
    upiHowTitle: "మోసగాళ్లు ఎలా వలలో వేస్తారు",
    upiGoldenTitle: "ముఖ్యమైన రక్షణ నియమం",
    upiRedFlagsTitle: "వెంటనే గుర్తించాల్సిన ప్రమాద సంకేతాలు",
    upiWhatToDoTitle: "ఏం చేయాలి",

    dashTotalTitle: "మొత్తం స్కాన్లు",
    dashTotalSub: "బ్రౌజర్‌లో ప్రైవేట్‌గా నిల్వ చేయబడింది",
    dashHighTitle: "అత్యధిక ప్రమాదకరమైనవి",
    dashHighSub: "ఫిషింగ్ & OTP మోసాలు గుర్తించబడ్డాయి",
    dashSuspTitle: "అనుమానాస్పద తనిఖీలు",
    dashSuspSub: "స్వతంత్ర నిర్ధారణ అవసరం",
    dashLowTitle: "సురక్షితమైనవి / తక్కువ ప్రమాదం",
    dashLowSub: "స్పష్టమైన ప్రమాదాలు లేవు",
    dashPrivacyTitle: "గోప్యతా హామీ:",
    dashPrivacyBody: "అన్ని స్కాన్ వివరాలు మీ స్థానిక బ్రౌజర్‌లో మాత్రమే ఉంటాయి. బోలోసేఫ్ వ్యక్తిగత వివరాలు, ఫోన్ నంబర్లు లేదా పాస్‌వర్డ్‌లను సేకరించదు.",
    dashRecentTitle: "ఇటీవలి భద్రతా స్కాన్లు",
    dashRecentSub: "మీ గత సందేశం మరియు URL తనిఖీలను చూడండి",
    clearHistory: "చరిత్రను తొలగించు",
    dashClearConfirm: "మీ స్థానిక స్కాన్ చరిత్రను తొలగించాలనుకుంటున్నారా?",
    dashEmptyTitle: "ఇంకా ఎలాంటి స్కాన్ చరిత్ర నమోదు కాలేదు",
    dashEmptySub: "మీ భద్రతా లాగ్‌లను చూడటానికి మెసేజ్ లేదా URL ను స్కాన్ చేయండి.",

    emTitle: "అత్యవసర డిజిటల్ భద్రత & సైబర్ ఫిర్యాదు",
    emSubtitle: "మోసపూరిత నగదు బదిలీని నిలిపివేయడానికి 'గోల్డెన్ అవర్'లో వెంటనే స్పందించండి.",
    emHelplineBannerTitle: "జాతీయ ఆర్థిక సైబర్ మోసాల హెల్ప్‌లైన్",
    emDial1930: "1930 కు కాల్ చేయండి",
    emMhaDesc: "భారత ప్రభుత్వ హోం వ్యవహారాల మంత్రిత్వ శాఖ (MHA) నిర్వహించే ప్రత్యక్ష అత్యవసర హెల్ప్‌లైన్.",
    emStepsHeading: "జరిగిన దాని ఆధారంగా వెంటనే తీసుకోవాల్సిన చర్యలు",
    emScenarios: [
      {
        title: "1. నేను పొరపాటున నా OTP లేదా UPI PIN చెప్పాను",
        steps: [
          "మీ బ్యాంక్ 24x7 హెల్ప్‌లైన్ (డెబిట్ కార్డ్ వెనుక ఉంటుంది) కు కాల్ చేసి కార్డ్ & నెట్ బ్యాంకింగ్‌ను వెంటనే బ్లాక్ చేయించండి.",
          "అనధికారిక డెబిట్ SMS వస్తే వెంటనే 1930కి కాల్ చేయండి.",
          "మరో సురక్షితమైన ఫోన్ నుండి మీ బ్యాంకింగ్ పాస్‌వర్డ్‌లు మరియు UPI PIN మార్చండి."
        ]
      },
      {
        title: "2. నా బ్యాంక్ ఖాతా నుండి డబ్బులు బదిలీ అయ్యాయి",
        steps: [
          "మొదటి 2-3 గంటల్లో (గోల్డెన్ అవర్) 1930కి కాల్ చేయండి. డబ్బులు విత్‌డ్రా కాకముందే మోసగాడి ఖాతాను ఫ్రీజ్ చేయవచ్చు.",
          "మీ లావాదేవీ UTR నంబర్, మీ బ్యాంక్ ఖాతా మరియు మోసగాడి UPI ID సిద్ధంగా ఉంచుకోండి.",
          "అధికారిక ఫిర్యాదు కోసం మీ బ్యాంక్ బ్రాంచ్‌ను సంప్రదించండి."
        ]
      },
      {
        title: "3. నేను AnyDesk, TeamViewer లేదా APK యాప్ ఇన్‌స్టాల్ చేశాను",
        steps: [
          "రిమోట్ యాక్సెస్‌ను ఆపడానికి వెంటనే Airplane Mode ఆన్ చేయండి లేదా Wi-Fi/మొబైల్ డేటా ఆఫ్ చేయండి.",
          "ఆ యాప్‌ను వెంటనే అన్‌ఇన్‌స్టాల్ చేయండి.",
          "మరో సురక్షితమైన పరికరం నుండి బ్యాంకింగ్ పాస్‌వర్డ్‌లను మార్చండి."
        ]
      }
    ],
    emDisclaimer: "ముఖ్య గమనిక: బోలోసేఫ్ సైబర్ మార్గదర్శకత్వం మరియు మోసాల గుర్తింపును మాత్రమే అందిస్తుంది. ఇది లావాదేవీలను వెనక్కి తీసుకురాలేదు లేదా పోలీసు ఫిర్యాదు నమోదు చేయలేదు. ఎల్లప్పుడూ అధికారిక బ్యాంకు మరియు ప్రభుత్వ అధికారులను సంప్రదించండి.",

    langModalTitle: "మీకు నచ్చిన భాషను ఎంచుకోండి",
    langModalSubtitle: "ఇంగ్లీష్, హిందీ మరియు తెలుగు భాషలలో పూర్తి UI మరియు స్కామ్ విశ్లేషణ అనువాదం అందుబాటులో ఉంది. లోకల్ Whisper 11 భాషల నుండి ఇంగ్లీష్‌లోకి మారుస్తుంది.",
    langFullSupportTag: "పూర్తి UI + విశ్లేషణ",
    langSpeechAiTag: "వాయిస్-టు-ఇంగ్లీష్ + AI సలహా (ఇంగ్లీష్ UI)",
    langTextOnlyTag: "ఇంగ్లీష్ UI ఫాల్‌బ్యాక్",
    langVoiceIn: "వాయిస్-టు-ఇంగ్లీష్",
    langTextIn: "టెక్స్ట్ మాత్రమే",
    langSpokenReply: "TTS సామర్థ్యం",
    langNoteLabel: "గమనిక:",
    langNoteBody: "ఇంగ్లీష్, హిందీ మరియు తెలుగులో పూర్తి UI, స్కామ్ విశ్లేషణ, AI సలహా మరియు Whisper వాయిస్-టు-ఇంగ్లీష్ సపోర్ట్ ఉంది. ఇతర భాషలలో AI సలహా / వాయిస్-టు-ఇంగ్లీష్ పనిచేస్తుంది, కానీ UI లేబుల్స్ ఇంగ్లీష్‌లో కనిపిస్తాయి. TTS కోసం మీ బ్రౌజర్‌లో ఆ భాష వాయిస్ ఇన్‌స్టాల్ అయి ఉండాలి.",

    footerDesc: "భారతదేశపు AI ఆధారిత బహుభాషా వాయిస్ సైబర్ భద్రతా సహాయకుడు. ఫిషింగ్, నకిలీ KYC మరియు UPI మోసాలను గుర్తించడానికి సహాయపడుతుంది.",
    footerBadge1: "వాయిస్-ఫస్ట్ ఆర్కిటెక్చర్",
    footerBadge2: "లోకల్ Whisper వాయిస్-టు-ఇంగ్లీష్",
    footerBadge3: "పాస్‌వర్డ్‌లు నిల్వ చేయబడవు",
    footerPortalsTitle: "అధికారిక హెల్ప్‌లైన్లు",
    footerPortal1: "జాతీయ సైబర్ క్రైమ్ పోర్టల్",
    footerPortal2: "సంచార్ సాథీ (చక్షు)",
    footerPortal3: "హెల్ప్‌లైన్ 1930 (గోల్డెన్ అవర్)",
    footerAdvisoryTitle: "సైబర్ సలహా గమనిక",
    footerAdvisoryBody: "బోలోసేఫ్ అనేది మోసాల గుర్తింపు మరియు అవగాహన కోసం రూపొందించబడిన సహాయక సాధనం. ఆర్థిక నష్టం జరిగితే వెంటనే మీ బ్యాంకును సంప్రదించి 1930కి కాల్ చేయండి.",
    footerCopyright: "బోలోసేఫ్. భారతదేశంలో డిజిటల్ భద్రత కోసం రూపొందించబడింది.",
    footerQuote: "\"మీ భాష, మీ స్వరం, మీ డిజిటల్ భద్రత.\""
  }
};

export const UPI_SCAM_TRANSLATIONS = {
  hi: {
    "upi-collect-request": {
      title: "नकली UPI कलेक्ट / रिफंड अनुरोध",
      severity: "गंभीर",
      tagline: "पैसे पाने के लिए कभी भी UPI PIN की जरूरत नहीं होती!",
      how_it_works: "ठग OLX, Quikr या कस्टमर केयर पर खरीदार बनकर आपको 'रिफंड' या 'पेमेंट' का कलेक्ट अनुरोध भेजते हैं और कहते हैं कि पैसे पाने के लिए PIN डालें। PIN डालते ही आपके खाते से पैसे कट जाते हैं।",
      golden_rule: "पैसे प्राप्त करने के लिए आपको कभी भी UPI PIN नहीं डालना होता। PIN डालने का मतलब हमेशा आपके खाते से पैसे कटना है।",
      red_flags: [
        "कॉल करने वाला कहता है 'रिफंड पाने के लिए अनुरोध स्वीकार करें'",
        "ऐप स्क्रीन पर 'Pay' या 'Money will be deducted' दिखता है",
        "ठग कहता है कि यह बस एक टेस्टिंग ट्रांजैक्शन है"
      ],
      action_steps: [
        "UPI ऐप में 'Decline' या 'Reject' दबाएं",
        "कॉल तुरंत काट दें और नंबर ब्लॉक करें",
        "UPI ऐप में ऐसे अज्ञात अनुरोधों की रिपोर्ट करें"
      ]
    },
    "qr-code-scam": {
      title: "QR कोड स्कैन धोखाधड़ी",
      severity: "गंभीर",
      tagline: "QR कोड स्कैन करके पैसे मिलते नहीं, बल्कि कटते हैं!",
      how_it_works: "ठग किराए, सामान बेचने या कैशबैक का बहाना बनाकर WhatsApp पर QR कोड भेजते हैं और कहते हैं कि पैसे पाने के लिए इसे स्कैन करके PIN डालें।",
      golden_rule: "QR कोड सिर्फ किसी को पैसे भेजने (Pay) के लिए स्कैन किया जाता है, पैसे प्राप्त करने के लिए कभी नहीं।",
      red_flags: [
        "अनजान व्यक्ति पैसे भेजने के लिए WhatsApp पर QR कोड भेजता है",
        "कहा जाता है 'GPay/PhonePe से स्कैन करो और 1 रुपये या 5000 डालो'",
        "जल्दी करने का दबाव बनाया जाता है"
      ],
      action_steps: [
        "पैसे पाने के लिए कभी कोई QR कोड स्कैन न करें",
        "सीधे अपना मोबाइल नंबर या UPI ID दें (पैसे बिना स्कैन किए सीधे खाते में आते हैं)"
      ]
    },
    "screen-share-kyc": {
      title: "रिमोट स्क्रीन-शेयरिंग (AnyDesk/TeamViewer) धोखाधड़ी",
      severity: "गंभीर",
      tagline: "बैंक सपोर्ट के नाम पर फोन का नियंत्रण लेना",
      how_it_works: "नकली बैंक या बिजली अधिकारी बनकर ठग फोन की समस्या ठीक करने के बहाने AnyDesk, TeamViewer या RustDesk इंस्टॉल करवाते हैं और फिर आपकी स्क्रीन पर आने वाले OTP और UPI PIN देख लेते हैं।",
      golden_rule: "कोई भी असली बैंक या सरकारी विभाग आपसे कभी भी AnyDesk या स्क्रीन-शेयरिंग ऐप डाउनलोड करने को नहीं कहता।",
      red_flags: [
        "Play Store से 'QuickSupport' या 'AnyDesk' डाउनलोड करने को कहा जाता है",
        "कॉल पर 9-अंकों का एक्सेस कोड मांगा जाता है",
        "खाता या सिम आज बंद होने की धमकी दी जाती है"
      ],
      action_steps: [
        "कॉल तुरंत काट दें और कोई ऐप इंस्टॉल न करें",
        "यदि इंस्टॉल कर लिया है, तो तुरंत इंटरनेट बंद करें और ऐप हटाएं",
        "किसी भी वित्तीय नुकसान पर 1930 पर कॉल करें"
      ]
    },
    "fake-cashback-reward": {
      title: "नकली कैशबैक और स्क्रैच कार्ड लिंक",
      severity: "उच्च",
      tagline: "लॉटरी या इनाम के नाम पर बैंक विवरण चोरी",
      how_it_works: "आपको SMS या WhatsApp पर लिंक मिलता है कि आपने ₹2,500 का कैशबैक जीता है। लिंक नकली UPI ऐप जैसा पेज खोलता है और इनाम लेने के लिए आपका UPI PIN या बैंक विवरण मांगता है।",
      golden_rule: "असली कैशबैक सीधे आपके ऐप वॉलेट या बैंक में आता है—इसके लिए कभी बाहरी लिंक पर PIN नहीं मांगा जाता।",
      red_flags: [
        "संदिग्ध लिंक (.xyz, .top या bit.ly) से इनाम का दावा",
        "वेब पेज पर UPI PIN, CVV या ATM PIN मांगा जाता है"
      ],
      action_steps: [
        "संदेश को तुरंत हटाएं और लिंक पर क्लिक न करें",
        "केवल अपने आधिकारिक UPI ऐप के अंदर ही रिवॉर्ड जांचें"
      ]
    }
  },
  te: {
    "upi-collect-request": {
      title: "నకిలీ UPI కలెక్ట్ / రీఫండ్ అభ్యర్థన",
      severity: "తీవ్రమైనది",
      tagline: "డబ్బు పొందడానికి ఎప్పుడూ UPI PIN అవసరం లేదు!",
      how_it_works: "మోసగాళ్లు OLX లేదా కస్టమర్ కేర్ పేరుతో మీకు 'రీఫండ్' లేదా 'పేమెంట్' కలెక్ట్ రిక్వెస్ట్ పంపి, డబ్బు రావడానికి PIN ఎంటర్ చేయమని చెబుతారు. PIN ఎంటర్ చేసిన వెంటనే మీ ఖాతా నుండి డబ్బు పోతుంది.",
      golden_rule: "డబ్బు పొందడానికి మీరు ఎప్పుడూ UPI PIN ఎంటర్ చేయాల్సిన అవసరం లేదు. PIN ఎంటర్ చేస్తే ఎల్లప్పుడూ మీ ఖాతా నుండి డబ్బు కట్ అవుతుంది.",
      red_flags: [
        "ఫోన్ చేసిన వ్యక్తి 'రీఫండ్ రావడానికి రిక్వెస్ట్ అప్రూవ్ చేయండి' అని చెప్పడం",
        "యాప్ స్క్రీన్‌పై 'Pay' అని చూపించడం",
        "'ఇది కేవలం టెస్ట్ ట్రాన్సాక్షన్ మాత్రమే' అని నమ్మించడం"
      ],
      action_steps: [
        "మీ UPI యాప్‌లో వెంటనే 'Decline' లేదా 'Reject' నొక్కండి",
        "కాల్ కట్ చేసి ఆ నంబర్‌ను బ్లాక్ చేయండి",
        "యాప్‌లో ఆ మోసపూరిత అభ్యర్థనను రిపోర్ట్ చేయండి"
      ]
    },
    "qr-code-scam": {
      title: "QR కోడ్ స్కాన్ మోసం",
      severity: "తీవ్రమైనది",
      tagline: "QR కోడ్ స్కాన్ చేస్తే డబ్బు రాదు — మీ ఖాతా నుండి కట్ అవుతుంది!",
      how_it_works: "వస్తువు కొనుగోలు లేదా అద్దె పేరుతో మోసగాళ్లు WhatsApp లో QR కోడ్ పంపి, డబ్బు పొందడానికి దానిని స్కాన్ చేసి PIN ఎంటర్ చేయమని చెబుతారు.",
      golden_rule: "QR కోడ్ కేవలం ఇతరులకు డబ్బు చెల్లించడానికి మాత్రమే; డబ్బు పొందడానికి ఎప్పుడూ స్కాన్ చేయవద్దు.",
      red_flags: [
        "అపరిచితుడు డబ్బు పంపడానికి WhatsApp లో QR కోడ్ పంపడం",
        "GPay/PhonePe ద్వారా స్కాన్ చేసి మొత్తం ఎంటర్ చేయమని చెప్పడం",
        "వెంటనే చేయమని తొందరపెట్టడం"
      ],
      action_steps: [
        "డబ్బు పొందడానికి ఎప్పుడూ QR కోడ్ స్కాన్ చేయవద్దు",
        "మీ మొబైల్ నంబర్ లేదా UPI ID మాత్రమే ఇవ్వండి (స్కాన్ లేకుండానే డబ్బు వస్తుంది)"
      ]
    },
    "screen-share-kyc": {
      title: "రిమోట్ స్క్రీన్-షేరింగ్ (AnyDesk/TeamViewer) మోసం",
      severity: "తీవ్రమైనది",
      tagline: "బ్యాంక్ సపోర్ట్ పేరుతో ఫోన్ నియంత్రణ తీసుకోవడం",
      how_it_works: "నకిలీ బ్యాంక్ లేదా కరెంట్ అధికారిగా నటిస్తూ AnyDesk, TeamViewer వంటి యాప్‌లు ఇన్‌స్టాల్ చేయించి, మీ స్క్రీన్‌పై వచ్చే OTP మరియు PINలను దొంగిలిస్తారు.",
      golden_rule: "ఏ అసలైన బ్యాంకు లేదా ప్రభుత్వ సంస్థ మిమ్మల్ని AnyDesk లేదా స్క్రీన్-షేరింగ్ యాప్ డౌన్‌లోడ్ చేయమని అడగదు.",
      red_flags: [
        "Play Store నుండి 'QuickSupport' లేదా 'AnyDesk' డౌన్‌లోడ్ చేయమని చెప్పడం",
        "9 అంకెల యాక్సెస్ కోడ్ అడగడం",
        "ఖాతా లేదా సిమ్ ఈరోజే బ్లాక్ అవుతుందని భయపెట్టడం"
      ],
      action_steps: [
        "వెంటనే కాల్ కట్ చేయండి, ఎలాంటి యాప్ ఇన్‌స్టాల్ చేయవద్దు",
        "ఇప్పటికే ఇన్‌స్టాల్ చేసి ఉంటే వెంటనే ఇంటర్నెట్ ఆపి యాప్ తొలగించండి",
        "డబ్బు పోతే వెంటనే 1930కి కాల్ చేయండి"
      ]
    },
    "fake-cashback-reward": {
      title: "నకిలీ క్యాష్‌బ్యాక్ & స్క్రాచ్ కార్డ్ లింక్‌లు",
      severity: "ఎక్కువ",
      tagline: "బహుమతి పేరుతో బ్యాంక్ వివరాలు దొంగిలించడం",
      how_it_works: "మీరు ₹2,500 క్యాష్‌బ్యాక్ గెలుచుకున్నారని నకిలీ లింక్ వస్తుంది. ఆ లింక్ నకిలీ UPI పేజీని తెరిచి PIN లేదా కార్డ్ వివరాలు అడుగుతుంది.",
      golden_rule: "అసలైన క్యాష్‌బ్యాక్ నేరుగా మీ యాప్‌లో వస్తుంది — బయటి లింక్‌లో PIN అడగదు.",
      red_flags: [
        "అనుమానాస్పద లింక్ (.xyz, .top, bit.ly) ద్వారా బహుమతి క్లెయిమ్",
        "వెబ్‌పేజీలో UPI PIN, CVV లేదా ATM PIN అడగడం"
      ],
      action_steps: [
        "ఆ సందేశాన్ని వెంటనే డిలీట్ చేయండి, లింక్ క్లిక్ చేయవద్దు",
        "మీ అధికారిక UPI యాప్ లోపల మాత్రమే రివార్డ్‌లను తనిఖీ చేయండి"
      ]
    }
  }
};

export function getT(lang = 'en') {
  return UI_TRANSLATIONS[lang] || UI_TRANSLATIONS.en;
}
