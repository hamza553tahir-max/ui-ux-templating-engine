import { Registry } from './Registry.js';
import { normalizePage, validateTemplate } from './ConfigValidator.js';
import { cloneWithNewIds } from './tree.js';
import { deepClone, isPlainObject, uid } from './utils.js';

/**
 * Template registry with categories, versions and duplication.
 *
 * Template shape:
 *   { id, name, category, description, version, theme, tokens?, tags?, data?, page: { settings, elements } }
 * The "sections" shorthand ({ id, name, layout, theme, sections: [...] }) is accepted too.
 */
export function normalizeTemplate(input, registry) {
  if (!isPlainObject(input)) throw new Error('Template must be an object');
  const { page: rawPage, sections, elements, settings, layout, ...meta } = input;
  const { data } = meta;
  const page = normalizePage(
    {
      id: meta.id,
      name: meta.name,
      theme: meta.theme,
      layout,
      ...(settings ? { settings } : {}),
      ...(data ? { data } : {}),
      ...(elements ? { elements } : {}),
      ...(rawPage || {}),
      ...(sections ? { sections } : {}),
    },
    registry,
  );
  return {
    category: 'general',
    description: '',
    version: 1,
    tags: [],
    data: page.data || {},
    ...meta,
    theme: meta.theme || page.theme || 'light',
    page: { settings: page.settings, elements: page.elements, data: page.data },
  };
}

class TemplateRegistryClass extends Registry {
  constructor() {
    super('TemplateRegistry');
    this.versions = new Map();
    this.componentRegistry = null;
  }

  /** Lets the registry validate against registered widgets. */
  useComponents(componentRegistry) {
    this.componentRegistry = componentRegistry;
    return this;
  }

  register(input, { validate = true } = {}) {
    const template = normalizeTemplate(input, this.componentRegistry);
    if (validate) {
      const result = validateTemplate(template, this.componentRegistry);
      if (!result.valid) throw new Error(`Template "${template.id}" is invalid:\n- ${result.errors.join('\n- ')}`);
    }
    const history = (this.versions.get(template.id) || []).filter((t) => t.version !== template.version);
    history.push(template);
    history.sort((a, b) => Number(a.version) - Number(b.version));
    this.versions.set(template.id, history);
    super.register(template.id, history[history.length - 1]);
    return template;
  }

  unregister(id) {
    this.versions.delete(id);
    return super.unregister(id);
  }

  /** Latest version, or a specific one. */
  get(id, version) {
    if (version == null) return super.get(id);
    return (this.versions.get(id) || []).find((t) => String(t.version) === String(version));
  }

  listVersions(id) {
    return (this.versions.get(id) || []).map((t) => t.version);
  }

  /** Registers a new version derived from the latest one. */
  createVersion(id, changes = {}) {
    const current = this.get(id);
    if (!current) throw new Error(`Template "${id}" not found`);
    return this.register({ ...deepClone(current), ...changes, version: Number(current.version) + 1 });
  }

  duplicate(id, { id: newId, name } = {}) {
    const source = this.get(id);
    if (!source) throw new Error(`Template "${id}" not found`);
    const copy = deepClone(source);
    copy.id = newId || uid(`${id}-copy`);
    copy.name = name || `${source.name} (copy)`;
    copy.version = 1;
    copy.builtIn = false;
    copy.page.elements = copy.page.elements.map(cloneWithNewIds);
    return this.register(copy);
  }

  categories() {
    return [...new Set(this.list().map((t) => t.category))];
  }

  byCategory(category) {
    return this.list().filter((t) => t.category === category);
  }

  /** Builds a fresh page document from a template (new ids, so pages never share nodes). */
  createPage(id, { name, pageId } = {}) {
    const t = this.get(id);
    if (!t) throw new Error(`Template "${id}" not found`);
    return normalizePage(
      {
        id: pageId || uid('page'),
        name: name || t.name,
        template: t.id,
        theme: t.theme,
        data: deepClone(t.page.data || t.data || {}),
        settings: { ...deepClone(t.page.settings), tokens: { ...(t.tokens || {}), ...(t.page.settings?.tokens || {}) } },
        elements: t.page.elements.map(cloneWithNewIds),
      },
      this.componentRegistry,
    );
  }

  exportTemplate(id) {
    const t = this.get(id);
    if (!t) throw new Error(`Template "${id}" not found`);
    return JSON.stringify({ kind: 'te-template', schema: 1, template: t }, null, 2);
  }

  importTemplate(json) {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    const template = parsed?.kind === 'te-template' ? parsed.template : parsed;
    return this.register({ ...template, builtIn: false });
  }
}

export const TemplateRegistry = new TemplateRegistryClass();
