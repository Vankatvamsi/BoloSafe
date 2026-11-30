import test from 'node:test';
import assert from 'node:assert/strict';
import {
  TTS_LANGUAGE_LOCALES,
  getLanguageVoice,
  getProviderVoice,
  getTtsAvailability,
  splitTextPreservingContent
} from '../src/utils/tts.js';

test('all declared languages have a canonical TTS locale', () => {
  assert.equal(Object.keys(TTS_LANGUAGE_LOCALES).length, 14);
  assert.equal(TTS_LANGUAGE_LOCALES.hi, 'hi-IN');
  assert.equal(TTS_LANGUAGE_LOCALES.sa, 'sa-IN');
});

test('browser voice matching prefers the exact locale and only accepts same-language variants', () => {
  const regional = { name: 'Hindi regional', lang: 'hi-US' };
  const exact = { name: 'Hindi India', lang: 'hi-IN' };

  assert.equal(getLanguageVoice([regional, exact], 'hi'), exact);
  assert.equal(getLanguageVoice([regional], 'hi'), regional);
  assert.equal(getLanguageVoice([{ name: 'English', lang: 'en-US' }], 'hi'), null);
});

test('provider matching reports only a voice for the selected language', () => {
  assert.equal(
    getProviderVoice([{ name: 'Telugu', locale: 'te-US' }], 'te').locale,
    'te-US'
  );
  assert.equal(
    getProviderVoice([{ name: 'English', locale: 'en-US' }], 'te'),
    null
  );
});

test('availability uses only discovered voices and never substitutes English', () => {
  const unavailable = getTtsAvailability(
    'hi',
    [{ name: 'English', lang: 'en-US' }],
    { loading: false, azure_enabled: false, voices: [] }
  );
  assert.equal(unavailable.state, 'unavailable');

  const azure = getTtsAvailability(
    'hi',
    [],
    { loading: false, azure_enabled: true, voices: [{ name: 'Hindi', locale: 'hi-IN' }] }
  );
  assert.equal(azure.provider, 'azure');
  assert.equal(azure.locale, 'hi-IN');
});

test('every configured language reports availability only when its own voice exists', () => {
  const englishOnly = [{ name: 'English India', lang: 'en-IN' }];
  const disabledProvider = { loading: false, azure_enabled: false, voices: [] };

  for (const [language, locale] of Object.entries(TTS_LANGUAGE_LOCALES)) {
    const localStatus = getTtsAvailability(language, englishOnly, disabledProvider);
    assert.equal(localStatus.state === 'available', language === 'en', `${language} browser voice`);

    const providerStatus = getTtsAvailability(
      language,
      [],
      { loading: false, azure_enabled: true, voices: [{ name: `${language} test`, locale }] }
    );
    assert.equal(providerStatus.state, 'available', `${language} provider voice`);
    assert.equal(providerStatus.locale, locale);
  }
});

test('long-text chunking keeps the original response exactly intact', () => {
  const original = `नमस्ते, ${'विवरण '.repeat(60)} end.`;
  const chunks = splitTextPreservingContent(original, 37);

  assert.ok(chunks.every((chunk) => chunk.length <= 37));
  assert.equal(chunks.join(''), original);
});
