import { resolveValue, isResponsiveValue, CSS_LAYERS, DEVICE_RANGES, queryPrelude } from './ResponsiveEngine.js';
import { walk } from './tree.js';
import { tokensToCssVars } from './ThemeEngine.js';

/**
 * Compiles node style settings into scoped CSS.
 *
 * Every node renders with the class `te-n-<id>`; every rule produced here is scoped to
 * `.te-page .te-n-<id>` so a node's styles never leak into other elements. Controls opt
 * in to CSS output with a `css` descriptor:
 *
 *   fontSize: { type: 'dimension', responsive: true,
 *               css: { property: 'font-size', selector: '& .te-heading', format: v => v } }
 */

const isEmpty = (v) => v === undefined || v === null || v === '';

export function nodeSelector(id) {
  return `.te-page .te-n-${cssEscapeId(id)}`;
}

export function cssEscapeId(id) {
  return String(id).replace(/[^a-zA-Z0-9_-]/g, '_');
}

/** All values for a node (content, styles and advanced merged) with defaults applied. */
export function getNodeValues(node, def) {
  const values = {};
  for (const control of def?.flatControls || []) {
    const v = node?.[control.bucket]?.[control.key];
    values[control.key] = isEmpty(v) ? control.defaultValue : v;
  }
  return values;
}

function formatValue(control, value, values) {
  const { css } = control;
  let out = value;
  if (typeof css.format === 'function') out = css.format(value, values);
  else if (typeof value === 'number' && css.unit) out = `${value}${css.unit}`;
  if (isEmpty(out)) return undefined;
  return String(out);
}

function expandSelector(selector, base, state) {
  const target = state ? `${base}:${state}` : base;
  return (selector || '&')
    .split(',')
    .map((part) => (part.includes('&') ? part.trim().replace(/&/g, target) : `${target} ${part.trim()}`))
    .join(', ');
}

/** Collects declarations for one node: [{ prelude, selector, decl }]. */
export function nodeRules(node, def, { mode = 'media', editor = false } = {}) {
  if (!def) return [];
  const base = nodeSelector(node.id);
  const values = getNodeValues(node, def);
  const rules = [];
  const push = (prelude, selector, decl) => rules.push({ prelude, selector, decl });

  for (const control of def.flatControls) {
    const { css } = control;
    if (!css || !css.property) continue;
    if (css.when && !css.when(values)) continue;
    const raw = values[control.key];
    if (isEmpty(raw) && !css.always) continue;
    const properties = Array.isArray(css.property) ? css.property : [css.property];
    const selector = expandSelector(css.selector, base, css.state);

    if (!isResponsiveValue(raw)) {
      const out = formatValue(control, raw, values);
      if (out !== undefined) properties.forEach((p) => push(null, selector, `${p}: ${out}`));
      continue;
    }

    const perDevice = Object.fromEntries(CSS_LAYERS.map(({ device }) => [device, resolveValue(raw, device)]));
    const ranged = isEmpty(perDevice.desktop);
    if (ranged) {
      for (const [device, range] of Object.entries(DEVICE_RANGES)) {
        const v = perDevice[device];
        if (isEmpty(v)) continue;
        const out = formatValue(control, v, values);
        if (out !== undefined) properties.forEach((p) => push(queryPrelude(range, mode), selector, `${p}: ${out}`));
      }
      continue;
    }
    let previous;
    for (const { device, min } of CSS_LAYERS) {
      const v = perDevice[device];
      if (isEmpty(v) || v === previous) continue;
      previous = v;
      const out = formatValue(control, v, values);
      if (out === undefined) continue;
      properties.forEach((p) => push(min ? queryPrelude({ min }, mode) : null, selector, `${p}: ${out}`));
    }
  }

  // Element-scoped design token overrides become CSS custom properties on the element.
  if (values.tokenOverrides) {
    let tokens = values.tokenOverrides;
    if (typeof tokens === 'string') {
      try {
        tokens = JSON.parse(tokens);
      } catch {
        tokens = null;
      }
    }
    if (tokens && typeof tokens === 'object') {
      for (const [k, v] of Object.entries(tokensToCssVars(tokens))) push(null, base, `${k}: ${v}`);
    }
  }

  const hidden = { desktop: values.hideOnDesktop, tablet: values.hideOnTablet, mobile: values.hideOnMobile };
  for (const [device, isHidden] of Object.entries(hidden)) {
    if (!isHidden) continue;
    const prelude = queryPrelude(DEVICE_RANGES[device], mode);
    if (editor) {
      push(prelude, base, 'opacity: 0.35');
      push(prelude, base, 'outline: 1px dashed var(--ed-accent, #6366f1)');
    } else push(prelude, base, 'display: none !important');
  }
  return rules;
}

export function serializeRules(rules) {
  const groups = new Map();
  for (const { prelude, selector, decl } of rules) {
    const key = prelude || '';
    if (!groups.has(key)) groups.set(key, new Map());
    const selectors = groups.get(key);
    if (!selectors.has(selector)) selectors.set(selector, []);
    selectors.get(selector).push(decl);
  }
  const ordered = [...groups.keys()].sort((a, b) => order(a) - order(b));
  const chunks = [];
  for (const prelude of ordered) {
    const body = [...groups.get(prelude)].map(([sel, decls]) => `${sel}{${decls.join(';')}}`).join('\n');
    chunks.push(prelude ? `${prelude}{\n${body}\n}` : body);
  }
  return chunks.join('\n');
}

// Mobile-first: base rules first, then ascending min-width, ranged rules last.
function order(prelude) {
  if (!prelude) return 0;
  if (prelude.includes('max-width')) return 100000;
  const m = prelude.match(/min-width: (\d+)px/);
  return m ? Number(m[1]) : 50000;
}

function customCss(node, def) {
  const values = getNodeValues(node, def);
  if (!values.customCss) return '';
  return String(values.customCss).replace(/\bselector\b/g, nodeSelector(node.id)).replace(/<\/?style/gi, '');
}

/** CSS for a whole element tree. `resolveDef(type)` returns the widget definition. */
export function generatePageCss(elements, resolveDef, options = {}) {
  const rules = [];
  const custom = [];
  const seen = new Set();
  walk(elements, (node) => {
    if (seen.has(node.id)) return true;
    seen.add(node.id);
    const def = resolveDef(node.type);
    rules.push(...nodeRules(node, def, options));
    const extra = customCss(node, def);
    if (extra) custom.push(extra);
    return true;
  });
  return [serializeRules(rules), ...custom].filter(Boolean).join('\n');
}
