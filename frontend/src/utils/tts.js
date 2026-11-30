import { LANGUAGES } from './translations.js';

export const TTS_LANGUAGE_LOCALES = Object.freeze(
  Object.fromEntries(LANGUAGES.map(({ code, bcp47 }) => [code, bcp47]))
);

function localeLanguage(locale = '') {
  return locale.split('-')[0].toLowerCase();
}

function findMatchingVoice(voices, languageCode, localeField) {
  const expectedLocale = TTS_LANGUAGE_LOCALES[languageCode];
  if (!expectedLocale || !Array.isArray(voices)) return null;

  const exactLocale = expectedLocale.toLowerCase();
  const matching = voices.filter((voice) => {
    const locale = voice?.[localeField];
    return typeof locale === 'string' && localeLanguage(locale) === languageCode.toLowerCase();
  });

  matching.sort((first, second) => {
    const firstLocale = first[localeField].toLowerCase();
    const secondLocale = second[localeField].toLowerCase();
    if (firstLocale === exactLocale && secondLocale !== exactLocale) return -1;
    if (secondLocale === exactLocale && firstLocale !== exactLocale) return 1;
    return 0;
  });
  return matching[0] || null;
}

export function getLanguageVoice(voices, languageCode) {
  return findMatchingVoice(voices, languageCode, 'lang');
}

export function getProviderVoice(voices, languageCode) {
  return findMatchingVoice(voices, languageCode, 'locale');
}

export function getTtsAvailability(languageCode, browserVoices, providerStatus) {
  const language = LANGUAGES.find(({ code }) => code === languageCode);
  if (!language) {
    return {
      state: 'unavailable',
      locale: languageCode,
      providerError: 'The selected language is not configured for speech synthesis.'
    };
  }
  const browserVoice = getLanguageVoice(browserVoices, language.code);
  if (browserVoice) {
    return {
      state: 'available',
      provider: 'browser',
      locale: browserVoice.lang,
      voice: browserVoice.name
    };
  }

  if (providerStatus?.loading) return { state: 'checking' };
  if (providerStatus?.azure_enabled) {
    const azureVoice = getProviderVoice(providerStatus.voices, language.code);
    if (azureVoice) {
      return {
        state: 'available',
        provider: 'azure',
        locale: azureVoice.locale,
        voice: azureVoice.name
      };
    }
  }

  return {
    state: 'unavailable',
    locale: language.bcp47,
    providerError: providerStatus?.error || null
  };
}

export function splitTextPreservingContent(text, maxLength = 900) {
  if (!text) return [];
  const parts = [];
  let start = 0;

  while (start < text.length) {
    let end = Math.min(start + maxLength, text.length);
    if (end < text.length) {
      const whitespace = text.lastIndexOf(' ', end - 1);
      if (whitespace > start + Math.floor(maxLength * 0.6)) end = whitespace + 1;
    }
    parts.push(text.slice(start, end));
    start = end;
  }

  return parts;
}

export async function loadBrowserVoices(timeoutMs = 1500) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];

  const synthesis = window.speechSynthesis;
  const voices = synthesis.getVoices();
  if (voices.length) return voices;

  return new Promise((resolve) => {
    let complete = false;
    const finish = () => {
      if (complete) return;
      complete = true;
      window.clearInterval(poll);
      window.clearTimeout(timeout);
      synthesis.removeEventListener?.('voiceschanged', finish);
      resolve(synthesis.getVoices());
    };

    synthesis.addEventListener?.('voiceschanged', finish);
    const poll = window.setInterval(() => {
      if (synthesis.getVoices().length) finish();
    }, 100);
    const timeout = window.setTimeout(finish, timeoutMs);
  });
}
