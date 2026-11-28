"""
UPI and Digital Payment Scam Knowledge Base & Detection
Provides specialized patterns, prevention strategies, and interactive guidance for:
1. Fake UPI Collect Requests
2. QR Code Scams
3. Fake Payment Screenshots
4. Fake Customer Support Numbers
5. OTP Theft
6. Screen-Sharing App Scams (AnyDesk, TeamViewer)
7. Fake Refund / Cashback Messages
8. Electricity Bill Payment Threats
"""

from typing import List, Dict, Any

UPI_SCAM_TOPICS = [
    {
        "id": "upi-collect-request",
        "title": "Fake UPI Collect Request Scam",
        "severity": "CRITICAL",
        "tagline": "You NEVER enter a PIN to receive money",
        "description": "Scammers send a 'Collect' or 'Request Money' notification through Google Pay, PhonePe, or Paytm claiming it is your cashback, lottery prize, or product refund.",
        "how_it_works": "The scammer calls or messages saying: 'I am sending you Rs 5,000 refund, accept the notification and enter your PIN.' The moment you enter your UPI PIN, the money is DEBITED from your account instead of credited.",
        "golden_rule": "Entering your UPI PIN ALWAYS transfers money OUT of your bank account. You NEVER need to enter a PIN to receive money.",
        "red_flags": [
            "Caller says 'Enter your UPI PIN to accept payment'",
            "Collect request notification from unknown VPA/UPI ID",
            "Message claiming to be an OLX buyer who wants to pay advance via UPI"
        ],
        "action_steps": [
            "Decline the collect request immediately inside your UPI app.",
            "Report the UPI ID/VPA as fraud directly in PhonePe / Google Pay / Paytm.",
            "Never share your screen while discussing payment issues."
        ]
    },
    {
        "id": "qr-code-scam",
        "title": "QR Code Scanning Scam",
        "severity": "HIGH",
        "tagline": "Scanning a QR code means PAYING, not receiving",
        "description": "Scammers send a QR code image via WhatsApp or email, claiming scanning it will deposit money into your account.",
        "how_it_works": "Common on OLX, Facebook Marketplace, and second-hand sales. The buyer sends a QR code: 'Scan this code in GPay and Rs 10,000 will be credited.' Scanning it opens a payment debit page.",
        "golden_rule": "QR codes are strictly used to MAKE payments. A merchant or sender NEVER requires you to scan a QR code to send you funds.",
        "red_flags": [
            "Someone sends a QR code on WhatsApp asking you to scan it to receive money",
            "Buyer refuses to meet in person and insists on QR code advance payment"
        ],
        "action_steps": [
            "Do not scan any QR code sent on chat apps.",
            "Tell the sender to transfer via account number & IFSC or direct mobile number without QR.",
            "Block the fraudulent buyer on WhatsApp/Marketplace."
        ]
    },
    {
        "id": "fake-customer-care",
        "title": "Fake Google Search Customer Care Numbers",
        "severity": "HIGH",
        "tagline": "Google search results for customer care are often scammers",
        "description": "When users search for 'Swiggy refund customer care' or 'Bank helpline number' on Google, they find numbers placed by fraudsters on fake Google Maps listings or blogs.",
        "how_it_works": "The victim calls the fake number. The fraudster pretends to be a polite executive and instructs the victim to download a remote-support app or click a refund link.",
        "golden_rule": "Always find customer support contact details INSIDE the verified mobile app, never through random web search engines.",
        "red_flags": [
            "Customer care number is a normal 10-digit mobile number (starting with 9, 8, 7, 6) instead of an official toll-free (1800) number",
            "Executive asks you to install AnyDesk, TeamViewer, or RustDesk to 'resolve' the refund"
        ],
        "action_steps": [
            "Only raise support tickets directly inside the verified app (Zomato, Swiggy, Paytm, etc.).",
            "Never call phone numbers listed on public blogs or Google search ads."
        ]
    },
    {
        "id": "screen-sharing-scam",
        "title": "Screen Sharing / Remote App Fraud",
        "severity": "CRITICAL",
        "tagline": "Never install AnyDesk or TeamViewer at a caller's request",
        "description": "Fraudsters impersonating bank officers, telecom agents, or electricity officers ask you to install remote management software.",
        "how_it_works": "Once installed, the app transmits your 9-digit session code. The scammer enters it and can view your phone screen in real time, capturing OTPs, passwords, and banking apps.",
        "golden_rule": "NO bank or genuine service provider will ever ask you to install screen-sharing software on your personal phone.",
        "red_flags": [
            "Caller insists you install 'AnyDesk', 'TeamViewer QuickSupport', or 'RustDesk'",
            "Caller asks for the 9-digit code displayed on your screen"
        ],
        "action_steps": [
            "Uninstall the remote application immediately.",
            "Turn on Airplane mode or disconnect Wi-Fi and mobile data.",
            "Call 1930 and inform your bank to temporarily freeze internet banking."
        ]
    },
    {
        "id": "fake-electricity-bill",
        "title": "Fake Electricity Bill Disconnection Scam",
        "severity": "HIGH",
        "tagline": "Power boards do not threaten disconnection by tonight on SMS",
        "description": "SMS claims your electricity power will be disconnected at 9:30 PM tonight because your previous bill was not updated, providing a personal mobile number for the 'electricity officer'.",
        "how_it_works": "Victims panic because power disconnection disrupts households. When calling the number, the scammer asks for a token payment of Rs 10 via a malicious link or remote app, stealing account funds.",
        "golden_rule": "Electricity boards (DISCOMs) send official notices with consumer numbers and never use personal mobile numbers for disconnection threats.",
        "red_flags": [
            "Threatens power cut tonight at 9:30 PM or 10:00 PM",
            "Gives a personal mobile number to contact the 'officer'",
            "Sent from a random personal phone number rather than an official 6-character sender ID"
        ],
        "action_steps": [
            "Check your bill status on your electricity provider's official portal or app.",
            "Do not call the mobile number in the SMS.",
            "Report the scam SMS on the Sanchar Saathi (Chakshu) portal."
        ]
    }
]

def get_all_scams() -> List[Dict[str, Any]]:
    return UPI_SCAM_TOPICS
