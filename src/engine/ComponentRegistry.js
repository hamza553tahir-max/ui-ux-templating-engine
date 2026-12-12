import { Registry } from './Registry.js';
import { COMMON_GROUPS, DEFAULT_COMMON_GROUPS } from '../controls/commonControls.js';
import { uid, deepClone, isPlainObject } from './utils.js';
import { isResponsiveValue, ALL_DEVICES } from './ResponsiveEngine.js';

/**
 * The component (widget) registry. One definition drives three things:
 *   1. rendering (`component`) in both the editor canvas and production output,
 *   2. the editor's properties panel (generated from `controls`),
 *   3. validation and nesting rules (`allowedParents` / `allowedChildren`).
 */

const TAB_BUCKET = { content: 'content', style: 'styles', advanced: 'advanced', responsive: 'advanced' };
export const TABS = ['content', 'style', 'advanced', 'responsive'];

export const CATEGORIES = [
  { id: 'basic', label: 'Basic Elements' },
  { id: 'layout', label: 'Layout Elements' },
  { id: 'typography', label: 'Typography' },
  { id: 'media', label: 'Media' },
  { id: 'buttons', label: 'Buttons and Links' },
  { id: 'forms', label: 'Forms' },
  { id: 'navigation', label: 'Navigation' },
  { id: 'content', label: 'Content Blocks' },
  { id: 'interactive', label: 'Interactive Elements' },
  { id: 'data', label: 'Data Display' },
  { id: 'advanced', label: 'Advanced Elements' },
];

function normalizeControl(key, control, tab, group) {
  let { type = 'text', responsive = false } = control;
  if (type.startsWith('responsive-')) {
    type = type.slice('responsive-'.length);
    responsive = true;
  }
  const options = control.options?.map((o) => (isPlainObject(o) ? o : { label: o === '' ? 'Default' : String(o), value: o }));
  return {
    label: key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    ...control,
    key,
    type,
    responsive,
    options,
    tab,
    bucket: TAB_BUCKET[tab],
    group: control.group || group,
    defaultValue: control.defaultValue ?? control.default,
  };
}

export function normalizeWidget(definition) {
  if (!definition || typeof definition !== 'object') throw new Error('Widget definition must be an object');
  const { id, name, component } = definition;
  if (!id || typeof id !== 'string') throw new Error('Widget definition needs a string id');
  if (!name) throw new Error(`Widget "${id}" needs a name`);
  if (typeof component !== 'function' && typeof component !== 'object') {
    throw new Error(`Widget "${id}" needs a React component`);
  }

  const controls = definition.controls || {};
  const flatControls = [];
  for (const tab of TABS) {
    for (const [key, control] of Object.entries(controls[tab] || {})) {
      const group = tab === 'content' ? 'Content' : tab === 'style' ? name : 'Widget';
      flatControls.push(normalizeControl(key, control, tab, group));
    }
  }
  const commonGroups = definition.commonGroups ?? DEFAULT_COMMON_GROUPS;
  for (const groupId of commonGroups) {
    const group = COMMON_GROUPS[groupId];
    if (!group) continue;
    for (const [key, control] of Object.entries(group.controls)) {
      const own = flatControls.findIndex((c) => c.key === key && c.bucket === TAB_BUCKET[group.tab]);
      if (own >= 0) {
        // A widget may redeclare a shared control (e.g. its own fontSize default); it keeps
        // the shared CSS mapping and units unless it brings its own.
        const mine = flatControls[own];
        if (!mine.css && control.css) flatControls[own] = { ...mine, css: control.css, units: mine.units || control.units };
        continue;
      }
      flatControls.push({ ...normalizeControl(key, control, group.tab, group.label), common: groupId });
    }
  }

  // Per-widget defaults for shared controls (e.g. defaults: { advanced: { padding: '24px' } })
  // become the control's default value, so they apply at render time too.
  for (const [bucket, values] of Object.entries(definition.defaults || {})) {
    for (const [key, value] of Object.entries(values || {})) {
      const index = flatControls.findIndex((c) => c.key === key && c.bucket === bucket);
      if (index >= 0) flatControls[index] = { ...flatControls[index], defaultValue: value };
    }
  }

  // `defaultProps` (plain values, no control definitions) set defaults for matching
  // controls; unknown keys become simple content controls so they stay editable.
  for (const [key, value] of Object.entries(definition.defaultProps || {})) {
    const index = flatControls.findIndex((c) => c.key === key);
    if (index >= 0) {
      flatControls[index] = { ...flatControls[index], defaultValue: value };
      continue;
    }
    const type = typeof value === 'boolean' ? 'toggle' : typeof value === 'number' ? 'number' : typeof value === 'string' ? 'text' : 'code';
    flatControls.push(normalizeControl(key, { type, defaultValue: value, ...(type === 'code' ? { language: 'json' } : {}) }, 'content', 'Content'));
  }

  const allowedChildren = definition.allowedChildren ?? null;
  return {
    category: 'basic',
    icon: 'Box',
    description: '',
    version: '1.0.0',
    docs: '',
    aliases: [],
    hidden: false,
    inline: [],
    ...definition,
    allowedParents: definition.allowedParents ?? ['*'],
    allowedChildren,
    isContainer: Array.isArray(allowedChildren),
    commonGroups,
    flatControls,
  };
}

class ComponentRegistryClass extends Registry {
  constructor() {
    super('ComponentRegistry');
    this.aliasIndex = new Map();
  }

  /** Register a widget definition. Returns the normalized definition. */
  register(definition) {
    const def = normalizeWidget(definition);
    super.register(def.id, def);
    for (const alias of [def.name, ...(def.aliases || [])]) this.aliasIndex.set(String(alias).toLowerCase(), def.id);
    return def;
  }

  unregister(id) {
    for (const [alias, target] of this.aliasIndex) if (target === id) this.aliasIndex.delete(alias);
    return super.unregister(id);
  }

  /** Looks up by id, or by alias / component name (e.g. "HeroSection"). */
  resolve(idOrAlias) {
    if (!idOrAlias) return undefined;
    return this.get(idOrAlias) || this.get(this.aliasIndex.get(String(idOrAlias).toLowerCase()));
  }

  byCategory() {
    const groups = CATEGORIES.map((c) => ({ ...c, widgets: [] }));
    for (const def of this.list()) {
      if (def.hidden) continue;
      let group = groups.find((g) => g.id === def.category);
      if (!group) {
        group = { id: def.category, label: def.category, widgets: [] };
        groups.push(group);
      }
      group.widgets.push(def);
    }
    return groups.filter((g) => g.widgets.length);
  }

  /** Default values for one bucket (content, styles, advanced). */
  defaults(type, bucket) {
    const def = this.resolve(type);
    if (!def) return {};
    const out = {};
    for (const control of def.flatControls) {
      if (control.bucket === bucket && control.defaultValue !== undefined) out[control.key] = deepClone(control.defaultValue);
    }
    // Per-widget defaults for shared controls, e.g. defaults: { advanced: { padding: '24px' } }
    Object.assign(out, deepClone(def.defaults?.[bucket] || {}));
    return out;
  }

  /** Creates a new node for the widget, with defaults filled in. */
  createNode(type, overrides = {}) {
    const def = this.resolve(type);
    if (!def) throw new Error(`Unknown widget "${type}"`);
    const node = {
      id: uid(def.id),
      type: def.id,
      content: { ...this.defaults(def.id, 'content'), ...(overrides.content || {}) },
      styles: { ...this.defaults(def.id, 'styles'), ...(overrides.styles || {}) },
      advanced: { ...this.defaults(def.id, 'advanced'), ...(overrides.advanced || {}) },
    };
    if (overrides.label) node.label = overrides.label;
    if (def.isContainer) {
      node.children = overrides.children || (def.defaultChildren ? def.defaultChildren((t, o) => this.createNode(t, o)) : []);
    }
    return node;
  }

  /** Nesting rule check. `parentType` null means the page root. */
  canAccept(parentType, childType) {
    const child = this.resolve(childType);
    if (!child) return false;
    const parentKey = parentType == null ? 'root' : parentType;
    const parentOk = child.allowedParents.includes('*') || child.allowedParents.includes(parentKey);
    if (parentType == null) return parentOk && !child.allowedParents.includes('!root');
    const parent = this.resolve(parentType);
    if (!parent || !parent.isContainer) return false;
    const childOk = parent.allowedChildren.includes('*') || parent.allowedChildren.includes(child.id);
    return parentOk && childOk;
  }

  /** Validates a node's values against the widget's controls. Returns a list of errors. */
  validateProps(node) {
    const def = this.resolve(node?.type);
    if (!def) return [{ key: 'type', message: `Unknown widget "${node?.type}"` }];
    const errors = [];
    for (const control of def.flatControls) {
      const value = node[control.bucket]?.[control.key];
      if (value === undefined || value === null || value === '') {
        if (control.required) errors.push({ key: control.key, message: `${control.label} is required` });
        continue;
      }
      const values = isResponsiveValue(value) && control.responsive ? Object.values(value) : [value];
      if (isResponsiveValue(value) && !control.responsive) {
        errors.push({ key: control.key, message: `${control.label} does not support per-device values` });
        continue;
      }
      for (const v of values) {
        const message = checkType(control, v);
        if (message) errors.push({ key: control.key, message });
      }
      if (typeof control.validate === 'function') {
        const message = control.validate(value, node);
        if (message) errors.push({ key: control.key, message });
      }
    }
    if (typeof def.validate === 'function') {
      for (const message of [].concat(def.validate(node) || [])) errors.push({ key: '*', message });
    }
    return errors;
  }
}

function checkType(control, v) {
  if (v === '' || v == null) return null;
  switch (control.type) {
    case 'number':
    case 'slider':
      if (typeof v !== 'number' || Number.isNaN(v)) return `${control.label} must be a number`;
      if (control.min != null && v < control.min) return `${control.label} must be at least ${control.min}`;
      if (control.max != null && v > control.max) return `${control.label} must be at most ${control.max}`;
      return null;
    case 'toggle':
      return typeof v === 'boolean' ? null : `${control.label} must be true or false`;
    case 'select':
      if (control.options && !control.allowCustom && !control.options.some((o) => String(o.value) === String(v))) {
        return `${control.label} must be one of: ${control.options.map((o) => o.value).filter(Boolean).join(', ')}`;
      }
      return null;
    case 'repeater':
      return Array.isArray(v) ? null : `${control.label} must be a list`;
    case 'text':
    case 'textarea':
    case 'code':
      return typeof v === 'string' || typeof v === 'object' ? null : `${control.label} must be text`;
    case 'url':
      return typeof v === 'string' || typeof v === 'number' ? null : `${control.label} must be text`;
    default:
      return null;
  }
}

export const ComponentRegistry = new ComponentRegistryClass();
/** Alias: in the visual builder, components are called widgets. */
export const WidgetRegistry = ComponentRegistry;
export { ALL_DEVICES };
