import { createElement } from 'react';
import { ComponentRegistry } from './ComponentRegistry.js';
import { TemplateRegistry } from './TemplateRegistry.js';
import { ThemeRegistry } from './ThemeEngine.js';
import { ControlRegistry } from './ControlRegistry.js';
import { LayoutEngine } from './LayoutEngine.js';
import { PageRenderer } from './TemplateRenderer.jsx';
import { normalizePage, validatePage } from './ConfigValidator.js';
import { renderPageToHtml } from './HtmlExporter.js';
import { updateNode } from './tree.js';
import { deepMerge, setPath } from './utils.js';

TemplateRegistry.useComponents(ComponentRegistry);

/** Builds a full node (ids + defaults) from a loose spec `{ type, content, styles, children }`. */
export function buildNode(spec, registry = ComponentRegistry) {
  return registry.createNode(spec.type, {
    ...spec,
    children: spec.children ? spec.children.map((c) => buildNode(c, registry)) : undefined,
  });
}

/**
 * Resolves render options into a validated page document.
 * Accepts `{ template: 'id' }`, `{ page: {...} }` or an inline template config.
 */
export function resolvePage({ template, page, theme, data, tokens, name } = {}) {
  let doc;
  if (page) doc = normalizePage(page, ComponentRegistry);
  else if (typeof template === 'string') doc = TemplateRegistry.createPage(template, { name });
  else if (template && typeof template === 'object') doc = normalizePage(template, ComponentRegistry);
  else throw new Error('TemplateEngine.render needs a `template` id, a template object or a `page`');
  if (theme) doc.theme = theme;
  if (data) doc.data = { ...(doc.data || {}), ...data };
  if (tokens) doc.settings = { ...doc.settings, tokens: deepMerge(doc.settings.tokens || {}, tokens) };
  const result = validatePage(doc, ComponentRegistry);
  if (!result.valid) {
    const error = new Error(`Invalid page configuration:\n- ${result.errors.join('\n- ')}`);
    error.validation = result;
    throw error;
  }
  return doc;
}

/**
 * Developer-facing facade.
 *
 *   const element = TemplateEngine.render({ template: 'corporate-business', theme: 'corporate', data: { title: 'My Website' } });
 *   createRoot(el).render(element);
 */
export const TemplateEngine = {
  components: ComponentRegistry,
  widgets: ComponentRegistry,
  templates: TemplateRegistry,
  themes: ThemeRegistry,
  controls: ControlRegistry,
  layouts: LayoutEngine,

  registerComponent: (def) => ComponentRegistry.register(def),
  registerWidget: (def) => ComponentRegistry.register(def),
  registerTemplate: (template) => TemplateRegistry.register(template),
  registerTheme: (theme) => ThemeRegistry.register(theme),
  registerControl: (type, def) => ControlRegistry.register(type, def),

  createPage: (templateId, options) => TemplateRegistry.createPage(templateId, options),
  resolvePage,
  validate: (page) => validatePage(normalizePage(page, ComponentRegistry), ComponentRegistry),

  /** Returns a React element for the page. */
  render(options = {}) {
    const page = resolvePage(options);
    return createElement(PageRenderer, { page, library: options.library, header: options.header, footer: options.footer });
  },

  /** Returns a full HTML document string for the page. */
  async renderToHTML(options = {}) {
    const page = resolvePage(options);
    return renderPageToHtml(page, options);
  },

  /** Immutable update of one node: `updateConfig(page, 'hero-1', { content: { title: 'Hi' } })`. */
  updateConfig(page, nodeId, patch) {
    return {
      ...page,
      elements: updateNode(page.elements, nodeId, (node) => deepMerge(node, patch)),
    };
  },

  /** Immutable update by path: `setValue(page, 'hero-1', 'content.title', 'Hi')`. */
  setValue(page, nodeId, path, value) {
    return { ...page, elements: updateNode(page.elements, nodeId, (node) => setPath(node, path, value)) };
  },

  getTokens: (themeId, overrides) => ThemeRegistry.resolveTokens(themeId, overrides),
  getCssVars: (themeId, overrides) => ThemeRegistry.cssVars(themeId, overrides),

  exportTemplate: (id) => TemplateRegistry.exportTemplate(id),
  importTemplate: (json) => TemplateRegistry.importTemplate(json),
  exportPage: (page) => JSON.stringify({ kind: 'te-page', schema: 1, page }, null, 2),
  importPage(json) {
    const parsed = typeof json === 'string' ? JSON.parse(json) : json;
    const page = normalizePage(parsed?.kind === 'te-page' ? parsed.page : parsed, ComponentRegistry);
    const result = validatePage(page, ComponentRegistry);
    if (!result.valid) throw new Error(`Invalid page file:\n- ${result.errors.join('\n- ')}`);
    return page;
  },
  buildNode,
};
