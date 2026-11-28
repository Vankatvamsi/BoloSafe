# 🎙️ BoloSafe — 3-Minute Video Demo Script
**Tagline:** *Your Language, Your Voice, Your Digital Safety.*  
**Duration:** 3 Minutes (180 Seconds)  
**Format:** Live Screen Recording with Voiceover  

---

### [0:00 – 0:25] SCENE 1: Introduction & The Core Problem
**Visual:**  
Camera on speaker / Screen opens on BoloSafe homepage at `http://localhost:3000`. Deep navy theme, glowing shield logo, clean responsive layout.  

**Voiceover:**  
> "Digital payments in India have exploded, with over 14 billion UPI transactions happening every single month. But alongside this growth, cyber fraud has skyrocketed. Millions of elderly citizens, students, and first-time smartphone users fall victim to fake KYC messages, OTP theft, and malicious links—often because cybersecurity warnings are filled with complicated English jargon.  
>  
> Introducing **BoloSafe**—an AI-powered, multilingual, voice-first cybersecurity assistant that makes digital safety as simple as having a conversation in your own language."

---

### [0:25 – 0:55] SCENE 2: The Voice Assistant & Multilingual Interaction
**Visual:**  
User clicks the prominent microphone button on the BoloSafe Assistant screen. Microphone turns red with live sound wave animation. User switches language to Hindi/Telugu.  

**Action:**  
User speaks into microphone:  
*"Mujhe ek KYC update ka message aaya hai, kya ye fake hai?"* (Or: *"Someone is asking for my OTP to verify my account. What should I do?"*)  

**Visual:**  
Real-time transcript appears instantly in the input box. BoloSafe processes the query and generates an instant, friendly response. User clicks the speaker icon to hear the spoken response.  

**Voiceover:**  
> "BoloSafe is designed for anyone to speak naturally. Here, I'm asking BoloSafe in Hindi about a suspicious KYC message.  
> BoloSafe immediately analyzes the query, flags the risk, and speaks the answer right back in plain, empathetic language. It supports 14 Indian languages, with automatic speech recognition and graceful text fallback."

---

### [0:55 – 1:30] SCENE 3: Suspicious Message Scanner (Scenario 1 & 3)
**Visual:**  
User navigates to the **Message Scanner** tab. Clicks preset demo scenario: *Scenario 1: Fake KYC Panic* (`Your SBI Bank account will be blocked today within 24 hours. Complete your KYC immediately at http://bit.ly/sbi-kyc-verify`).  

**Action:**  
Clicks **Analyze Message**.  
Result card animates in with a red **HIGH RISK (90/100)** badge.  

**Visual:**  
Highlights 4 explainable warning signs:
1. Impersonation of State Bank of India
2. Artificial urgency ("blocked today within 24 hours")
3. Fake KYC verification bait
4. Obfuscated shortened link (`bit.ly`)  

User clicks *Scenario 3: Fraudulent UPI Refund* ("Approve this UPI request to receive your refund of Rs 5000").  
BoloSafe flags it as **HIGH RISK** and displays the Golden Rule: *"You NEVER need to enter a UPI PIN to receive money!"*  

**Voiceover:**  
> "Now let's test a real scam SMS. Notice how BoloSafe's explainable rule engine doesn't just give an arbitrary score—it pinpoints exact threat vectors: the bank impersonation, the false urgency, and the hidden shortener link.  
> It even detects UPI collect request scams, reminding users that entering a UPI PIN always transfers money OUT of their account."

---

### [1:30 – 2:05] SCENE 4: Suspicious URL Scanner (Scenario 4)
**Visual:**  
User switches to the **URL Scanner** tab. Enters `http://sbi-kyc-verification.xyz/login.php?update=pan`.  
Clicks **Analyze**.  

**Visual:**  
Result displays **HIGH RISK (85/100)**:
- High-Risk Domain Extension (`.xyz`)
- Deceptive Brand Lookalike (Typo-squatted SBI)
- Phishing Path Keywords (`login`, `update`, `pan`)
- Prominent educational callout: *"HTTPS padlock only encrypts data; it does NOT mean a website is safe."*  

**Voiceover:**  
> "Phishing links are another massive threat. We enter a deceptive URL mimicking SBI with a `.xyz` domain. BoloSafe safely inspects the structure inside the sandbox without visiting the link. It warns users that even if a site has HTTPS, it can still be fraudulent—teaching them that genuine government sites end only in `.gov.in`."

---

### [2:05 – 2:35] SCENE 5: UPI Scam Catalog & Emergency 1930 Helpline
**Visual:**  
User clicks **UPI Scam Guide**, quickly showing interactive cards for QR Code Scams, Screen-Sharing fraud (AnyDesk), and Fake Electricity Bill SMS.  
User clicks the red **Helpline 1930** button in the navbar. The **Emergency Digital Safety** modal pops up.  

**Voiceover:**  
> "BoloSafe also features an interactive UPI Scam Library explaining common scams like QR code traps and AnyDesk screen-sharing tricks.  
> And if a user has already lost money or shared an OTP, one click opens the Emergency Portal with direct guidance to call **1930** during the golden hour to freeze fraudulent transactions on the National Cybercrime Portal."

---

### [2:35 – 3:00] SCENE 6: Architecture, Zero-API-Key Fallback & Conclusion
**Visual:**  
User shows the **Dashboard** with local scan logs and the privacy notice (*"Zero credentials stored"*). User shows terminal where `docker compose up --build` runs seamlessly on port 3000 without requiring any paid API keys.  

**Voiceover:**  
> "Behind the scenes, BoloSafe is built with React, Tailwind CSS, FastAPI, and a modular Python cybersecurity engine. It runs 100% autonomously without requiring any external paid API keys, and deploys with a single Docker command.  
> BoloSafe: Your Language, Your Voice, Your Digital Safety. Thank you!"
