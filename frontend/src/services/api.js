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

export async function getTranscribeStatus() {
  try {
    const res = await fetch(`${API_BASE}/transcribe/status`);
    if (!res.ok) throw new Error('Failed to check transcribe status');
    return await res.json();
  } catch (err) {
    return { available: false, engine: 'unavailable', error: err.message };
  }
}

export async function transcribeAudio(wavBlob, language = 'en') {
  const formData = new FormData();
  formData.append('audio', wavBlob, 'recording.wav');
  formData.append('language', language);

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
