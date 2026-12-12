import { isPlainObject, uid, deepClone } from './utils.js';
import { walk } from './tree.js';

/**
 * Page / template schema, normalization and validation.
 *
 * Page document:
 *   { id, name, slug?, template?, version, theme, settings: {...}, data: {...}, elements: Node[] }
 * Node:
 *   { id, type, label?, hidden?, locked?, content: {}, styles: {}, advanced: {}, children?: Node[] }
 */

export const PAGE_SCHEMA_VERSION = 1;

export const DEFAULT_PAGE_SETTINGS = {
  layout: 'full-width',
  background: '',
  textColor: '',
  maxWidth: '',
  tokens: {},
  seo: { title: '', description: '', ogImage: '' },
  showGlobalHeader: true,
  showGlobalFooter: true,
};

/** Converts a loose node (e.g. `{ component: 'HeroSection', props: {...} }`) into canonical form. */
export function normalizeNode(raw, registry) {
  if (!isPlainObject(raw)) return raw;
  const type = raw.type && registry?.resolve(raw.type) ? registry.resolve(raw.type).id : registry?.resolve(raw.component)?.id || raw.type;
  const def = registry?.resolve(type);
  const node = {
    ...raw,
    id: raw.id || uid(type || 'el'),
    type,
    content: { ...(raw.content || {}) },
    styles: { ...(raw.styles || {}) },
    advanced: { ...(raw.advanced || {}) },
  };
  delete node.component;
  // `props` and `settings` are accepted as loose inputs and sorted into buckets by control.
  for (const loose of [raw.props, raw.settings]) {
    if (!isPlainObject(loose)) continue;
    for (const [key, value] of Object.entries(loose)) {
      const control = def?.flatControls.find((c) => c.key === key);
      node[control ? control.bucket : 'content'][key] = value;
    }
  }
  delete node.props;
  delete node.settings;
  if (Array.isArray(raw.children)) node.children = raw.children.map((c) => normalizeNode(c, registry));
  else if (def?.isContainer) node.children = [];
  return node;
}

/** Fills defaults and converts the `sections` template format into `elements`. */
export function normalizePage(input, registry) {
  if (!isPlainObject(input)) throw new Error('Page configuration must be an object');
  const page = deepClone(input);
  const elements = page.elements || page.sections || [];
  delete page.sections;
  const settings = { ...DEFAULT_PAGE_SETTINGS, ...(page.settings || {}) };
  if (page.layout && !input.settings?.layout) settings.layout = page.layout;
  settings.seo = { ...DEFAULT_PAGE_SETTINGS.seo, ...(page.settings?.seo || {}) };
  delete page.layout;
  return {
    id: page.id || uid('page'),
    name: page.name || 'Untitled page',
    template: page.template || 'custom',
    version: page.version || PAGE_SCHEMA_VERSION,
    theme: page.theme || 'light',
    data: page.data || {},
    ...page,
    settings,
    elements: Array.isArray(elements) ? elements.map((n) => normalizeNode(n, registry)) : elements,
  };
}

/**
 * Validates a page document. Unknown widgets are warnings (they render as a
 * fallback), structural problems are errors.
 * @returns {{ valid: boolean, errors: string[], warnings: string[] }}
 */
export function validatePage(page, registry, { strictProps = false } = {}) {
  const errors = [];
  const warnings = [];
  if (!isPlainObject(page)) return { valid: false, errors: ['Page must be an object'], warnings };
  if (!page.id || typeof page.id !== 'string') errors.push('Page needs a string "id"');
  if (!page.name || typeof page.name !== 'string') errors.push('Page needs a string "name"');
  if (!Array.isArray(page.elements)) {
    errors.push('Page "elements" must be an array');
    return { valid: false, errors, warnings };
  }
  if (page.settings != null && !isPlainObject(page.settings)) errors.push('Page "settings" must be an object');

  const ids = new Set();
  const visit = (nodes, parent, path) => {
    nodes.forEach((node, index) => {
      const where = `${path}[${index}]`;
      if (!isPlainObject(node)) {
        errors.push(`${where}: element must be an object`);
        return;
      }
      if (!node.id || typeof node.id !== 'string') errors.push(`${where}: element needs a string "id"`);
      else if (ids.has(node.id)) errors.push(`${where}: duplicate element id "${node.id}"`);
      else ids.add(node.id);
      if (!node.type || typeof node.type !== 'string') {
        errors.push(`${where}: element needs a "type"`);
        return;
      }
      for (const bucket of ['content', 'styles', 'advanced']) {
        if (node[bucket] != null && !isPlainObject(node[bucket])) errors.push(`${where}: "${bucket}" must be an object`);
      }
      const def = registry?.resolve(node.type);
      if (!def) {
        warnings.push(`${where}: unknown widget "${node.type}" will render as a placeholder`);
      } else {
        if (!registry.canAccept(parent?.type ?? null, node.type) && registry.resolve(parent?.type ?? '') !== undefined) {
          errors.push(`${where}: "${node.type}" cannot be placed inside "${parent.type}"`);
        } else if (!parent && !registry.canAccept(null, node.type)) {
          errors.push(`${where}: "${node.type}" cannot be placed at the page root`);
        }
        if (node.children && !def.isContainer) errors.push(`${where}: "${node.type}" cannot contain child elements`);
        for (const err of registry.validateProps(node)) {
          (strictProps ? errors : warnings).push(`${where} (${node.type}).${err.key}: ${err.message}`);
        }
      }
      if (node.children != null && !Array.isArray(node.children)) errors.push(`${where}: "children" must be an array`);
      else if (node.children) visit(node.children, node, `${where}.children`);
    });
  };
  visit(page.elements, null, 'elements');
  return { valid: errors.length === 0, errors, warnings };
}

export function validateTemplate(template, registry) {
  const errors = [];
  if (!isPlainObject(template)) return { valid: false, errors: ['Template must be an object'], warnings: [] };
  if (!template.id || typeof template.id !== 'string') errors.push('Template needs a string "id"');
  if (!template.name) errors.push('Template needs a "name"');
  if (!isPlainObject(template.page)) errors.push('Template needs a "page" object');
  if (errors.length) return { valid: false, errors, warnings: [] };
  const result = validatePage({ id: template.id, name: template.name, ...template.page }, registry);
  return { ...result, errors: [...errors, ...result.errors] };
}

/** Throws a readable error when the page is invalid. */
export function assertValidPage(page, registry) {
  const result = validatePage(page, registry);
  if (!result.valid) throw new Error(`Invalid page configuration:\n- ${result.errors.join('\n- ')}`);
  return result;
}

export function listNodeIds(elements) {
  const ids = [];
  walk(elements, (n) => {
    ids.push(n.id);
  });
  return ids;
}

export const ConfigValidator = { normalizePage, normalizeNode, validatePage, validateTemplate, assertValidPage };
