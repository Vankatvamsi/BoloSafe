"""
Code-level verification for BoloSafe's Local Whisper voice pipeline.
This suite verifies implementation structure without requiring microphone hardware.
"""

from pathlib import Path

hook = Path("frontend/src/hooks/useSpeech.js").read_text(encoding="utf-8")
component = Path("frontend/src/components/VoiceAssistant.jsx").read_text(encoding="utf-8")
transcribe = Path("backend/app/api/transcribe.py").read_text(encoding="utf-8")
api = Path("frontend/src/services/api.js").read_text(encoding="utf-8")
tts = Path("frontend/src/utils/tts.js").read_text(encoding="utf-8")

checks = [
    ("No browser SpeechRecognition API",
     "window.SpeechRecognition" not in hook and "new webkitSpeechRecognition" not in hook),
    ("MediaRecorder recording", "new MediaRecorder" in hook),
    ("MediaRecorder cleanup", "getTracks().forEach" in hook),
    ("Web Audio waveform", "createAnalyser" in hook and "getByteFrequencyData" in hook),
    ("Native MediaRecorder audio upload", "transcribeAudio(rawBlob" in hook and "recording.${extension}" in api),
    ("Local Whisper handles browser containers", "_decode_audio_with_av" in transcribe and "task=\"translate\"" in transcribe),
    ("Whisper status endpoint", "transcribe/status" in api),
    ("Separate source-language setting", "sourceSpeechLanguage" in hook and "sourceSpeechLanguage" in component),
    ("Whisper always returns English", "transcription_output_language: \"en\"" in transcribe),
    ("Translate task for non-English", 'task="translate"' in transcribe),
    ("Low-confidence warning", "low_confidence" in transcribe and "confidence_warning" in transcribe),
    ("TTS voice matching and no English fallback",
     "getLanguageVoice" in hook and "getProviderVoice" in hook and "English fallback is disabled" in hook),
    ("Centralized TTS locale map", "TTS_LANGUAGE_LOCALES" in tts and "LANGUAGES.map" in tts),
]

failed = []
for label, passed in checks:
    print(f"[{'PASSED' if passed else 'FAILED'}] {label}")
    if not passed:
        failed.append(label)

print(f"\nTOTAL: {len(checks) - len(failed)}/{len(checks)} passed")
raise SystemExit(1 if failed else 0)
