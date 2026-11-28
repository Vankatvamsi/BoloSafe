// Local storage utility for BoloSafe prototype
// Strictly avoids persisting sensitive credentials, OTPs, or passwords.

const STORAGE_KEY = 'bolosafe_scan_history_v1';
const PREFS_KEY = 'bolosafe_user_preferences';

export function getScanHistory() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to read scan history:', e);
    return [];
  }
}

export function saveScanResult(item) {
  try {
    const current = getScanHistory();
    // Sanitize item: redact any accidentally typed 4-6 digit numeric OTP/PIN patterns
    const sanitizedInput = (item.raw_input || '').replace(/\b\d{4,6}\b/g, '[REDACTED_NUM]');
    
    const newEntry = {
      id: 'scan_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5),
      timestamp: new Date().toISOString(),
      type: item.type || 'message',
      risk_level: item.risk_level,
      risk_score: item.risk_score,
      summary: item.summary,
      warnings_count: (item.warning_signs || []).length,
      warning_categories: (item.warning_signs || []).map(w => w.category),
      sanitized_input: sanitizedInput.length > 120 ? sanitizedInput.substring(0, 120) + '...' : sanitizedInput
    };

    const updated = [newEntry, ...current].slice(0, 50); // Keep last 50 scans
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  } catch (e) {
    console.error('Failed to save scan result:', e);
    return getScanHistory();
  }
}

export function clearScanHistory() {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return [];
  } catch (e) {
    console.error('Failed to clear scan history:', e);
    return [];
  }
}

export function getUserPreferences() {
  try {
    const raw = localStorage.getItem(PREFS_KEY);
    return raw ? JSON.parse(raw) : { language: 'en', voiceFeedback: true };
  } catch (e) {
    return { language: 'en', voiceFeedback: true };
  }
}

export function saveUserPreferences(prefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch (e) {
    console.error('Failed to save preferences:', e);
  }
}
