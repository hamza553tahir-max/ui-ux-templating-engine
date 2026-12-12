/** Small shared helpers used across the engine. Pure functions only. */

let counter = 0;

/** Generates a short unique id, e.g. `heading-k3x9a2`. */
export function uid(prefix = 'el') {
  counter = (counter + 1) % 1679616;
  const rand = Math.random().toString(36).slice(2, 6);
  return `${prefix}-${rand}${counter.toString(36)}`;
}

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function deepClone(value) {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
}

/** Deep merge of plain objects. Arrays and scalars from `source` replace values in `target`. */
export function deepMerge(target, ...sources) {
  const out = isPlainObject(target) ? { ...target } : {};
  for (const source of sources) {
    if (!isPlainObject(source)) continue;
    for (const [key, value] of Object.entries(source)) {
      if (value === undefined) continue;
      out[key] = isPlainObject(value) && isPlainObject(out[key]) ? deepMerge(out[key], value) : value;
    }
  }
  return out;
}

/** Reads `a.b.0.c` style paths. */
export function getPath(obj, path) {
  if (!path) return obj;
  return String(path)
    .split('.')
    .reduce((acc, key) => (acc == null ? undefined : acc[key]), obj);
}

/** Immutably sets `a.b.0.c` style paths, creating objects/arrays as needed. */
export function setPath(obj, path, value) {
  const keys = String(path).split('.');
  const [head, ...rest] = keys;
  const base = Array.isArray(obj) ? [...obj] : { ...(obj || {}) };
  if (rest.length === 0) {
    if (value === undefined) {
      if (Array.isArray(base)) base.splice(Number(head), 1);
      else delete base[head];
    } else base[head] = value;
    return base;
  }
  const next = base[head] ?? (/^\d+$/.test(rest[0]) ? [] : {});
  base[head] = setPath(next, rest.join('.'), value);
  return base;
}

const TOKEN_RE = /\{\{\s*([\w.$-]+)\s*\}\}/g;

/** Replaces `{{ data.title }}` placeholders using the given scope. Non-strings pass through. */
export function interpolate(value, scope) {
  if (typeof value === 'string') {
    if (!value.includes('{{')) return value;
    return value.replace(TOKEN_RE, (_, path) => {
      const v = getPath(scope, path);
      return v == null ? '' : String(v);
    });
  }
  if (Array.isArray(value)) return value.map((v) => interpolate(v, scope));
  if (isPlainObject(value)) {
    const out = {};
    for (const [k, v] of Object.entries(value)) out[k] = interpolate(v, scope);
    return out;
  }
  return value;
}

export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'page';
}

export function escapeHtml(text) {
  return String(text ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function cx(...parts) {
  return parts.filter(Boolean).join(' ');
}
