// API client connecting frontend to BoloSafe backend

const API_BASE = '/api';

export async function checkHealth() {
  try {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error('Health check failed');
    return await res.json();
  } catch (err) {
    console.warn('Backend offline or unreachable, using client offline mode:', err);
    return { status: 'offline', ai_key_configured: false };
  }
}

export async function analyzeMessage(message, language = 'en') {
  const res = await fetch(`${API_BASE}/analyze/message`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, language })
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Message analysis failed');
  }
  return await res.json();
}

export async function analyzeUrl(url, language = 'en') {
  const res = await fetch(`${API_BASE}/analyze/url`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ url, language })
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'URL analysis failed');
  }
  return await res.json();
}

export async function askGeneralQuestion(question, language = 'en') {
  const res = await fetch(`${API_BASE}/analyze/general`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ question, language })
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'General query failed');
  }
  return await res.json();
}

export async function getEmergencyGuidance() {
  const res = await fetch(`${API_BASE}/safety/emergency`);
  if (!res.ok) throw new Error('Failed to load emergency guidance');
  return await res.json();
}

export async function getSafetyTips() {
  const res = await fetch(`${API_BASE}/safety/tips`);
  if (!res.ok) throw new Error('Failed to load safety tips');
  return await res.json();
}

export async function getUpiScams() {
  const res = await fetch(`${API_BASE}/safety/upi-scams`);
  if (!res.ok) throw new Error('Failed to load UPI scams');
  return await res.json();
}

export async function getLanguages() {
  const res = await fetch(`${API_BASE}/languages`);
  if (!res.ok) throw new Error('Failed to load languages');
  return await res.json();
}

export async function getTtsVoices() {
  const res = await fetch(`${API_BASE}/tts/voices`);
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Failed to check TTS voice availability.');
  }
  return await res.json();
}

export async function synthesizeTtsAudio(text, language, signal) {
  const res = await fetch(`${API_BASE}/tts/synthesize`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, language }),
    signal
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Speech synthesis failed.');
  }
  return await res.blob();
}

export async function getTranscribeStatus() {
  try {
    const res = await fetch(`${API_BASE}/transcribe/status`);
    if (!res.ok) throw new Error('Failed to check transcribe status');
    return await res.json();
  } catch (err) {
    return { available: false, engine: 'unavailable', error: err.message };
  }
}

/**
 * Transcribe microphone audio to English text via local faster-whisper.
 *
 * @param {Blob} audioBlob      - Original browser MediaRecorder audio (for example WebM/Opus)
 * @param {string} sourceLang   - Optional spoken language hint ('auto', 'hi', 'en', 'te', etc.).
 *                                This is the SOURCE speech language, NOT the UI display language.
 *                                Default 'auto' lets Whisper detect automatically.
 * @returns {Promise<object>}   - { transcript, transcription_output_language, detected_source_language,
 *                                  low_confidence, confidence_warning, task_used, ... }
 */
export async function transcribeAudio(audioBlob, sourceLang = 'auto') {
  const formData = new FormData();
  const mimeType = audioBlob.type.split(';')[0].toLowerCase();
  const extension = {
    'audio/webm': 'webm',
    'audio/ogg': 'ogg',
    'audio/mp4': 'mp4',
    'audio/wav': 'wav',
    'audio/x-wav': 'wav'
  }[mimeType] || 'audio';
  formData.append('audio', audioBlob, `recording.${extension}`);
  formData.append('source_language', sourceLang);

  const res = await fetch(`${API_BASE}/transcribe`, {
    method: 'POST',
    body: formData
  });
  if (!res.ok) {
    const errorData = await res.json().catch(() => ({}));
    throw new Error(errorData.detail || 'Audio transcription failed');
  }
  return await res.json();
}
