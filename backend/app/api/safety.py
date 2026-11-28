"""
Safety guidance, emergency steps, and scam catalog endpoints.
"""

from fastapi import APIRouter
from typing import List, Dict, Any
from app.models.schemas import SafetyTipItem
from app.detection.upi_detector import get_all_scams

router = APIRouter(prefix="/safety", tags=["Safety Guidance & Emergency"])

EMERGENCY_ACTIONS = {
    "helpline_number": "1930",
    "helpline_name": "National Cyber Crime Reporting Helpline",
    "portal_url": "https://cybercrime.gov.in/",
    "sanchar_saathi_url": "https://sancharsaathi.gov.in/",
    "steps_if_otp_shared": [
        "Call your bank customer care immediately to freeze your debit/credit card and net banking.",
        "Dial 1930 (National Cyber Crime Helpline) within the golden hour to freeze fraudulent transfers.",
        "Change all internet banking passwords and UPI PINs from another secure device.",
        "Lodge an official complaint on https://cybercrime.gov.in/."
    ],
    "steps_if_money_transferred": [
        "Act immediately within the 'Golden Hour' (first 2-3 hours) for highest fund recovery chances.",
        "Call 1930 to trigger the citizen financial cyber fraud reporting and management system.",
        "Note transaction details: UTR/Transaction ID, sender account, receiver UPI ID/account, timestamp.",
        "Visit your home bank branch and request an immediate chargeback/lien on the beneficiary account."
    ],
    "steps_if_app_installed": [
        "Turn on Airplane Mode immediately to disconnect remote attacker's access.",
        "Uninstall the suspicious application (AnyDesk, TeamViewer, RustDesk, APK).",
        "Restart your device and check for unauthorized device administrator permissions in Settings.",
        "Reset your mobile banking credentials using a separate clean device."
    ]
}

SAFETY_TIPS: List[Dict[str, Any]] = [
    {
        "id": "tip-1",
        "title": "UPI Golden Rule: Receiving Money",
        "category": "Digital Payments",
        "description": "Never enter your UPI PIN to receive money. UPI PIN is solely required when money is being deducted from your account.",
        "dos": ["Check account balance directly in the app", "Ask sender to send funds directly to your phone number"],
        "donts": ["Never enter UPI PIN to receive refund", "Never accept unknown collect requests"],
        "icon": "CreditCard"
    },
    {
        "id": "tip-2",
        "title": "Protect Your OTP and Passwords",
        "category": "Authentication",
        "description": "One-Time Passwords (OTPs) are the final shield protecting your money. Treat them with absolute confidentiality.",
        "dos": ["Read the SMS carefully to see what transaction the OTP is authorizing", "Report unsolicited OTP messages"],
        "donts": ["Never disclose OTP to anyone over call, SMS, or WhatsApp", "Never share screen while receiving OTP"],
        "icon": "KeyRound"
    },
    {
        "id": "tip-3",
        "title": "KYC Updates and Bank Notices",
        "category": "Banking",
        "description": "Banks do not deactivate accounts via sudden SMS warnings or request Aadhaar/PAN through SMS links.",
        "dos": ["Visit the official bank branch or official app", "Verify with the phone number printed on your debit card"],
        "donts": ["Never click links ending in .apk, .xyz, or .top", "Never call the phone number mentioned in urgent SMS"],
        "icon": "ShieldCheck"
    },
    {
        "id": "tip-4",
        "title": "Recognizing Phishing Links",
        "category": "Web Safety",
        "description": "HTTPS padlock does NOT guarantee that a website is genuine. Scammers get free SSL certificates for fake websites.",
        "dos": ["Type official bank addresses directly in the browser bar", "Check for domain ending .gov.in for Indian government portals"],
        "donts": ["Never open shortened links like bit.ly or tinyurl from unknown numbers", "Never enter passwords on lookalike domains like sbi-kyc-update.com"],
        "icon": "Globe"
    }
]

@router.get("/tips")
async def get_safety_tips():
    return {"tips": SAFETY_TIPS}

@router.get("/emergency")
async def get_emergency_guidance():
    return EMERGENCY_ACTIONS

@router.get("/upi-scams")
async def get_upi_scams():
    return {"scams": get_all_scams()}
