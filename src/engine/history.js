/**
 * Immutable undo/redo history. States are snapshots (the page document is immutable,
 * so snapshots share unchanged branches). `coalesceKey` merges rapid edits of the
 * same field (e.g. typing) into a single history step.
 */
export const HISTORY_LIMIT = 100;
const COALESCE_MS = 700;

export function createHistory(present) {
  return { past: [], present, future: [], lastKey: null, lastTime: 0 };
}

export function pushHistory(history, next, { coalesceKey = null, now = Date.now(), limit = HISTORY_LIMIT } = {}) {
  if (next === history.present) return history;
  const coalesce = coalesceKey && coalesceKey === history.lastKey && now - history.lastTime < COALESCE_MS;
  if (coalesce) return { ...history, present: next, future: [], lastTime: now };
  const past = [...history.past, history.present];
  if (past.length > limit) past.splice(0, past.length - limit);
  return { past, present: next, future: [], lastKey: coalesceKey, lastTime: now };
}

export function undoHistory(history) {
  if (!history.past.length) return history;
  const past = history.past.slice(0, -1);
  const previous = history.past[history.past.length - 1];
  return { past, present: previous, future: [history.present, ...history.future], lastKey: null, lastTime: 0 };
}

export function redoHistory(history) {
  if (!history.future.length) return history;
  const [next, ...future] = history.future;
  return { past: [...history.past, history.present], present: next, future, lastKey: null, lastTime: 0 };
}

export const canUndo = (h) => h.past.length > 0;
export const canRedo = (h) => h.future.length > 0;
