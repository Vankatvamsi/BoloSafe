import { synthesizeTtsAudio } from './api';
import { splitTextPreservingContent } from '../utils/tts';

let playbackId = 0;
let activeAudio = null;
let activeAudioUrl = null;
let activeRequest = null;
let activeSpeakingCallback = null;
let activeAudioFinish = null;

function setSpeaking(value) {
  activeSpeakingCallback?.(value);
}

function releaseAudio(audio, url) {
  audio.onended = null;
  audio.onerror = null;
  audio.onplay = null;
  if (activeAudio === audio) activeAudio = null;
  if (activeAudioUrl === url) activeAudioUrl = null;
  URL.revokeObjectURL(url);
  activeAudioFinish = null;
}

export function cancelSpeech(notify = true) {
  playbackId += 1;
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  activeRequest?.abort();
  activeRequest = null;
  activeAudioFinish?.();
  activeAudioFinish = null;
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.currentTime = 0;
    if (activeAudioUrl) releaseAudio(activeAudio, activeAudioUrl);
  }
  if (notify) setSpeaking(false);
  activeSpeakingCallback = null;
}

function speakBrowserChunks(text, voice, id, callback) {
  const chunks = splitTextPreservingContent(text);
  return chunks.reduce(
    (pending, chunk) =>
      pending.then(() => {
        if (id !== playbackId) return;
        return new Promise((resolve, reject) => {
          const utterance = new SpeechSynthesisUtterance(chunk);
          utterance.voice = voice;
          utterance.lang = voice.lang;
          utterance.rate = 0.95;
          utterance.pitch = 1;
          utterance.onstart = () => {
            if (id === playbackId) callback(true);
          };
          utterance.onend = resolve;
          utterance.onerror = (event) => {
            if (id !== playbackId || event.error === 'canceled') resolve();
            else reject(new Error(event.error || 'Browser speech playback failed.'));
          };
          window.speechSynthesis.speak(utterance);
        });
      }),
    Promise.resolve()
  );
}

async function playAudioChunk(blob, id, callback) {
  if (id !== playbackId) return;
  const url = URL.createObjectURL(blob);
  const audio = new Audio(url);
  activeAudio = audio;
  activeAudioUrl = url;

  try {
    await new Promise((resolve, reject) => {
      activeAudioFinish = resolve;
      audio.onplay = () => {
        if (id === playbackId) callback(true);
      };
      audio.onended = resolve;
      audio.onerror = () => reject(new Error('Audio playback failed in this browser.'));
      audio.play().catch(reject);
    });
  } finally {
    releaseAudio(audio, url);
  }
}

async function speakAzureChunks(text, language, id, callback) {
  const chunks = splitTextPreservingContent(text);
  for (const chunk of chunks) {
    if (id !== playbackId) return;
    const controller = new AbortController();
    activeRequest = controller;
    let audio;
    try {
      audio = await synthesizeTtsAudio(chunk, language, controller.signal);
    } finally {
      if (activeRequest === controller) activeRequest = null;
    }
    await playAudioChunk(audio, id, callback);
  }
}

export async function speakText({ text, language, browserVoice, azureVoice, onSpeaking }) {
  cancelSpeech();
  const id = playbackId;
  activeSpeakingCallback = onSpeaking;

  try {
    if (browserVoice) {
      await speakBrowserChunks(text, browserVoice, id, onSpeaking);
    } else if (azureVoice) {
      await speakAzureChunks(text, language, id, onSpeaking);
    } else {
      throw new Error('No matching voice is available for the selected language.');
    }
  } catch (error) {
    if (id === playbackId) throw error;
  } finally {
    if (id === playbackId) {
      onSpeaking(false);
      activeSpeakingCallback = null;
    }
  }
}
