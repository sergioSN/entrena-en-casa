// @linked docs/specs/2026-12-05-workout-history-design.md
// @linked docs/specs/2026-12-05-treadmill-design.md
// @linked docs/specs/2026-12-05-higher-levels-design.md
import { LEVELS } from './routines.mjs';

export const HISTORY_KEY = 'entrena-en-casa:history:v1';

function localDateKey(date) {
  if (!Number.isFinite(date.getTime())) return null;
  const pad = (value, size = 2) => String(value).padStart(size, '0');
  return `${pad(date.getFullYear(), 4)}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function normalizeDate(value) {
  if (typeof value === 'string') {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const probe = new Date(`${value}T00:00:00Z`);
      return Number.isFinite(probe.getTime()) && probe.toISOString().slice(0, 10) === value ? value : null;
    }
    if (!/^\d{4}-\d{2}-\d{2}T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value)) return null;
    if (!normalizeDate(value.slice(0, 10))) return null;
    value = new Date(value);
  }
  return value instanceof Date ? localDateKey(value) : null;
}

function normalizeEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const date = normalizeDate(entry.date);
  const seconds = Number.isFinite(entry.seconds) ? Math.round(entry.seconds) : 0;
  if (!date || seconds < 1 || seconds > 86400) return null;
  if (entry.activity === 'treadmill') return {date, seconds, kcal:null, activity:'treadmill'};
  const kcal = Number.isSafeInteger(entry.kcal) && entry.kcal >= 0 ? entry.kcal : null;
  return {date, seconds, kcal};
}

export function loadHistory(storage) {
  try {
    const data = JSON.parse(storage.getItem(HISTORY_KEY));
    return Array.isArray(data) ? data.map(normalizeEntry).filter(Boolean) : [];
  } catch {
    return [];
  }
}

export function saveWorkout(storage, details) {
  const entry = normalizeEntry(details);
  if (!entry) return false;
  try {
    storage.setItem(HISTORY_KEY, JSON.stringify([entry, ...loadHistory(storage)]));
    return true;
  } catch {
    return false;
  }
}

export function clearHistory(storage) {
  try {
    storage.removeItem(HISTORY_KEY);
    return true;
  } catch {
    return false;
  }
}

export function weekSummary(entries, now = new Date()) {
  const days = new Map();
  for (let offset = -6; offset <= 0; offset += 1) {
    // Use calendar arithmetic, not 24-hour offsets, so DST does not duplicate/miss days.
    const day = new Date(now);
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() + offset);
    const date = localDateKey(day);
    days.set(date, {date, seconds: 0, sessions: 0});
  }
  for (const raw of entries) {
    const entry = normalizeEntry(raw);
    const day = entry && days.get(entry.date);
    if (!day) continue;
    day.seconds += entry.seconds;
    day.sessions += 1;
  }
  return [...days.values()];
}

// 2024 Adult Compendium: warm/cool 17151, scheduled recovery 07040,
// light work 02024, moderate work 02022. These are population-average proxies.
// https://pacompendium.com/adult-compendium/
export function estimateCalories({secondsByKind = {}, level, weight} = {}) {
  const kg = typeof weight === 'string' && /^\d+(?:[.,]\d+)?$/.test(weight.trim())
    ? Number(weight.trim().replace(',', '.')) : weight;
  if (!Number.isFinite(kg) || kg <= 0 || kg > 500) return null;
  const mets = {warm: 2.3, work: Object.hasOwn(LEVELS,level) ? LEVELS[level].workMet : LEVELS.gentle.workMet, rest: 1.3, cool: 2.3};
  let seconds = 0;
  let metSeconds = 0;
  for (const [kind, met] of Object.entries(mets)) {
    const duration = secondsByKind?.[kind];
    if (!Number.isFinite(duration) || duration <= 0) continue;
    seconds += duration;
    // 1 MET ≈ 1 kcal/kg/h; subtract resting baseline to estimate active kcal.
    metSeconds += (met - 1) * duration;
  }
  if (seconds <= 0 || seconds > 86400) return null;
  return Math.round(kg * metSeconds / 3600);
}
