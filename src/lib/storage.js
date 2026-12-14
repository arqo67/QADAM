// Safe wrappers around localStorage: private mode, quota errors and corrupted JSON
// must never break the app.
export function readJSON(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function readRaw(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key) {
  try {
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export const isObj = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
export const isStrArr = (v) => Array.isArray(v) && v.every((x) => typeof x === "string");

/** Removes every key QADAM created (prefix "qadam.") from localStorage and sessionStorage. Nothing else is touched. */
export function removeAllQadamKeys() {
  let removed = 0;
  for (const store of [globalThis.localStorage, globalThis.sessionStorage]) {
    try {
      if (!store) continue;
      const keys = [];
      for (let i = 0; i < store.length; i++) {
        const k = store.key(i);
        if (k && k.startsWith("qadam.")) keys.push(k);
      }
      keys.forEach((k) => store.removeItem(k));
      removed += keys.length;
    } catch {
      /* storage blocked */
    }
  }
  return removed;
}
