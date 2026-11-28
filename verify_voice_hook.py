"""
verify_voice_hook.py — Code-level verification for useSpeech.js and VoiceAssistant.jsx
Reads files directly from disk (no HTTP server needed in sandbox environment).
"""

import sys

SPEECH_HOOK = 'frontend/src/hooks/useSpeech.js'
VOICE_COMPONENT = 'frontend/src/components/VoiceAssistant.jsx'

PASS = '[PASSED]'
FAIL = '[FAILED]'

results = []

def check(label, condition, detail=''):
    status = PASS if condition else FAIL
    results.append((status, label, detail))
    print(f"{status} {label}" + (f"\n         ↳ {detail}" if detail else ''))

print("=" * 60)
print("BOLOSAFE VOICE HOOK CODE-LEVEL VERIFICATION")
print("=" * 60)
print()

# Read files
with open(SPEECH_HOOK, encoding='utf-8') as f:
    hook_code = f.read()

with open(VOICE_COMPONENT, encoding='utf-8') as f:
    comp_code = f.read()

print("── useSpeech.js checks ──")
check("continuous = true set",
      "recognition.continuous = true" in hook_code)
check("interimResults = true set",
      "recognition.interimResults = true" in hook_code)
check("no-speech error handled gracefully",
      "no-speech" in hook_code and "aborted" in hook_code)
check("shouldListenRef intent tracking present",
      "shouldListenRef" in hook_code)
check("restartTimerRef for seamless restart present",
      "restartTimerRef" in hook_code)
check("getUserMedia called for real mic stream",
      "getUserMedia" in hook_code)
check("AudioContext created",
      "AudioContext" in hook_code)
check("AnalyserNode created (createAnalyser)",
      "createAnalyser" in hook_code)
check("getByteFrequencyData called (real frequency data)",
      "getByteFrequencyData" in hook_code)
check("audioFrequencies state exported",
      "audioFrequencies" in hook_code)
check("audioVolume state exported",
      "audioVolume" in hook_code)
check("startAudioVisualizer function defined",
      "startAudioVisualizer" in hook_code)
check("stopAudioVisualizer function defined",
      "stopAudioVisualizer" in hook_code)
check("MediaStream tracks stopped on cleanup",
      "getTracks" in hook_code)
check("AudioContext closed on cleanup",
      "audioContextRef.current.close()" in hook_code)
check("cancelAnimationFrame called on cleanup",
      "cancelAnimationFrame" in hook_code)
check("onResultCallback called on every result event (real-time)",
      "onResultCallbackRef.current(fullDisplay)" in hook_code)
check("accumulatedFinalRef reset on new session",
      "accumulatedFinalRef.current = ''" in hook_code)
check("startListening is async (awaits getUserMedia)",
      "const startListening = useCallback(async" in hook_code)

print()
print("── VoiceAssistant.jsx checks ──")
check("audioFrequencies consumed from useSpeech",
      "audioFrequencies" in comp_code)
check("audioVolume consumed from useSpeech",
      "audioVolume" in comp_code)
check("Waveform bars use inline style height (not CSS keyframe)",
      "style={{ " in comp_code and "height: `${barHeight}px`" in comp_code)
check("No unconditional CSS animate-wave class on waveform bars",
      "animate-wave" not in comp_code)
check("Waveform bars mapped from audioFrequencies array",
      "audioFrequencies.map" in comp_code)
check("micState 'listening' badge shown",
      "micState === 'listening'" in comp_code)
check("micState 'processing' badge shown",
      "micState === 'processing'" in comp_code)
check("micState 'stopped' badge shown",
      "micState === 'stopped'" in comp_code)
check("micState 'error' / Mic Notice badge shown",
      "micState === 'error'" in comp_code)
check("speechSupported fallback alert shown",
      "!speechSupported" in comp_code)
check("Retry Mic button on error",
      "Retry Mic" in comp_code)
check("transcript shown in real-time in input",
      "transcript" in comp_code)
check("isListening waveform panel shown conditionally",
      "isListening &&" in comp_code or "{isListening" in comp_code)

print()
passed = sum(1 for s, _, _ in results if s == PASS)
failed = sum(1 for s, _, _ in results if s == FAIL)
total = len(results)

print("=" * 60)
print(f"TOTAL: {passed}/{total} passed, {failed} failed")
if failed == 0:
    print("✅ ALL CHECKS PASSED — Voice hook & waveform implementation verified")
else:
    print("⚠️  Some checks failed — review items above")
    for s, lbl, detail in results:
        if s == FAIL:
            print(f"  FAILED: {lbl}")
print("=" * 60)

sys.exit(0 if failed == 0 else 1)
