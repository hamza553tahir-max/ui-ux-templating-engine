/**
 * Storage adapter for the builder. Defaults to localStorage; swap in your own
 * (REST API, IndexedDB…) with setStorageAdapter(). Quota errors are reported to
 * listeners instead of crashing the editor.
 */
const memory = new Map();
const memoryStorage = {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => memory.set(k, v),
  removeItem: (k) => memory.delete(k),
};

let adapter = typeof window !== 'undefined' && window.localStorage ? window.localStorage : memoryStorage;
const errorListeners = new Set();

export function setStorageAdapter(next) {
  adapter = next;
}

export function onStorageError(fn) {
  errorListeners.add(fn);
  return () => errorListeners.delete(fn);
}

export const safeStorage = {
  getItem(key) {
    try {
      return adapter.getItem(key);
    } catch {
      return null;
    }
  },
  setItem(key, value) {
    try {
      adapter.setItem(key, value);
    } catch (error) {
      for (const fn of errorListeners) fn(error);
      console.warn('[builder] Could not persist data:', error?.message);
    }
  },
  removeItem(key) {
    try {
      adapter.removeItem(key);
    } catch {
      /* ignore */
    }
  },
};
