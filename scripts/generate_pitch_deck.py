"""
Pitch Deck PDF Generator for BoloSafe
Generates a professional, text-rich, styled cybersecurity pitch deck PDF
covering all 4 mandatory sections with credible data, clear typography, and clean formatting.
"""

import os
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, PageBreak, KeepTogether, HRFlowable
)
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.pdfgen import canvas

class NumberedCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        super(NumberedCanvas, self).__init__(*args, **kwargs)
        self._saved_page_states = []

    def showPage(self):
        self._saved_page_states.append(dict(self.__dict__))
        self._startPage()

    def save(self):
        num_pages = len(self._saved_page_states)
        for state in self._saved_page_states:
            self.__dict__.update(state)
            self.draw_page_number(num_pages)
            canvas.Canvas.showPage(self)
        canvas.Canvas.save(self)

    def draw_page_number(self, page_count):
        self.saveState()
        self.setFont("Helvetica", 9)
        self.setFillColor(colors.HexColor("#64748b"))
        # Header (pages > 1)
        if self._pageNumber > 1:
            self.drawString(54, 755, "BoloSafe Pitch Deck — Your Language, Your Voice, Your Digital Safety")
            self.setStrokeColor(colors.HexColor("#cbd5e1"))
            self.setLineWidth(0.5)
            self.line(54, 747, 540, 747)

        # Footer
        page_text = f"Page {self._pageNumber} of {page_count}"
        self.drawRightString(540, 36, page_text)
        self.drawString(54, 36, "CONFIDENTIAL — BoloSafe Cybersecurity Initiative (Hackathon Round 2)")
        self.setStrokeColor(colors.HexColor("#cbd5e1"))
        self.setLineWidth(0.5)
        self.line(54, 48, 540, 48)
        self.restoreState()

def build_pdf(filename="BoloSafe_Pitch_Deck.pdf"):
    doc = SimpleDocTemplate(
        filename,
        pagesize=letter,
        leftMargin=54,
        rightMargin=54,
        topMargin=54,
        bottomMargin=54
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=24,
        leading=28,
        textColor=colors.HexColor("#0f172a"),
        spaceAfter=6
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#0284c7"),
        spaceAfter=15
    )

    h1_style = ParagraphStyle(
        'Heading1_Custom',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=15,
        leading=19,
        textColor=colors.HexColor("#0f172a"),
        spaceBefore=14,
        spaceAfter=6,
        keepWithNext=True
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading3'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#1e293b"),
        spaceBefore=10,
        spaceAfter=4,
        keepWithNext=True
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#334155"),
        spaceAfter=6
    )

    bullet_style = ParagraphStyle(
        'Bullet_Custom',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#334155"),
        leftIndent=15,
        firstLineIndent=-10,
        spaceAfter=4
    )

    callout_style = ParagraphStyle(
        'Callout',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=9.5,
        leading=13.5,
        textColor=colors.HexColor("#0369a1")
    )

    story = []

    # ==================== COVER / HEADER ====================
    story.append(Paragraph("BoloSafe: AI Voice Cybersecurity Assistant", title_style))
    story.append(Paragraph("Tagline: Your Language, Your Voice, Your Digital Safety.", subtitle_style))
    story.append(Paragraph("Category: Artificial Intelligence • Cybersecurity • Voice Technology • Public Safety", body_style))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=14))

    # ==================== SECTION 1: PROBLEM AND SOLUTION ====================
    story.append(Paragraph("SECTION 1 — THE DIGITAL FRAUD CRISIS IN INDIA & OUR SOLUTION", h1_style))
    
    story.append(Paragraph(
        "<b>The Problem:</b> India's digital payments transformation is unmatched globally, driven by the Unified Payments Interface (UPI) "
        "and widespread smartphone penetration. However, this financial inclusion boom has coincided with an unprecedented surge in digital crime. "
        "According to the <b>Ministry of Home Affairs (MHA)</b> and data from the <b>National Cyber Crime Reporting Portal (NCRP)</b>, "
        "over 1.1 million cybercrime complaints were lodged in 2023 alone, with more than <b>75% directly linked to financial fraud and UPI manipulation</b>. "
        "The estimated annual citizen financial losses to cyber fraud surpass ₹7,000 Crore annually.",
        body_style
    ))

    story.append(Paragraph("<b>The Accessibility & Language Barrier:</b>", h2_style))
    story.append(Paragraph(
        "• <b>Linguistic Exclusion:</b> Most cybersecurity warnings, banking security SMS alerts, and browser security dialogues are formulated in English or high-register technical terminology (e.g., 'Phishing domain', 'MIM attack', '2FA handshake'). Over 80% of India's population communicates primarily in regional languages.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Vulnerable Demographics:</b> Senior citizens, rural artisans, university students, gig-economy workers, and first-time smartphone owners lack formal digital security training and are easily manipulated by urgent panic tactics.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Cognitive Overload:</b> Traditional antivirus products present complex telemetry dashboards instead of answering the simple human question: <i>'Is this message safe or is someone trying to steal my money?'</i>",
        bullet_style
    ))

    story.append(Paragraph("<b>The BoloSafe Solution:</b>", h2_style))
    story.append(Paragraph(
        "BoloSafe is India's first <b>multilingual, voice-first digital safety companion</b> that demystifies cybersecurity through natural human conversation. "
        "Ordinary citizens simply speak into their phone or paste an alarming SMS, WhatsApp forward, or URL. BoloSafe's local explainable cybersecurity "
        "engine dissects threat indicators in milliseconds and delivers clear, spoken advice in the user's native tongue—with zero technical jargon.",
        body_style
    ))

    # Problem vs Solution Table
    table_data = [
        [Paragraph("<b>Existing Cybersecurity Landscape</b>", body_style), Paragraph("<b>The BoloSafe Approach</b>", body_style)],
        [
            Paragraph("• English-centric, technical jargon<br/>• Complex corporate security dashboards<br/>• Requires manual reading and tech literacy<br/>• Silent on UPI payment collection tricks", body_style),
            Paragraph("• 14 Indian languages with native voice support<br/>• Friendly AI safety companion experience<br/>• Speak naturally or listen to spoken safety advice<br/>• Specialized Indian UPI scam & KYC fraud engine", body_style)
        ]
    ]
    t = Table(table_data, colWidths=[240, 246])
    t.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    story.append(t)
    story.append(Spacer(1, 10))

    # ==================== SECTION 2: TARGET USERS AND MARKET POTENTIAL ====================
    story.append(Paragraph("SECTION 2 — TARGET USERS & VERIFIABLE MARKET POTENTIAL", h1_style))
    
    story.append(Paragraph(
        "BoloSafe addresses a massive, underserved demographic of everyday digital payment users across Tier-1, Tier-2, Tier-3, and rural India. "
        "To ensure rigor, our market calculations rely strictly on authoritative public sources including the <b>Telecom Regulatory Authority of India (TRAI)</b>, "
        "<b>National Payments Corporation of India (NPCI)</b>, and the <b>Internet and Mobile Association of India (IAMAI)</b>.",
        body_style
    ))

    story.append(Paragraph("<b>Credible Public Baseline Metrics:</b>", h2_style))
    story.append(Paragraph("• <b>Total Internet Subscribers in India:</b> 881.2 Million (TRAI Telecom Subscription Data, 2024).", bullet_style))
    story.append(Paragraph("• <b>Active Monthly UPI Transaction Users:</b> 350+ Million unique users generating over 14.9 Billion transactions per month (NPCI, 2024).", bullet_style))
    story.append(Paragraph("• <b>Vernacular Language Preference:</b> 84% of new internet entrants in India consume digital media primarily in non-English Indian languages (Kantar / Google 'Language of Internet' Study).", bullet_style))
    story.append(Paragraph("• <b>Senior Citizen Cohort:</b> Over 140 Million citizens aged 60+, of whom 40M+ actively operate smartphones for banking and pensions.", bullet_style))

    story.append(Spacer(1, 4))
    # Market Sizing TAM / SAM / SOM Table
    market_data = [
        [Paragraph("<b>Market Layer</b>", body_style), Paragraph("<b>Population Size</b>", body_style), Paragraph("<b>Target Profile & Rationale</b>", body_style)],
        [
            Paragraph("<b>TAM</b> (Total Addressable Market)", body_style),
            Paragraph("<b>500 Million</b>", body_style),
            Paragraph("All non-English and regional language smartphone internet users across India transacting online.", body_style)
        ],
        [
            Paragraph("<b>SAM</b> (Serviceable Available Market)", body_style),
            Paragraph("<b>140 Million</b>", body_style),
            Paragraph("Elderly citizens, first-time rural smartphone adopters, and tier-2/3 UPI users without digital security literacy.", body_style)
        ],
        [
            Paragraph("<b>SOM</b> (Serviceable Obtainable Market - Phase 1)", body_style),
            Paragraph("<b>2.5 Million</b>", body_style),
            Paragraph("Direct early reach through state university campuses, CSC e-Governance centres, and resident senior citizen forums.", body_style)
        ]
    ]
    m_table = Table(market_data, colWidths=[130, 90, 266])
    m_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('PADDING', (0,0), (-1,-1), 6),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(m_table)
    story.append(Spacer(1, 8))

    # Formal Source Citations Box
    citations_data = [
        [Paragraph("<b>Verified Data Citations & Methodology References:</b>", ParagraphStyle('CiteH', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=8.5, textColor=colors.HexColor("#0f172a")))],
        [Paragraph(
            "1. <b>TRAI:</b> Telecom Subscription Data as of Q2 2024 (Press Release No. 38/2024) — Total 881.2M broadband internet subscribers.<br/>"
            "2. <b>NPCI:</b> UPI Product Statistics (August 2024) — 14.96 Billion transactions valued at ₹20.61 Lakh Crore; 350M+ active users.<br/>"
            "3. <b>MHA & NCRP:</b> Parliamentary Standing Committee on Finance / Ministry of Home Affairs Cybercrime Bulletin (2023-2024) — 1,128,000+ financial cyber complaints registered under Citizen Financial Cyber Fraud Reporting System.<br/>"
            "4. <b>Kantar / Google:</b> 'Language of India's Digital Evolution' — 84% new internet adopters preferentially consume local language interfaces.<br/>"
            "5. <b>IAMAI:</b> 'Internet in India 2023 Report' — Rural India represents over 53% of overall active web user base.",
            ParagraphStyle('CiteBody', parent=styles['Normal'], fontName='Helvetica', fontSize=7.5, leading=10.5, textColor=colors.HexColor("#475569"))
        )]
    ]
    cit_table = Table(citations_data, colWidths=[486])
    cit_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('BOX', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('PADDING', (0,0), (-1,-1), 5),
    ]))
    story.append(cit_table)
    story.append(Spacer(1, 10))

    # ==================== SECTION 3: DEPENDENCIES AND SUSTAINABILITY ====================
    story.append(PageBreak())
    story.append(Paragraph("SECTION 3 — TECHNICAL DEPENDENCIES & SUSTAINABILITY ARCHITECTURE", h1_style))

    story.append(Paragraph(
        "A foundational design tenet of BoloSafe is <b>API Key Independence and Uncompromised Availability</b>. "
        "Critical public cybersecurity infrastructure cannot afford to fail because of cloud billing limits, latency spikes, or third-party outages.",
        body_style
    ))

    story.append(Paragraph("<b>Modular Architecture & Zero-Cost Baseline:</b>", h2_style))
    story.append(Paragraph(
        "• <b>Local Explainable Rule Engine:</b> 100% written in Python using modular regular expressions, heuristic NLP tokens, and structural URL parsing. Works fully offline without paid APIs.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Voice Pipeline:</b> Utilizes browser-native Web Speech API (W3C standard SpeechRecognition & SpeechSynthesis) for zero cloud cost and low latency on Android, Windows, and ChromeOS devices. Can plug into national speech stacks like Bhashini (Digital India) or Whisper.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Optional AI Integration:</b> Supports Google Gemini 2.5 Flash / OpenAI via an abstraction layer. If no API key is provided, BoloSafe gracefully falls back to the local cybersecurity engine with zero degradation in scanning functionality.",
        bullet_style
    ))

    # Sustainability & Cost Analysis Table
    cost_data = [
        [Paragraph("<b>Component</b>", body_style), Paragraph("<b>Primary Provider</b>", body_style), Paragraph("<b>Local Fallback / Alternative</b>", body_style), Paragraph("<b>Cost Impact</b>", body_style)],
        [
            Paragraph("Cybersecurity Scanner", body_style),
            Paragraph("BoloSafe Local Python Engine", body_style),
            Paragraph("Built-in deterministic rules", body_style),
            Paragraph("<b>₹0.00 (Zero)</b>", body_style)
        ],
        [
            Paragraph("Speech Recognition", body_style),
            Paragraph("Browser Web Speech API", body_style),
            Paragraph("Text typing & screen transcript", body_style),
            Paragraph("<b>₹0.00 (Zero)</b>", body_style)
        ],
        [
            Paragraph("Text-to-Speech", body_style),
            Paragraph("Browser SpeechSynthesis", body_style),
            Paragraph("Visual readable card responses", body_style),
            Paragraph("<b>₹0.00 (Zero)</b>", body_style)
        ],
        [
            Paragraph("Conversational AI", body_style),
            Paragraph("Google Gemini API (Optional)", body_style),
            Paragraph("Local Rule-Based QA Knowledge Engine", body_style),
            Paragraph("< ₹0.05 / query (Optional)", body_style)
        ]
    ]
    c_table = Table(cost_data, colWidths=[110, 120, 150, 106])
    c_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
        ('GRID', (0,0), (-1,-1), 0.5, colors.HexColor("#cbd5e1")),
        ('PADDING', (0,0), (-1,-1), 5),
        ('VALIGN', (0,0), (-1,-1), 'MIDDLE'),
    ]))
    story.append(c_table)
    story.append(Spacer(1, 10))

    # ==================== SECTION 4: LAUNCH PLAN & GO-TO-MARKET ====================
    story.append(Paragraph("SECTION 4 — STRATEGIC LAUNCH PLAN & SCALABILITY ROADMAP", h1_style))

    story.append(Paragraph(
        "Our rollout strategy centers on trust, grassroots community adoption, and institutional partnerships rather than expensive consumer advertising.",
        body_style
    ))

    story.append(Paragraph("<b>Four-Phase Phased Rollout:</b>", h2_style))
    story.append(Paragraph(
        "• <b>Phase 1: Campus & Student Ambassador Network (Months 1-3):</b> Launch pilots across 15 engineering and degree colleges. Students serve as 'Digital Rakshaks' (Cyber Ambassadors), introducing BoloSafe to their parents, grandparents, and local community circles.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Phase 2: Senior Citizen Forums & Resident Welfare Associations (Months 4-6):</b> Conduct interactive voice safety workshops at community centers and pension distribution points, demonstrating live tests with fake electricity bills and fake KYC SMS.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Phase 3: Digital India & Rural Integration (Months 7-9):</b> Integrate with Common Service Centres (CSCs) and Village Level Entrepreneurs (VLEs) under PMGDISHA (Pradhan Mantri Gramin Digital Saksharta Abhiyan) to provide voice-guided scam scanning in gram panchayats.",
        bullet_style
    ))
    story.append(Paragraph(
        "• <b>Phase 4: Banking & Fintech SDK Partnerships (Months 10-12):</b> Package BoloSafe's detection engine into a lightweight embeddable SDK for regional cooperative banks, microfinance apps, and payment providers to intercept scams before transactions occur.",
        bullet_style
    ))

    story.append(Spacer(1, 8))
    # Summary Box
    summary_box_data = [[
        Paragraph(
            "<b>The BoloSafe Commitment:</b> Making cybersecurity an egalitarian public utility accessible to every citizen "
            "across India in their mother tongue. <i>'Your Language, Your Voice, Your Digital Safety.'</i>",
            callout_style
        )
    ]]
    s_table = Table(summary_box_data, colWidths=[486])
    s_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f0f9ff")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#0284c7")),
        ('PADDING', (0,0), (-1,-1), 8),
    ]))
    story.append(s_table)

    doc.build(story, canvasmaker=NumberedCanvas)
    print(f"✓ PDF Pitch Deck generated successfully at: {filename}")

if __name__ == '__main__':
    build_pdf("BoloSafe_Pitch_Deck.pdf")
