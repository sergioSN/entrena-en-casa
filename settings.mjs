// @linked docs/specs/2026-12-05-saved-settings-voice-design.md
// @linked docs/specs/2026-12-05-default-music-design.md
import { DURATIONS, FOCUSES, LEVELS, levelAllowsBoard } from './routines.mjs';

export const SETTINGS_KEY = 'entrena-en-casa:settings:v1';

function normalize(value) {
  const focus = Object.hasOwn(FOCUSES,value?.focus) ? value.focus : 'full';
  const level = Object.hasOwn(LEVELS,value?.level) ? value.level : 'gentle';
  const musicExplicit = value?.musicExplicit === true;
  return {
    minutes:DURATIONS.includes(value?.minutes) ? value.minutes : 5,
    focus, level,
    ...(value?.variant === 'b' && {variant:'b'}),
    board:value?.board === true && levelAllowsBoard(level,focus),
    music:!musicExplicit || value.music !== false,
    ...(musicExplicit && {musicExplicit}),
    style:['dance','trance','retro','edm','hard'].includes(value?.style) ? value.style : 'dance',
    voice:value?.voice !== false,
  };
}

export function loadSettings(storage) {
  try { return normalize(JSON.parse(storage.getItem(SETTINGS_KEY))); }
  catch { return normalize(); }
}

export function saveSettings(storage, value) {
  try {
    storage.setItem(SETTINGS_KEY, JSON.stringify(normalize(value)));
    return true;
  } catch { return false; }
}
