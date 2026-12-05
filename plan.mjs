// @linked docs/specs/2026-12-05-training-plan-design.md
export const PLAN_KEY = 'entrena-en-casa:plan:v1';
export const PLAN = Object.freeze([
  [1, 'full', 5], [1, 'legs', 5],
  [2, 'upper', 5], [2, 'full', 15],
  [3, 'legs', 15], [3, 'upper', 15],
].map(([week, focus, minutes]) => Object.freeze({week, focus, minutes})));

export function getProgress(storage) {
  try {
    const value = storage.getItem(PLAN_KEY);
    if (!/^[0-6]$/.test(value ?? '')) return 0;
    return Number(value);
  } catch { return 0; }
}

export function completePlanSession(storage, index, done, target) {
  if (!Number.isInteger(index) || !PLAN[index] || !Number.isFinite(done) ||
      !Number.isFinite(target) || target <= 0 || done < target * .8 || index !== getProgress(storage)) return false;
  try {
    storage.setItem(PLAN_KEY, String(index + 1));
    return true;
  } catch { return false; }
}

export function restartPlan(storage) {
  if (getProgress(storage) !== PLAN.length) return false;
  try {
    storage.setItem(PLAN_KEY, '0');
    return true;
  } catch { return false; }
}
