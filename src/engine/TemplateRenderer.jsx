import { Component, createElement, useContext, useMemo } from 'react';
import { RenderContext } from './RenderContext.js';
import { ComponentRegistry } from './ComponentRegistry.js';
import { ThemeRegistry } from './ThemeEngine.js';
import { generatePageCss, getNodeValues, cssEscapeId } from './StyleEngine.js';
import { pageLayoutStyle } from './LayoutEngine.js';
import { evaluateCondition } from './expressions.js';
import { getPath, interpolate, cx } from './utils.js';
import { walk } from './tree.js';
import { useBaseStyles } from './baseStyles.js';

/**
 * The template renderer. Reads a page document (JSON) and renders its element tree
 * with the registered widget components. The editor canvas and the production page
 * both go through this renderer; the editor only injects a NodeWrapper via context.
 */

const warned = new Set();
function warnOnce(key, message) {
  if (warned.has(key)) return;
  warned.add(key);
  if (typeof console !== 'undefined') console.warn(`[TemplateEngine] ${message}`);
}

class NodeErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    warnOnce(`err:${this.props.node.id}`, `Widget "${this.props.node.type}" (${this.props.node.id}) failed to render: ${error.message}`);
  }

  componentDidUpdate(prev) {
    if (prev.node !== this.props.node && this.state.error) this.setState({ error: null });
  }

  render() {
    if (this.state.error) {
      return this.props.editor ? (
        <div className="te-widget-error" role="alert">
          {this.props.node.type} failed to render: {this.state.error.message}
        </div>
      ) : null;
    }
    return this.props.children;
  }
}

function MissingWidget({ node, editor }) {
  warnOnce(`missing:${node.type}`, `No widget registered for type "${node.type}". It was skipped.`);
  if (!editor) return null;
  return (
    <div className={`te-node te-n-${cssEscapeId(node.id)} te-missing`} data-node-id={node.id} role="note">
      Unknown element “{node.type}”. Register it with WidgetRegistry.register().
    </div>
  );
}

function contentValues(node, def) {
  const out = {};
  for (const control of def.flatControls) {
    if (control.bucket !== 'content') continue;
    const v = node.content?.[control.key];
    out[control.key] = v === undefined ? control.defaultValue : v;
  }
  // keep unknown content keys (custom data) available to the component
  for (const [k, v] of Object.entries(node.content || {})) if (!(k in out)) out[k] = v;
  return out;
}

function RenderNodeInner({ node, def, scope, repeatIndex }) {
  const ctx = useContext(RenderContext);
  const values = getNodeValues(node, def);
  const content = interpolate(contentValues(node, def), scope);
  const children = def.isContainer
    ? (node.children || []).map((child) => <RenderNode key={child.id} node={child} scope={scope} parent={node} />)
    : null;

  const tag = typeof def.tag === 'function' ? def.tag(content) || 'div' : def.tag || 'div';
  const wrapperProps = {
    className: cx('te-node', `te-n-${cssEscapeId(node.id)}`, `te-w-${def.id}`, typeof def.wrapperClass === 'function' ? def.wrapperClass(content) : def.wrapperClass, values.cssClass),
    id: values.cssId ? interpolate(values.cssId, scope) : undefined,
    'aria-label': values.ariaLabel || undefined,
  };
  const inner = createElement(def.component, { content, node, values, scope, mode: ctx.mode }, children);

  if (ctx.editor) {
    const { NodeWrapper } = ctx.editor;
    return (
      <NodeWrapper node={node} def={def} tag={tag} wrapperProps={wrapperProps} repeatIndex={repeatIndex}>
        {inner}
      </NodeWrapper>
    );
  }
  return createElement(tag, wrapperProps, inner);
}

export function RenderNode({ node, scope = {}, parent = null }) {
  const ctx = useContext(RenderContext);
  const registry = ctx.registry || ComponentRegistry;
  const editor = Boolean(ctx.editor);
  if (!node || typeof node !== 'object') return null;
  if (node.hidden && !editor) return null;

  // Global (reusable) elements render the referenced library node.
  if (node.type === 'global') {
    const ref = ctx.library?.[node.content?.refId];
    if (!ref) {
      warnOnce(`global:${node.content?.refId}`, `Reusable element "${node.content?.refId}" not found.`);
      return editor ? <MissingWidget node={{ ...node, type: `reusable “${node.content?.refId}”` }} editor /> : null;
    }
  }

  const def = registry.resolve(node.type);
  if (!def) return <MissingWidget node={node} editor={editor} />;

  const condition = node.advanced?.condition;
  if (condition && !editor && !evaluateCondition(condition, scope)) return null;

  const repeat = node.repeat;
  if (repeat?.source) {
    const items = getPath(scope, repeat.source);
    if (!Array.isArray(items)) return null;
    const as = repeat.as || 'item';
    return items.map((item, index) => (
      <NodeErrorBoundary key={`${node.id}:${index}`} node={node} editor={editor}>
        <RenderNodeInner node={node} def={def} scope={{ ...scope, [as]: item, index }} parent={parent} repeatIndex={index} />
      </NodeErrorBoundary>
    ));
  }

  return (
    <NodeErrorBoundary node={node} editor={editor}>
      <RenderNodeInner node={node} def={def} scope={scope} parent={parent} />
    </NodeErrorBoundary>
  );
}

/** Includes referenced reusable element trees so their CSS is generated too. */
export function collectStyledNodes(elements, library = {}) {
  const extra = [];
  const seen = new Set();
  const visit = (nodes) =>
    walk(nodes, (node) => {
      if (node.type === 'global' && library[node.content?.refId] && !seen.has(node.content.refId)) {
        seen.add(node.content.refId);
        const refNode = library[node.content.refId].node;
        extra.push(refNode);
        visit([refNode]);
      }
      return true;
    });
  visit(elements);
  return [...elements, ...extra];
}

/**
 * Renders a full page.
 * @param {object} props
 * @param {object} props.page       normalized page document
 * @param {'production'|'editor'} [props.mode]
 * @param {object} [props.data]     content data merged over page.data
 * @param {object} [props.library]  reusable elements keyed by id
 * @param {object} [props.header]   global header node   @param {object} [props.footer] global footer node
 * @param {object} [props.editor]   editor bridge (NodeWrapper, updateContent, ...)
 * @param {'media'|'container'} [props.cssMode] how responsive rules are emitted
 */
export function PageRenderer({
  page,
  mode = 'production',
  data,
  library = {},
  header = null,
  footer = null,
  editor = null,
  registry = ComponentRegistry,
  themes = ThemeRegistry,
  cssMode,
  className,
  style,
}) {
  const resolvedCssMode = cssMode || (editor ? 'container' : 'media');
  useBaseStyles(resolvedCssMode);
  const settings = page?.settings || {};
  const elements = page?.elements || [];
  const globals = useMemo(
    () => [settings.showGlobalHeader !== false && header, settings.showGlobalFooter !== false && footer].filter(Boolean),
    [header, footer, settings.showGlobalHeader, settings.showGlobalFooter],
  );

  const vars = useMemo(() => themes.cssVars(page?.theme, settings.tokens), [themes, page?.theme, settings.tokens]);
  const themeMode = themes.get(page?.theme)?.mode || 'light';
  const css = useMemo(
    () =>
      generatePageCss(collectStyledNodes([...elements, ...globals], library), (t) => registry.resolve(t), {
        mode: resolvedCssMode,
        editor: Boolean(editor),
      }),
    [elements, globals, library, registry, resolvedCssMode, editor],
  );
  const scope = useMemo(() => ({ data: { ...(page?.data || {}), ...(data || {}) }, page: { id: page?.id, name: page?.name } }), [page, data]);
  const ctx = useMemo(() => ({ mode: editor ? 'editor' : mode, registry, editor, library }), [mode, registry, editor, library]);

  if (!page) return null;
  const pageStyle = {
    ...vars,
    background: settings.background || 'var(--te-color-background)',
    color: settings.textColor || 'var(--te-color-text)',
    colorScheme: themeMode,
    ...pageLayoutStyle(settings),
    ...style,
  };
  const productionCtx = editor ? { ...ctx, editor: null, mode: 'production' } : ctx;

  return (
    <RenderContext.Provider value={ctx}>
      <div className={cx('te-page', `te-theme-${page.theme}`, resolvedCssMode === 'container' && 'te-cq', editor && 'te-editing', className)} style={pageStyle} data-theme-mode={themeMode}>
        <style>{css}</style>
        {settings.showGlobalHeader !== false && header && (
          <RenderContext.Provider value={productionCtx}>
            <div className="te-global" data-global="header">
              <RenderNode node={header} scope={scope} />
            </div>
          </RenderContext.Provider>
        )}
        {elements.map((node) => (
          <RenderNode key={node.id} node={node} scope={scope} />
        ))}
        {editor && elements.length === 0 && editor.EmptyState && <editor.EmptyState />}
        {settings.showGlobalFooter !== false && footer && (
          <RenderContext.Provider value={productionCtx}>
            <div className="te-global" data-global="footer">
              <RenderNode node={footer} scope={scope} />
            </div>
          </RenderContext.Provider>
        )}
      </div>
    </RenderContext.Provider>
  );
}

export const TemplateRenderer = PageRenderer;
