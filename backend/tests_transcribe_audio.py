import io
import os
import sys

import av
import numpy as np
from fastapi.testclient import TestClient

sys.path.insert(0, os.path.dirname(__file__))

from app.api import transcribe as transcribe_api
from app.main import app

client = TestClient(app)


def create_webm_opus_audio():
    buffer = io.BytesIO()
    container = av.open(buffer, mode="w", format="webm")
    stream = container.add_stream("libopus", rate=48000)
    stream.layout = "mono"
    frame = av.AudioFrame.from_ndarray(
        np.zeros((1, 48000), dtype=np.int16),
        format="s16",
        layout="mono",
    )
    frame.sample_rate = 48000
    for packet in stream.encode(frame):
        container.mux(packet)
    for packet in stream.encode(None):
        container.mux(packet)
    container.close()
    return buffer.getvalue()


def test_webm_opus_audio_decodes_to_whisper_input():
    samples, duration = transcribe_api._decode_audio_with_av(create_webm_opus_audio())

    assert samples.dtype == np.float32
    assert samples.shape == (16000,)
    assert duration == 1.0


def test_transcribe_accepts_mediacorder_webm_and_keeps_whisper_local(monkeypatch):
    class Segment:
        text = "translated response"
        avg_logprob = -0.2

    class Info:
        language = "hi"
        language_probability = 0.99

    class FakeWhisperModel:
        def transcribe(self, audio, **options):
            assert isinstance(audio, np.ndarray)
            assert audio.dtype == np.float32
            assert options["language"] == "hi"
            assert options["task"] == "translate"
            return iter([Segment()]), Info()

    monkeypatch.setattr(transcribe_api, "_get_model", lambda: (FakeWhisperModel(), None))

    response = client.post(
        "/api/transcribe",
        data={"source_language": "hi"},
        files={"audio": ("recording.webm", create_webm_opus_audio(), "audio/webm")},
    )

    assert response.status_code == 200
    assert response.json()["transcript"] == "translated response"
    assert response.json()["transcription_output_language"] == "en"


def test_invalid_recording_has_clear_client_error():
    response = client.post(
        "/api/transcribe",
        data={"source_language": "auto"},
        files={"audio": ("recording.webm", b"not audio content" * 40, "audio/webm")},
    )

    assert response.status_code == 415
    assert "Could not decode" in response.json()["detail"]
