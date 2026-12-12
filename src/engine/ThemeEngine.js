import { Registry } from './Registry.js';
import { deepMerge, getPath, isPlainObject } from './utils.js';
import baseTokens from '../design-tokens/base.json';

/**
 * Theme engine. Themes are JSON objects of design tokens that may `extends` another
 * theme. Tokens become CSS custom properties (`--te-color-primary`, ...) applied on the
 * page root, so templates, pages and single nodes can override them by scope.
 */

const PREFIX = {
  colors: 'color',
  'typography.fontFamily': 'font',
  'typography.fontSize': 'text',
  'typography.fontWeight': 'weight',
  'typography.lineHeight': 'leading',
  'typography.letterSpacing': 'tracking',
  spacing: 'space',
  radius: 'radius',
  shadow: 'shadow',
  breakpoints: 'bp',
  container: 'container',
  zIndex: 'z',
  transition: 'duration',
};

const kebab = (s) => String(s).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

/** Flattens a token object into `{ '--te-color-primary': '#...' }`. */
export function tokensToCssVars(tokens) {
  const vars = {};
  const visit = (obj, path) => {
    for (const [key, value] of Object.entries(obj || {})) {
      const full = path ? `${path}.${key}` : key;
      if (isPlainObject(value)) {
        visit(value, full);
        continue;
      }
      const groupPath = path;
      const prefix = PREFIX[groupPath] || kebab(groupPath.replace(/\./g, '-'));
      vars[`--te-${prefix}-${kebab(key)}`] = String(value);
    }
  };
  visit(tokens, '');
  return vars;
}

export function cssVarsToString(vars, selector = ':root') {
  const body = Object.entries(vars)
    .map(([k, v]) => `${k}: ${v};`)
    .join(' ');
  return `${selector} { ${body} }`;
}

export function validateTheme(theme) {
  const errors = [];
  if (!isPlainObject(theme)) return ['Theme must be an object'];
  if (!theme.id || typeof theme.id !== 'string') errors.push('Theme needs a string id');
  if (!theme.name) errors.push('Theme needs a name');
  if (theme.tokens != null && !isPlainObject(theme.tokens)) errors.push('Theme tokens must be an object');
  if (theme.mode && !['light', 'dark'].includes(theme.mode)) errors.push('Theme mode must be "light" or "dark"');
  return errors;
}

class ThemeRegistryClass extends Registry {
  constructor() {
    super('ThemeRegistry');
  }

  register(theme) {
    const errors = validateTheme(theme);
    if (errors.length) throw new Error(`Invalid theme: ${errors.join('; ')}`);
    return super.register(theme.id, { mode: 'light', tokens: {}, ...theme });
  }

  /** Full token set for a theme: base tokens, then the `extends` chain, then the theme. */
  resolveTokens(themeId, overrides) {
    const chain = [];
    const seen = new Set();
    let current = this.get(themeId) || this.get('light');
    while (current && !seen.has(current.id)) {
      seen.add(current.id);
      chain.unshift(current.tokens || {});
      current = current.extends ? this.get(current.extends) : null;
    }
    return deepMerge(baseTokens, ...chain, overrides || {});
  }

  /** CSS custom properties for a theme plus optional token overrides. */
  cssVars(themeId, overrides) {
    return tokensToCssVars(this.resolveTokens(themeId, overrides));
  }

  getToken(themeId, path) {
    return getPath(this.resolveTokens(themeId), path);
  }

  /** Creates (and registers) a custom theme derived from an existing one. */
  createTheme({ id, name, extends: parent = 'light', tokens = {}, mode, description = '' }) {
    const base = this.get(parent);
    return this.register({ id, name, extends: parent, tokens, mode: mode || base?.mode || 'light', description, custom: true });
  }
}

export const ThemeRegistry = new ThemeRegistryClass();
export const ThemeEngine = ThemeRegistry;
export { baseTokens };
