import sys
import os
sys.path.insert(0, os.path.abspath('backend'))

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def test_health():
    res = client.get("/api/health")
    assert res.status_code == 200
    data = res.json()
    assert data["status"] == "healthy"
    print("✓ Health endpoint OK:", data)

def test_analyze_message_kyc():
    payload = {
        "message": "Your SBI account will be blocked today. Complete KYC immediately at http://sbi-kyc.xyz",
        "language": "en"
    }
    res = client.post("/api/analyze/message", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["risk_level"] == "HIGH RISK"
    assert data["risk_score"] >= 50
    assert len(data["warning_signs"]) >= 2
    print("✓ KYC Message Detection OK. Risk:", data["risk_level"], "Score:", data["risk_score"])

def test_analyze_message_otp():
    payload = {
        "message": "Dear customer, your bank representative needs your 6 digit OTP to verify your account.",
        "language": "en"
    }
    res = client.post("/api/analyze/message", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["risk_level"] == "HIGH RISK"
    print("✓ OTP Message Detection OK. Risk:", data["risk_level"], "Score:", data["risk_score"])

def test_analyze_url_phishing():
    payload = {
        "url": "http://sbi-kyc-verification.xyz/login.php",
        "language": "en"
    }
    res = client.post("/api/analyze/url", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert data["risk_level"] == "HIGH RISK"
    assert any("SBI" in w["indicator"] for w in data["warning_signs"])
    print("✓ URL Phishing Detection OK. Risk:", data["risk_level"], "Score:", data["risk_score"])

def test_general_query():
    payload = {
        "question": "Someone is asking for my OTP what should I do?",
        "language": "en"
    }
    res = client.post("/api/analyze/general", json=payload)
    assert res.status_code == 200
    data = res.json()
    assert "answer" in data
    assert "1930" in data["answer"] or "OTP" in data["answer"]
    print("✓ General Consultation Query OK. Status:", data["status_message"])

def test_safety_emergency():
    res = client.get("/api/safety/emergency")
    assert res.status_code == 200
    data = res.json()
    assert data["helpline_number"] == "1930"
    print("✓ Emergency Guidance OK. Helpline:", data["helpline_number"])

def test_languages():
    res = client.get("/api/languages")
    assert res.status_code == 200
    data = res.json()
    assert data["total"] >= 14
    print("✓ Languages Endpoint OK. Total languages supported:", data["total"])

def test_official_url():
    res = client.post("/api/analyze/url", json={
        "url": "https://www.onlinesbi.sbi",
        "language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["risk_level"] == "LOW RISK"
    print("✓ Official Bank URL OK. Risk:", data["risk_level"])

def test_normal_bank_notification():
    res = client.post("/api/analyze/message", json={
        "message": "Your SBI A/c XX1234 was credited with INR 2500.00. Available balance INR 18450.00.",
        "language": "en"
    })
    assert res.status_code == 200
    data = res.json()
    assert data["risk_level"] == "LOW RISK"
    print("✓ Normal Bank Notification OK. Risk:", data["risk_level"])

def test_whisper_status_does_not_load_model():
    res = client.get("/api/transcribe/status")
    assert res.status_code == 200
    data = res.json()
    assert data["mode"] == "local"
    assert data["transcription_output_language"] == "en"
    assert "supported_source_languages" in data
    print("✓ Whisper status endpoint OK:", data["engine"])

if __name__ == "__main__":
    test_health()
    test_analyze_message_kyc()
    test_analyze_message_otp()
    test_analyze_url_phishing()
    test_general_query()
    test_safety_emergency()
    test_languages()
    test_official_url()
    test_normal_bank_notification()
    test_whisper_status_does_not_load_model()
    print("\nALL FASTAPI INTEGRATION TESTS PASSED (100% SUCCESS)!")
