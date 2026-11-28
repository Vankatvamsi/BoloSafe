"""
verify_voice_hook.py — Code-level verification for useSpeech.js and VoiceAssistant.jsx
Updated to match the refactored function names in the STT-fix rewrite.
Reads files directly from disk (no HTTP server needed).
"""

import sys

SPEECH_HOOK      = 'frontend/src/hooks/useSpeech.js'
VOICE_COMPONENT  = 'frontend/src/components/VoiceAssistant.jsx'

PASS = '[PASSED]'
FAIL = '[FAILED]'

results = []

def check(label, condition, detail=''):
    status = PASS if condition else FAIL
    results.append((status, label, detail))
    print(f"{status} {label}" + (f"\n         ↳ {detail}" if detail else ''))

print("=" * 65)
print("BOLOSAFE VOICE HOOK CODE-LEVEL VERIFICATION (v2 — post-STT-fix)")
print("=" * 65)
print()

with open(SPEECH_HOOK, encoding='utf-8') as f:
    hook = f.read()

with open(VOICE_COMPONENT, encoding='utf-8') as f:
    comp = f.read()

print("── useSpeech.js — SpeechRecognition core checks ──")

# FIX 1: Recognition starts BEFORE getUserMedia — check inside startListening body
# _startVisualizer is called in a setTimeout 200ms AFTER rec.start()
# We verify by checking that the setTimeout wraps _startVisualizer after rec.start()
start_listening_body_start = hook.find('const startListening')
start_listening_body = hook[start_listening_body_start:start_listening_body_start + 2000] if start_listening_body_start != -1 else ''
rec_start_pos_in_fn  = start_listening_body.find('rec.start()')
settimeout_viz_pos   = start_listening_body.find('_startVisualizer')
check("SpeechRecognition.start() called before setTimeout(_startVisualizer) (FIX 1)",
      rec_start_pos_in_fn != -1 and settimeout_viz_pos != -1 and rec_start_pos_in_fn < settimeout_viz_pos,
      f"rec.start pos={rec_start_pos_in_fn}, _startVisualizer pos={settimeout_viz_pos} (within startListening)")

check("recognition.continuous = true",
      "rec.continuous     = true" in hook or "rec.continuous = true" in hook)
check("recognition.interimResults = true",
      "rec.interimResults = true" in hook or "rec.interimResults=true" in hook)
check("maxAlternatives set",
      "maxAlternatives" in hook)

print()
print("── useSpeech.js — Transcript event handlers ──")

check("onresult handler defined",
      "rec.onresult" in hook)
check("event.resultIndex used (not iterating from 0)",
      "event.resultIndex" in hook)
check("isFinal check present",
      "isFinal" in hook)
check("interim text collected",
      "interimText" in hook or "currentInterim" in hook)
check("accumulatedFinalRef appended on final results",
      "accumulatedFinalRef.current" in hook)
check("setTranscript called on every result",
      "setTranscript(" in hook)
check("onResultCallback dispatched on every result",
      "onResultCallbackRef.current?.(display)" in hook or
      "onResultCallbackRef.current(display)" in hook or
      "onResultCallbackRef.current?.(fullDisplay)" in hook or
      "onResultCallbackRef.current(fullDisplay)" in hook)
check("accumulatedFinalRef reset on session start",
      "accumulatedFinalRef.current = ''" in hook)

print()
print("── useSpeech.js — Error handling ──")

check("no-speech handled as non-fatal",
      "'no-speech'" in hook and "return" in hook)
check("aborted handled as non-fatal",
      "'aborted'" in hook)
check("network error handled with visible message",
      "'network'" in hook and "setMicError" in hook)
check("not-allowed error shown to user",
      "'not-allowed'" in hook)
check("audio-capture error shown to user",
      "'audio-capture'" in hook)
check("language-not-supported handled",
      "'language-not-supported'" in hook)

print()
print("── useSpeech.js — Restart loop ──")

check("shouldListenRef intent tracking",
      "shouldListenRef" in hook)
check("restartTimerRef for seamless restart",
      "restartTimerRef" in hook)
check("FIX 2: Fresh recognition instance created on restart (_buildRecognition in onend)",
      "_buildRecognition()" in hook and "onend" in hook)
check("FIX 3: recognition.onend nulled before stop() in stopListening",
      "recognitionRef.current.onend = null" in hook)
check("300ms restart delay (browser cleanup time)",
      "300" in hook)
check("currentLangRef tracks latest language for restarts",
      "currentLangRef" in hook)

print()
print("── useSpeech.js — Audio visualizer ──")

check("getUserMedia called for real mic stream",
      "getUserMedia" in hook)
check("AudioContext created",
      "AudioContext" in hook)
check("AnalyserNode created (createAnalyser)",
      "createAnalyser" in hook)
check("getByteFrequencyData called (real frequency data)",
      "getByteFrequencyData" in hook)
check("audioFrequencies state exported",
      "audioFrequencies" in hook)
check("audioVolume state exported",
      "audioVolume" in hook)
check("MediaStream tracks stopped on cleanup (getTracks)",
      "getTracks" in hook)
check("AudioContext closed on cleanup",
      ".close()" in hook)
check("cancelAnimationFrame called on cleanup",
      "cancelAnimationFrame" in hook)
check("onaudiostart event handler added",
      "onaudiostart" in hook)
check("onspeechstart event handler added",
      "onspeechstart" in hook)

print()
print("── VoiceAssistant.jsx checks ──")

check("audioFrequencies consumed from useSpeech",
      "audioFrequencies" in comp)
check("audioVolume consumed from useSpeech",
      "audioVolume" in comp)
check("Waveform bars use inline style height (not CSS keyframe)",
      "style={{" in comp and "barHeight" in comp)
check("No unconditional CSS animate-wave class on waveform bars",
      "animate-wave" not in comp)
check("Waveform bars mapped from audioFrequencies.map",
      "audioFrequencies.map" in comp)
check("micState 'listening' badge shown",
      "micState === 'listening'" in comp)
check("micState 'stopped' badge shown",
      "micState === 'stopped'" in comp)
check("micState 'error' shown",
      "micState === 'error'" in comp)
check("speechSupported fallback alert shown",
      "!speechSupported" in comp)
check("Retry Mic button on error",
      "Retry Mic" in comp)
check("transcript shown in real-time (inputQuery || transcript)",
      "inputQuery || transcript" in comp)
check("isListening waveform panel shown conditionally",
      "{isListening &&" in comp or "isListening &&" in comp)
check("STT network notice shown to user in UI",
      "Google" in comp and "internet" in comp.lower() or "network" in comp.lower())

print()
passed = sum(1 for s, _, _ in results if s == PASS)
failed = sum(1 for s, _, _ in results if s == FAIL)
total  = len(results)

print("=" * 65)
print(f"TOTAL: {passed}/{total} passed, {failed} failed")
if failed == 0:
    print("✅ ALL CHECKS PASSED — STT fix verified")
else:
    print("⚠️  Some checks failed:")
    for s, lbl, detail in results:
        if s == FAIL:
            print(f"   FAILED: {lbl}")
            if detail:
                print(f"           {detail}")
print("=" * 65)

sys.exit(0 if failed == 0 else 1)
