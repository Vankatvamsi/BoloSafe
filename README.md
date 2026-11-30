# 🛡️ BoloSafe: AI-Powered Multilingual Voice Cybersecurity Assistant

> **"Your Language, Your Voice, Your Digital Safety."**  
> *Category: Artificial Intelligence + Cybersecurity + Voice Technology + Digital Safety*  
> *Target: Hackathon Round 2 Prototype*

---

## 🌟 1. Project Overview

**BoloSafe** is an AI-powered, multilingual, voice-first cybersecurity assistant engineered to protect everyday citizens across India from digital fraud, phishing attacks, fake KYC deactivations, fraudulent UPI collect requests, and malicious website links.

With over 14 billion monthly UPI transactions in India, cybercriminals increasingly exploit fear and urgency through SMS, WhatsApp, and phone calls. Vulnerable populations—including senior citizens, students, rural communities, and first-time smartphone users—are targeted with technical English jargon they cannot decipher.

**BoloSafe bridges this divide by turning cybersecurity into a natural conversation in the user's mother tongue.**

---

## 🚀 2. Key Features

### 🎙️ A. AI Voice Assistant
- **Prominent Voice Interaction:** One-tap microphone recording with animated waveform indicators.
- **Natural Language Voice Consultation:** Ask questions like *"Mujhe ek KYC message aaya hai, kya ye fake hai?"* or *"Someone is asking for my OTP to verify my account. What should I do?"*.
- **Spoken Audio Responses:** Uses a matching installed browser voice when available, or optional Azure Speech when configured. It never substitutes an English voice for a different selected language.
- **Transcript Editing & Manual Fallback:** Live speech-to-text with editable text input for noisy environments.

### 📩 B. Suspicious Message Scanner
- **Multi-Source Ingestion:** Scan SMS messages, WhatsApp forwards, banking notices, utility bill warnings, and lottery claims.
- **Explainable Cybersecurity Engine:** Evaluates artificial urgency, banking impersonation (SBI, HDFC, ICICI, PNB, RBI), OTP/credential theft, UPI payment manipulation, fake helpline numbers, and APK downloads.
- **Structured Threat Verdict:** Returns Risk Level (`LOW RISK`, `SUSPICIOUS`, `HIGH RISK`), Explainable Risk Score (0–100), detailed warning sign chips with matched trigger evidence, and actionable immediate advice.

### 🌐 C. Suspicious URL Scanner
- **Non-Intrusive Structural Inspection:** Analyzes links safely without executing malicious code or browsing to dangerous sites.
- **Phishing Heuristics:** Detects raw IP addresses as hosts, typo-squatted lookalike domains (e.g. `sbi-kyc-verification.xyz`), high-risk TLDs (`.xyz`, `.top`, `.buzz`), URL shorteners (`bit.ly`, `tinyurl`), and credential-harvesting paths.
- **Educational Cybersecurity Fact:** Explicitly educates users that an **HTTPS padlock does NOT equal safe**, as modern scammers acquire free SSL certificates.

### 💳 D. UPI & Digital Payment Scam Guide
- Dedicated interactive scam catalog covering:
  1. Fake UPI Collect Requests (*"You NEVER enter a PIN to receive money"*)
  2. QR Code Scams (*"Scanning a QR code always PAYS, never receives"*)
  3. Screen-Sharing App Fraud (*AnyDesk, TeamViewer QuickSupport, RustDesk*)
  4. Fake Google Search Customer Care Numbers
  5. Fake Electricity Bill Disconnection Threats
- Highlights **"Golden Safety Rules"** and immediate red flags.

### 🚨 E. Emergency Cyber Reporting (Helpline 1930)
- Rapid emergency guidance modal for:
  - Accidentally shared OTP or UPI PIN
  - Unauthorized money transferred (Golden Hour recovery)
  - Remote screen-sharing app installed
- Direct integration with **National Cyber Crime Helpline (1930)** and [cybercrime.gov.in](https://cybercrime.gov.in).

### 🇮🇳 F. 14 Indian Languages Supported
Full multilingual interface and threat dictionary covering:
1. English (`en`)
2. Hindi (`hi` - हिन्दी)
3. Telugu (`te` - తెలుగు)
4. Tamil (`ta` - தமிழ்)
5. Kannada (`kn` - ಕನ್ನಡ)
6. Bengali (`bn` - বাংলা)
7. Marathi (`mr` - मराठी)
8. Gujarati (`gu` - ગુજરાતી)
9. Malayalam (`ml` - മലയാളം)
10. Punjabi (`pa` - ਪੰਜਾਬੀ)
11. Odia (`or` - ଓଡ଼ିଆ)
12. Assamese (`as` - অসমীয়া)
13. Urdu (`ur` - اردو)
14. Sanskrit (`sa` - संस्कृतम्)

*(TTS voice availability is detected at runtime from installed browser voices and the configured provider; languages are not marked as TTS-capable in advance.)*

### 📊 G. Private Local Dashboard & Scan History
- Stored exclusively in the user's browser `localStorage`—no central tracking.
- **Zero Credentials Policy:** Never stores passwords, banking PINs, or raw OTP numbers (automatically redacts 4-6 digit numeric patterns).
- Allows users to review past verdicts or clear history in one click.

---

## ⚡ 3. Quick Start with Docker (Mandatory Hackathon Command)

Start the entire application using **one single command**:

```bash
docker compose up --build
```

- **Frontend Application:** Open `http://localhost:3000` in your web browser.
- **Backend API & Swagger Docs:** Available at `http://localhost:8000/docs`.
- The application will immediately display the full BoloSafe main screen on port `3000`.

### Optional multilingual TTS

Browser TTS works only when the user's browser/OS reports a voice for the selected language. To enable the optional Azure Speech provider when no matching browser voice exists, create a Speech resource and set both values in the project `.env` before starting Docker:

```env
AZURE_SPEECH_KEY=your_speech_resource_key
AZURE_SPEECH_REGION=your_resource_region
```

The key is passed only to the backend container; it is never bundled into the frontend. The backend discovers voices available in that Azure region and only offers a locale after it appears in the provider's voice list. Text sent to the TTS endpoint is sent to Azure only when these settings are present and a matching voice is found. Azure usage may incur charges and is subject to Microsoft's data handling and service terms. A language with no browser or configured Azure voice remains text-only; BoloSafe does not silently fall back to English. Sanskrit may remain unavailable unless the local browser/provider explicitly offers a matching voice.

---

## 💻 4. Local Development Setup (Without Docker)

### Prerequisites:
- Python 3.10+ (Tested on Python 3.12)
- Node.js 18+ and npm

### Step 1: Start Backend
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Backend runs at `http://127.0.0.1:8000` with interactive API docs at `http://127.0.0.1:8000/docs`.

### Step 2: Start Frontend
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

---

## 🛡️ 5. Zero API Key Independence Guarantee

- **No paid API keys required:** BoloSafe is fully operational out-of-the-box.
- The local Python cybersecurity detection engine deterministically parses messages, URLs, and payment patterns without external network calls.
- **TTS is optional:** Browser voices are used when installed. Azure Speech is optional and requires `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION`; TTS text is sent to Azure only when configured and selected by availability.
- **Optional AI Enhancement:** If you wish to enable Google Gemini or OpenAI for generative natural speech, copy `.env.example` to `.env` and add your key:
  ```env
  GEMINI_API_KEY=your_key_here
  AI_PROVIDER=gemini
  ```
- If absent, BoloSafe displays:  
  `Local rule-based cybersecurity engine (AI API key not configured)`  
  and **never crashes or freezes**.

---

## 🧪 6. Hackathon Demonstration Scenarios

| Scenario | Input Content | Expected Verdict & Flags |
|---|---|---|
| **Scenario 1: Fake KYC Panic** | *"Your bank account will be blocked today within 24 hours. Complete your KYC immediately using this link http://bit.ly/sbi-kyc-verify"* | **HIGH RISK (100/100)**: Impersonation of SBI, Urgency threat, Fake KYC bait, Shortened obfuscated link. |
| **Scenario 2: OTP Fraud** | *"Your bank representative needs your OTP to verify your account."* | **HIGH RISK**: Credential/OTP theft warning; instructs user to never share OTPs. |
| **Scenario 3: Fraudulent UPI Request** | *"Approve this UPI request to receive your refund of Rs 5000."* | **HIGH RISK**: UPI collect scam flagged; displays Golden Rule: *"PIN is NEVER entered to receive money"*. |
| **Scenario 4: Deceptive Phishing URL** | `http://sbi-kyc-verification.xyz/login.php?update=pan` | **HIGH RISK (85/100)**: Lookalike SBI domain, High-risk `.xyz` TLD, credential harvesting path. |
| **Scenario 5: Multilingual Voice/Text** | *"మీ బ్యాంక్ ఖాతా ఈరోజే బ్లాక్ చేయబడుతుంది వెంటనే కేవైసీ చేయండి"* (Telugu) | **HIGH RISK (50/100)**: Automatically identifies Telugu script, detects KYC and urgency patterns, renders Telugu explanation. |
| **Scenario 6: API Key Missing** | User asks general safety question without `.env` key configured | Graceful local fallback advice provided with clear notification status banner. |

### Running Automated Test Suite:
```bash
python backend/tests_integration.py
```
*Result: All tests pass with 100% success rate.*

---

## 📁 7. Project Architecture

```
BoloSafe/
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                    # FastAPI entrypoint, CORS, routes
│   │   ├── config.py                  # Settings & environment detection
│   │   ├── api/
│   │   │   ├── analyze.py             # Message, URL & General query endpoints
│   │   │   ├── safety.py              # Emergency & UPI scam knowledge base
│   │   │   ├── languages.py           # 14 languages endpoint
│   │   │   └── tts.py                 # Optional Azure Speech voice discovery and synthesis
│   │   ├── detection/
│   │   │   ├── message_detector.py    # Explainable message cybersecurity engine
│   │   │   ├── url_detector.py        # Structural URL & typosquatting detector
│   │   │   ├── upi_detector.py        # UPI scam catalog & patterns
│   │   │   └── multilingual_helper.py # Multilingual lexicons & translations
│   │   ├── services/
│   │   │   └── ai_service.py          # Modular AI layer with local fallback
│   │   └── models/
│   │       └── schemas.py             # Pydantic data models
│   ├── requirements.txt
│   ├── tests_integration.py           # Automated test suite
│   ├── tests_tts.py                   # TTS provider and no-fallback tests
│   └── Dockerfile
├── frontend/
│   ├── public/
│   │   └── shield.svg                 # BoloSafe shield icon
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx             # Top bar, language trigger, 1930 button
│   │   │   ├── Footer.jsx             # Cyber advisory & official links
│   │   │   ├── VoiceAssistant.jsx     # Mic recording, audio playback & chat
│   │   │   ├── MessageScanner.jsx     # SMS/WhatsApp scanner with demo presets
│   │   │   ├── UrlScanner.jsx         # URL structural inspector
│   │   │   ├── UpiScamGuide.jsx       # Interactive UPI scam explorer
│   │   │   ├── EmergencyGuidance.jsx  # 1930 Golden Hour emergency modal
│   │   │   ├── Dashboard.jsx          # Local scan metrics & history table
│   │   │   ├── LanguageSelector.jsx   # 14-language modal with runtime TTS availability
│   │   │   └── RiskBadge.jsx          # Color-coded animated risk chip
│   │   ├── hooks/
│   │   │   └── useSpeech.js           # Local Whisper recording/transcription and multilingual TTS
│   │   ├── services/
│   │   │   ├── api.js                 # Frontend API client
│   │   │   └── tts.js                 # Shared speech playback and cancellation
│   │   ├── utils/
│   │   │   ├── translations.js        # Multilingual UI strings & BCP-47 codes
│   │   │   ├── tts.js                 # Locale matching and response chunking
│   │   │   └── storage.js             # Sanitized local storage manager
│   │   ├── App.jsx                    # Root view controller
│   │   ├── main.jsx                   # React mounting
│   │   └── index.css                  # Tailwind styles & animations
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── nginx.conf                     # Production reverse-proxy config
│   └── Dockerfile
├── docker-compose.yml                 # Single-command orchestration
├── .env.example                       # Example environment file
├── .gitignore
├── DEMO_SCRIPT.md                     # 3-Minute Video Narration Script
├── BoloSafe_Pitch_Deck.pdf            # Professional 4-section pitch deck PDF
├── scripts/
│   └── generate_pitch_deck.py         # Pitch deck PDF generator
└── README.md
```

---

## 📄 8. Pitch Deck & Demo Script Deliverables

1. **Pitch Deck PDF:** Generated at [`BoloSafe_Pitch_Deck.pdf`](./BoloSafe_Pitch_Deck.pdf)  
   - **Section 1:** Problem & Solution (Financial fraud surge, linguistic exclusion, cognitive overload).  
   - **Section 2:** Target Users & Credible Statistics (TRAI 881M internet users, NPCI 14B monthly UPI transactions, TAM/SAM/SOM).  
   - **Section 3:** Dependencies & Sustainability (Zero-cost baseline, local rule engine, offline resilience).  
   - **Section 4:** Launch Plan (Campus Digital Rakshaks, Senior Citizen Forums, PMGDISHA / CSC integration).  
2. **Demo Video Script:** Formatted in [`DEMO_SCRIPT.md`](./DEMO_SCRIPT.md) for a crisp 3-minute screen recording with timecoded visuals and voiceover cues.

---

## 🐙 9. Instructions for Publishing to GitHub

To push this project to your public GitHub repository:

```bash
# 1. Initialize git in workspace (if not already initialized)
git init

# 2. Add all files
git add .

# 3. Create initial commit
git commit -m "Initial commit: BoloSafe - Multilingual Voice Cybersecurity Assistant"

# 4. Set main branch
git branch -M main

# 5. Link your public GitHub repository
git remote add origin https://github.com/<YOUR_USERNAME>/BoloSafe.git

# 6. Push to GitHub
git push -u origin main
```

---

## 🔒 10. Privacy & Cybersecurity Limitations Notice

- BoloSafe is an educational and advisory tool. It does not replace official banking dispute channels or law enforcement bodies.
- In case of active financial cyber fraud, citizens should dial **1930** immediately and register their complaint at [cybercrime.gov.in](https://cybercrime.gov.in).
- BoloSafe never requests passwords, PINs, or card CVVs, and never executes or downloads files from untrusted links.
