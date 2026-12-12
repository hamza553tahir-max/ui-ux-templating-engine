import { useMemo, useState } from 'react';
import { Search, ChevronDown, Link2, Copy } from 'lucide-react';
import { ComponentRegistry } from '../../engine/ComponentRegistry.js';
import { LAYOUT_STRUCTURES } from '../../engine/LayoutEngine.js';
import { Icon } from '../../widgets/Icon.jsx';
import { useEditorStore } from '../store/editorStore.js';
import { startDrag } from '../dnd.js';

export function StructurePreview({ ratios }) {
  return (
    <span className="ed-structure">
      {ratios.map((r, i) => (
        <span key={i} style={{ flexGrow: r }} />
      ))}
    </span>
  );
}

/** Left panel, mode A: searchable, filterable, draggable element library. */
export function ElementsPanel({ reusables }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const [collapsed, setCollapsed] = useState({});
  const groups = useMemo(() => ComponentRegistry.byCategory(), []);
  const s = useEditorStore.getState;

  const q = query.trim().toLowerCase();
  const match = (def) => !q || `${def.name} ${def.description} ${def.category} ${(def.aliases || []).join(' ')}`.toLowerCase().includes(q);
  const visible = groups
    .filter((g) => category === 'all' || g.id === category)
    .map((g) => ({ ...g, widgets: g.widgets.filter(match) }))
    .filter((g) => g.widgets.length);
  const saved = Object.values(reusables || {}).filter((r) => !q || r.name.toLowerCase().includes(q));
  const structures = LAYOUT_STRUCTURES.filter((st) => !q || st.label.toLowerCase().includes(q) || 'layout structure columns'.includes(q));
  const showStructures = (category === 'all' || category === 'layout') && structures.length > 0;
  const showSaved = (category === 'all' || category === 'saved') && saved.length > 0;

  return (
    <div className="ed-elements">
      <label className="ed-search">
        <Search size={15} />
        <input type="search" placeholder="Search elements…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search elements" />
      </label>
      <div className="ed-chips" role="tablist" aria-label="Element categories">
        {[{ id: 'all', label: 'All' }, ...groups.map((g) => ({ id: g.id, label: g.label.replace(' Elements', '').replace('Buttons and Links', 'Buttons') })), { id: 'saved', label: 'Saved' }].map((c) => (
          <button key={c.id} type="button" role="tab" aria-selected={category === c.id} className={`ed-chip ${category === c.id ? 'is-active' : ''}`} onClick={() => setCategory(c.id)}>
            {c.label}
          </button>
        ))}
      </div>

      <div className="ed-elements__scroll">
        {showStructures && (
          <section className="ed-group">
            <h3 className="ed-group__title">Layout structures</h3>
            <div className="ed-structures">
              {structures.map((st) => (
                <button
                  key={st.id}
                  type="button"
                  className="ed-structure-btn"
                  draggable
                  title={`${st.label}: drag onto the canvas or click to add`}
                  onDragStart={(e) => startDrag(e, { kind: 'structure', id: st.id })}
                  onDragEnd={() => s().endDrag()}
                  onClick={() => s().addStructure(st.id)}
                >
                  <StructurePreview ratios={st.ratios} />
                  <span>{st.label}</span>
                </button>
              ))}
            </div>
          </section>
        )}

        {showSaved && (
          <section className="ed-group">
            <h3 className="ed-group__title">Saved elements</h3>
            <div className="ed-tiles ed-tiles--list">
              {saved.map((item) => (
                <div
                  key={item.id}
                  className="ed-tile ed-tile--row"
                  draggable
                  onDragStart={(e) => startDrag(e, { kind: 'reusable', item, linked: true })}
                  onDragEnd={() => s().endDrag()}
                  title="Drag to insert a linked (global) copy"
                >
                  <Icon name="Layers" size={18} />
                  <span className="ed-tile__text">
                    <strong>{item.name}</strong>
                    <small>{item.kind}</small>
                  </span>
                  <button type="button" className="ed-icon-btn" title="Insert linked copy" aria-label={`Insert linked ${item.name}`} onClick={() => s().addReusable(item, { linked: true })}>
                    <Link2 size={14} />
                  </button>
                  <button type="button" className="ed-icon-btn" title="Insert independent copy" aria-label={`Insert copy of ${item.name}`} onClick={() => s().addReusable(item, { linked: false })}>
                    <Copy size={14} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {category !== 'saved' &&
          visible.map((group) => (
            <section key={group.id} className="ed-group">
              <button type="button" className="ed-group__title ed-group__toggle" aria-expanded={!collapsed[group.id]} onClick={() => setCollapsed((c) => ({ ...c, [group.id]: !c[group.id] }))}>
                {group.label}
                <span className="ed-group__count">{group.widgets.length}</span>
                <ChevronDown size={14} className={collapsed[group.id] ? 'is-rotated' : ''} />
              </button>
              {!collapsed[group.id] && (
                <div className="ed-tiles">
                  {group.widgets.map((def) => (
                    <button
                      key={def.id}
                      type="button"
                      className="ed-tile"
                      draggable
                      data-widget-tile={def.id}
                      title={def.description}
                      onDragStart={(e) => startDrag(e, { kind: 'widget', type: def.id })}
                      onDragEnd={() => s().endDrag()}
                      onClick={() => s().addWidget(def.id)}
                    >
                      <Icon name={def.icon} size={20} />
                      <span className="ed-tile__name">{def.name}</span>
                      <span className="ed-tile__desc">{def.description}</span>
                    </button>
                  ))}
                </div>
              )}
            </section>
          ))}
        {!visible.length && !showSaved && !showStructures && <p className="ed-muted ed-pad">No elements match “{query}”.</p>}
        {category === 'saved' && !saved.length && <p className="ed-muted ed-pad">No saved elements yet. Select an element on the canvas and use “Save as reusable” in its toolbar.</p>}
      </div>
    </div>
  );
}
