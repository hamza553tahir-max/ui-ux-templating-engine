import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ComponentRegistry } from '../engine/ComponentRegistry.js';
import { PageRenderer } from '../engine/TemplateRenderer.jsx';
import { normalizePage } from '../engine/ConfigValidator.js';
import { Icon } from '../widgets/Icon.jsx';
import { useSiteStore } from '../editor/store/siteStore.js';

const fmt = (v) => (v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v).slice(0, 60) + (JSON.stringify(v).length > 60 ? '…' : '') : String(v));

/**
 * Component documentation generated from the widget registry (the role Storybook
 * would play): description, nesting rules, every control, and a live preview.
 */
export function WidgetDocs() {
  const { id } = useParams();
  const prefs = useSiteStore((s) => s.prefs);
  const groups = useMemo(() => ComponentRegistry.byCategory(), []);
  const def = ComponentRegistry.resolve(id) || groups[0].widgets[0];
  const [theme, setTheme] = useState('light');
  const page = useMemo(() => {
    const node = ComponentRegistry.createNode(def.id);
    const wrap = def.allowedParents.includes('*') || def.allowedParents.includes('root') ? node : ComponentRegistry.createNode(def.allowedParents[0], { children: [node] });
    return normalizePage({ id: 'docs', name: def.name, theme, elements: [wrap.type === 'container' || def.category === 'content' || wrap !== node ? wrap : ComponentRegistry.createNode('container', { children: [wrap] })] }, ComponentRegistry);
  }, [def, theme]);

  return (
    <div className={`ed-root ed-theme-${prefs.editorTheme} docs`}>
      <aside className="docs__nav" aria-label="Widgets">
        <Link to="/" className="ed-brand">
          <span className="ed-brand__mark" />
          <span className="ed-brand__name">Widget docs</span>
        </Link>
        {groups.map((g) => (
          <div key={g.id}>
            <p className="ed-group__title">{g.label}</p>
            <ul>
              {g.widgets.map((w) => (
                <li key={w.id}>
                  <Link to={`/docs/widgets/${w.id}`} className={w.id === def.id ? 'is-active' : ''} aria-current={w.id === def.id ? 'page' : undefined}>
                    <Icon name={w.icon} size={14} /> {w.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </aside>
      <main className="docs__main">
        <header className="docs__head">
          <h1>
            <Icon name={def.icon} size={22} /> {def.name}
          </h1>
          <p className="ed-muted">{def.description}</p>
          <p className="ed-small">
            <code>id: {def.id}</code> · version {def.version} · category {def.category}
            {def.aliases?.length ? ` · aliases: ${def.aliases.join(', ')}` : ''}
          </p>
          {def.docs && <p>{def.docs}</p>}
          <p className="ed-small">
            <strong>Allowed parents:</strong> {def.allowedParents.join(', ')} · <strong>Children:</strong> {def.isContainer ? def.allowedChildren.join(', ') : 'none (leaf widget)'}
          </p>
        </header>
        <section className="docs__preview">
          <div className="docs__preview-bar">
            <strong>Live preview (default props)</strong>
            <select className="ed-input ed-input--sm" value={theme} onChange={(e) => setTheme(e.target.value)} aria-label="Preview theme">
              {['light', 'dark', 'corporate', 'minimal', 'luxury'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="docs__canvas">
            <PageRenderer page={page} cssMode="container" />
          </div>
        </section>
        <section>
          <h2>Controls</h2>
          <div className="dash__table-wrap">
            <table className="dash__table">
              <thead>
                <tr>
                  <th>Key</th>
                  <th>Label</th>
                  <th>Type</th>
                  <th>Tab</th>
                  <th>Responsive</th>
                  <th>Default</th>
                </tr>
              </thead>
              <tbody>
                {def.flatControls
                  .filter((c) => !c.common)
                  .map((c) => (
                    <tr key={`${c.bucket}.${c.key}`}>
                      <td>
                        <code>{c.key}</code>
                      </td>
                      <td>{c.label}</td>
                      <td>{c.type}</td>
                      <td>{c.tab}</td>
                      <td>{c.responsive ? 'yes' : ''}</td>
                      <td>
                        <code>{fmt(c.defaultValue)}</code>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
          <p className="ed-muted ed-small">Plus shared style groups: {def.commonGroups.join(', ')}.</p>
        </section>
      </main>
    </div>
  );
}
