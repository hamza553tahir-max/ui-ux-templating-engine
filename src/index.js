/**
 * Public API of the templating engine.
 *
 *   import { setupEngine, TemplateEngine } from 'ui-ux-templating-engine';
 *   setupEngine();
 *   root.render(TemplateEngine.render({ template: 'corporate-business', theme: 'corporate' }));
 */
export { setupEngine } from './setup.js';
export { TemplateEngine, buildNode, resolvePage } from './engine/TemplateEngine.js';
export { PageRenderer, TemplateRenderer, RenderNode } from './engine/TemplateRenderer.jsx';
export { ComponentRegistry, WidgetRegistry, CATEGORIES } from './engine/ComponentRegistry.js';
export { TemplateRegistry } from './engine/TemplateRegistry.js';
export { ThemeRegistry, ThemeEngine, tokensToCssVars } from './engine/ThemeEngine.js';
export { ControlRegistry } from './engine/ControlRegistry.js';
export { LayoutEngine, LAYOUT_STRUCTURES, PAGE_LAYOUTS } from './engine/LayoutEngine.js';
export * as ResponsiveEngine from './engine/ResponsiveEngine.js';
export { ConfigValidator, validatePage, normalizePage } from './engine/ConfigValidator.js';
export { generatePageCss } from './engine/StyleEngine.js';
export { renderPageToHtml } from './engine/HtmlExporter.js';
export { Editable } from './engine/Editable.jsx';
export { useRenderContext, useIsEditor } from './engine/RenderContext.js';
export * as tree from './engine/tree.js';
export { COMMON_GROUPS } from './controls/commonControls.js';
export { Icon, ICON_NAMES } from './widgets/Icon.jsx';
