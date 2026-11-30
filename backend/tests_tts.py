import os
import sys
import xml.etree.ElementTree as ET

import pytest
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(__file__))

from app.api import tts as tts_api
from app.config import settings
from app.main import app

client = TestClient(app)


@pytest.fixture(autouse=True)
def clear_voice_cache():
    tts_api._voice_cache = None
    yield
    tts_api._voice_cache = None


def set_azure_settings(monkeypatch, key="test-key", region="centralindia"):
    monkeypatch.setattr(settings, "AZURE_SPEECH_KEY", key)
    monkeypatch.setattr(settings, "AZURE_SPEECH_REGION", region)


def mock_voices(monkeypatch, voices):
    class MockResponse:
        def raise_for_status(self):
            return None

        def json(self):
            return voices

    monkeypatch.setattr(tts_api.requests, "get", lambda *args, **kwargs: MockResponse())


def test_tts_status_is_disabled_without_credentials(monkeypatch):
    set_azure_settings(monkeypatch, key="", region="")

    response = client.get("/api/tts/voices")

    assert response.status_code == 200
    assert response.json() == {"azure_enabled": False, "voices": []}


def test_synthesis_uses_matching_voice_and_preserves_input_text(monkeypatch):
    set_azure_settings(monkeypatch)
    mock_voices(
        monkeypatch,
        [{"Locale": "hi-IN", "ShortName": "hi-IN-SwaraNeural"}],
    )
    captured = {}

    class MockAudioResponse:
        content = b"mock-mp3-audio"

        def raise_for_status(self):
            return None

    def mock_post(url, **kwargs):
        captured["url"] = url
        captured["ssml"] = kwargs["data"].decode("utf-8")
        return MockAudioResponse()

    monkeypatch.setattr(tts_api.requests, "post", mock_post)
    source_text = "हिन्दी & safety!"

    response = client.post(
        "/api/tts/synthesize",
        json={"text": source_text, "language": "hi"},
    )

    assert response.status_code == 200
    assert response.headers["content-type"] == "audio/mpeg"
    assert response.content == b"mock-mp3-audio"
    root = ET.fromstring(captured["ssml"])
    assert "".join(root.itertext()) == source_text
    assert "hi-IN-SwaraNeural" in captured["ssml"]


def test_missing_provider_voice_returns_error_without_speaking_english(monkeypatch):
    set_azure_settings(monkeypatch)
    mock_voices(
        monkeypatch,
        [{"Locale": "en-US", "ShortName": "en-US-AvaNeural"}],
    )
    post_called = False

    def mock_post(*args, **kwargs):
        nonlocal post_called
        post_called = True
        raise AssertionError("Synthesis must not use a different-language voice.")

    monkeypatch.setattr(tts_api.requests, "post", mock_post)

    response = client.post(
        "/api/tts/synthesize",
        json={"text": "संस्कृतम्", "language": "sa"},
    )

    assert response.status_code == 422
    assert "No Azure Speech voice" in response.json()["detail"]
    assert post_called is False
