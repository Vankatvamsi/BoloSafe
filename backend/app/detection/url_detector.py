"""
URL Detection Engine for BoloSafe.
Analyzes suspicious URLs, domain structures, IP hosts, deceptive subdomains,
typosquatting/lookalike patterns, URL shorteners, and dangerous top-level domains.
Note: Does NOT claim HTTPS means safe. Does NOT claim a URL is safe just because no warning signs are found.
Never opens the URL.
"""

import re
from urllib.parse import urlparse
from typing import List, Tuple
from app.models.schemas import RiskLevel, WarningSign, AnalysisResponse
from app.detection.multilingual_helper import (
    get_localized_summary,
    localize_warning_sign,
    get_localized_url_recommendations,
    get_localized_url_tips,
)

KNOWN_BRAND_TARGETS = [
    ("sbi", "State Bank of India (onlinesbi.sbi / sbi.co.in)"),
    ("hdfc", "HDFC Bank (hdfcbank.com)"),
    ("icici", "ICICI Bank (icicibank.com)"),
    ("axis", "Axis Bank (axisbank.com)"),
    ("paytm", "Paytm (paytm.com)"),
    ("phonepe", "PhonePe (phonepe.com)"),
    ("google", "Google (google.com)"),
    ("amazon", "Amazon (amazon.in)"),
    ("flipkart", "Flipkart (flipkart.com)"),
    ("uidai", "UIDAI Aadhaar (uidai.gov.in)"),
    ("incometax", "Income Tax Dept (incometax.gov.in)"),
    ("epfo", "EPFO (epfindia.gov.in)")
]

OFFICIAL_DOMAINS = {
    "sbi": ["onlinesbi.sbi", "sbi.co.in"],
    "hdfc": ["hdfcbank.com"],
    "icici": ["icicibank.com"],
    "axis": ["axisbank.com"],
    "paytm": ["paytm.com"],
    "phonepe": ["phonepe.com"],
    "google": ["google.com", "google.co.in"],
    "amazon": ["amazon.in", "amazon.com"],
    "flipkart": ["flipkart.com"],
    "uidai": ["uidai.gov.in"],
    "incometax": ["incometax.gov.in"],
    "epfo": ["epfindia.gov.in"]
}

HIGH_RISK_TLDS = [
    ".xyz", ".top", ".buzz", ".tk", ".ml", ".ga", ".cf", ".gq",
    ".work", ".click", ".link", ".club", ".online", ".site", ".cc", ".su"
]

SHORTENERS = [
    "bit.ly", "tinyurl.com", "t.co", "is.gd", "rb.gy", "cutt.ly",
    "shorturl.at", "ow.ly", "bl.ink", "tiny.cc"
]

SUSPICIOUS_PATH_KEYWORDS = [
    "kyc", "pan", "aadhaar", "login", "verify", "secure", "update",
    "banking", "refund", "cashback", "reward", "lottery", "gift",
    "apk", "download", "wallet", "collect", "payment"
]

class UrlDetector:
    def __init__(self):
        pass

    def analyze(self, raw_url: str, user_language: str = "en") -> AnalysisResponse:
        url = raw_url.strip()
        warning_signs: List[WarningSign] = []
        score = 0

        # Normalization check
        if not re.match(r'^[a-zA-Z]+://', url):
            url_to_parse = "http://" + url
        else:
            url_to_parse = url

        try:
            parsed = urlparse(url_to_parse)
            domain = (parsed.hostname or "").lower()
            path = (parsed.path or "").lower()
            query = (parsed.query or "").lower()
            scheme = (parsed.scheme or "").lower()
        except Exception:
            return self._invalid_url_response(raw_url, user_language)

        if not domain:
            return self._invalid_url_response(raw_url, user_language)

        # 1. IP Address as host
        ip_pattern = r'^(\d{1,3}\.){3}\d{1,3}$'
        if re.match(ip_pattern, domain):
            score += 45
            warning_signs.append(WarningSign(
                category="Host Structure",
                severity="High",
                indicator="Raw IP Address Used Instead of Domain Name",
                explanation="Legitimate institutions use registered domain names (e.g. sbi.co.in), not raw IP addresses. Raw IP addresses are widely used in phishing campaigns.",
                evidence=domain
            ))

        # 2. URL Shortener Service
        if any(shortener in domain for shortener in SHORTENERS):
            score += 25
            warning_signs.append(WarningSign(
                category="Obfuscation",
                severity="Medium",
                indicator="URL Shortener Detected",
                explanation="This link is concealed behind a URL shortener service, hiding the true destination website.",
                evidence=domain
            ))

        # 3. High-Risk Top Level Domain (TLD)
        for tld in HIGH_RISK_TLDS:
            if domain.endswith(tld):
                score += 30
                warning_signs.append(WarningSign(
                    category="Domain Extension",
                    severity="High",
                    indicator=f"High-Risk Domain Extension ({tld})",
                    explanation=f"The domain ends in '{tld}', an extension frequently favored by fraudsters for cheap, disposable phishing websites.",
                    evidence=tld
                ))
                break

        # 4. Brand Impersonation / Typosquatting / Lookalike Check
        for brand, official_name in KNOWN_BRAND_TARGETS:
            if brand in domain or brand in path:
                # Check if it is actually the official domain
                is_official = False
                valid_list = OFFICIAL_DOMAINS.get(brand, [])
                for valid in valid_list:
                    if domain == valid or domain.endswith("." + valid):
                        is_official = True
                        break

                if not is_official:
                    score += 40
                    warning_signs.append(WarningSign(
                        category="Impersonation / Lookalike",
                        severity="Critical",
                        indicator=f"Deceptive Brand Lookalike ({brand.upper()})",
                        explanation=f"The domain or path mentions '{brand.upper()}' ({official_name}), but it is NOT the official registered domain. This is a classic phishing indicator.",
                        evidence=f"Domain: {domain}"
                    ))
                    break

        # 5. Excessive Subdomains / Deceptive Structure
        subdomain_parts = domain.split(".")
        if len(subdomain_parts) >= 4 and not domain.endswith(".co.in") and not domain.endswith(".gov.in"):
            score += 20
            warning_signs.append(WarningSign(
                category="Domain Structure",
                severity="Medium",
                indicator="Unusually Complex Subdomain Hierarchy",
                explanation="Scammers nest official-sounding brand names into complex subdomains (e.g. sbi.kyc.verification.example-scam.com) to confuse users.",
                evidence=domain
            ))

        # 6. Sensitive Banking / KYC keywords in path
        matched_keywords = [kw for kw in SUSPICIOUS_PATH_KEYWORDS if kw in path or kw in query]
        if matched_keywords and score > 0:
            score += 15
            warning_signs.append(WarningSign(
                category="Sensitive Path Elements",
                severity="Medium",
                indicator=f"Phishing Bait Keywords in URL Path ({', '.join(matched_keywords[:3])})",
                explanation="The URL path targets sensitive credentials, KYC updates, or payment collection.",
                evidence=", ".join(matched_keywords[:3])
            ))

        # 7. Unusual characters (punycode, @ symbol, excessive hyphens)
        if "@" in url_to_parse:
            score += 35
            warning_signs.append(WarningSign(
                category="URL Obfuscation",
                severity="High",
                indicator="Contains '@' Character",
                explanation="The '@' character in URLs ignores preceding text and redirects to the domain that follows, often used to fool users into reading fake authority names.",
                evidence="@"
            ))

        if domain.count("-") >= 3:
            score += 20
            warning_signs.append(WarningSign(
                category="Domain Structure",
                severity="Medium",
                indicator="Excessive Hyphenation in Domain",
                explanation="Scammers frequently string words together with hyphens (e.g., sbi-kyc-online-update.com) to create deceptive names.",
                evidence=domain
            ))

        if "xn--" in domain:
            score += 30
            warning_signs.append(WarningSign(
                category="IDN Homograph Attack",
                severity="High",
                indicator="Internationalized Domain Name (Punycode)",
                explanation="Uses foreign alphabet characters that look identical to Latin letters to mimic familiar websites.",
                evidence=domain
            ))

        # 8. HTTPS Availability Notice (Explicit educational rule)
        is_https = scheme == "https"
        # We do not award safety points for HTTPS because phishing sites use free SSL certificates!

        final_score = min(score, 100)

        if final_score >= 45 or any(ws.severity == "Critical" for ws in warning_signs):
            risk_level = RiskLevel.HIGH
        elif final_score >= 15 or len(warning_signs) >= 1:
            risk_level = RiskLevel.SUSPICIOUS
        else:
            risk_level = RiskLevel.LOW
            final_score = max(5, final_score)

        lang = (user_language or "en").split("-")[0].lower()
        recommended_actions = (
            get_localized_url_recommendations(risk_level.value, lang)
            or self._build_recommendations(risk_level, domain)
        )
        safety_tips = get_localized_url_tips(lang)

        summary = get_localized_summary(risk_level.value, lang)
        if risk_level == RiskLevel.LOW:
            if lang == "hi":
                summary += " नोट: कोई स्पष्ट संदिग्ध संकेत नहीं मिला, लेकिन यह वेबसाइट के 100% सुरक्षित होने की गारंटी नहीं है।"
            elif lang == "te":
                summary += " గమనిక: స్పష్టమైన అనుమానాస్పద సంకేతాలు కనిపించలేదు, కానీ ఇది సైట్ 100% సురక్షితమని హామీ కాదు."
            else:
                summary += " Note: No obvious suspicious indicators were identified. This does not guarantee that the site is completely safe."

        localized_warnings = [localize_warning_sign(ws, lang) for ws in warning_signs]

        return AnalysisResponse(
            risk_level=risk_level,
            risk_score=final_score,
            summary=summary,
            warning_signs=localized_warnings,
            recommended_actions=recommended_actions,
            safety_tips=safety_tips,
            detected_language=lang,
            ai_enhanced=False,
            ai_status_message="Evaluated using BoloSafe Structural URL Engine",
            raw_input=raw_url
        )

    def _invalid_url_response(self, raw_url: str, user_language: str) -> AnalysisResponse:
        lang = (user_language or "en").split("-")[0].lower()
        summary = (
            "अमान्य या गलत URL संरचना। अत्यधिक सावधानी बरतें क्योंकि ऐसे लिंक ब्राउज़र की खामियों का फायदा उठा सकते हैं।"
            if lang == "hi"
            else (
                "చెల్లని లేదా తప్పు URL నిర్మాణం. ఇలాంటి లింక్‌లు ప్రమాదకరం కావచ్చని జాగ్రత్త వహించండి."
                if lang == "te"
                else "Invalid or malformed URL structure. Exercise extreme caution as malformed links may exploit browser parsing quirks."
            )
        )
        recs = (
            ["इस अमान्य पते पर क्लिक करने या जाने का प्रयास न करें।", "मूल संदेश या स्रोत की दोबारा जांच करें।"]
            if lang == "hi"
            else (
                ["ఈ తప్పుగా ఉన్న చిరునామాపై క్లిక్ చేయవద్దు.", "అసలు సందేశాన్ని మళ్లీ తనిఖీ చేయండి."]
                if lang == "te"
                else ["Do not attempt to click or visit this malformed address.", "Copy and re-check the original text source."]
            )
        )
        tips = (
            ["अमान्य URL का उपयोग अक्सर धोखाधड़ी वाले हमलों में किया जाता है।"]
            if lang == "hi"
            else (
                ["చెల్లని URLలు తరచుగా మభ్యపెట్టే దాడులలో ఉపయోగించబడతాయి."]
                if lang == "te"
                else ["Malformed URLs are often used in obfuscated attacks."]
            )
        )
        ws = localize_warning_sign(
            WarningSign(
                category="Malformed Link",
                severity="High",
                indicator="Invalid URL Format",
                explanation="Could not parse a valid domain from the provided input.",
                evidence=raw_url
            ),
            lang,
        )
        return AnalysisResponse(
            risk_level=RiskLevel.SUSPICIOUS,
            risk_score=50,
            summary=summary,
            warning_signs=[ws],
            recommended_actions=recs,
            safety_tips=tips,
            detected_language=lang,
            ai_enhanced=False,
            ai_status_message="BoloSafe Structural URL Engine",
            raw_input=raw_url
        )

    def _build_recommendations(self, risk: RiskLevel, domain: str) -> List[str]:
        if risk == RiskLevel.HIGH:
            return [
                "DO NOT OPEN or browse to this website.",
                "DO NOT submit your login credentials, PAN card, Aadhaar number, or card details.",
                "If you entered your password on this site, change your credentials immediately from the official portal.",
                "Notify your bank immediately if you authorized any transaction on this site."
            ]
        elif risk == RiskLevel.SUSPICIOUS:
            return [
                "Do not open this website without verifying the exact domain spelling.",
                "Search for the company's official website via Google search instead of clicking the link.",
                "Check whether the domain matches the official address printed on your credit/debit card or passbook."
            ]
        else:
            return [
                "No obvious threat patterns detected, but this does NOT guarantee the site is 100% safe.",
                "Confirm the URL matches what you expect before entering any sensitive details.",
                "Check for secure multi-factor authentication (2FA) when logging in."
            ]

url_detector = UrlDetector()
