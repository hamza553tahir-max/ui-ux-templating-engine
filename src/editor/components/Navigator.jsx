import { useEffect, useRef, useState } from 'react';
import { ChevronRight, Eye, EyeOff, Lock, Unlock, CopyPlus, Trash2, X, Layers } from 'lucide-react';
import { ComponentRegistry } from '../../engine/ComponentRegistry.js';
import * as tree from '../../engine/tree.js';
import { Icon } from '../../widgets/Icon.jsx';
import { useEditorStore } from '../store/editorStore.js';
import { startDrag, performDrop, payloadType } from '../dnd.js';
import { cx } from '../../engine/utils.js';

/** Structure navigator: synchronized tree with select, rename, hide, lock, reorder and nest. */
export function Navigator({ onClose }) {
  const page = useEditorStore((s) => s.history.present);
  const selectedId = useEditorStore((s) => s.selectedId);
  const [expanded, setExpanded] = useState({});

  // Expand ancestors of the selected node so it is always visible.
  useEffect(() => {
    if (!selectedId) return;
    const ancestors = tree.getAncestors(page.elements, selectedId);
    if (ancestors.some((a) => !expanded[a.id])) setExpanded((e) => ({ ...e, ...Object.fromEntries(ancestors.map((a) => [a.id, true])) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  const toggle = (id) => setExpanded((e) => ({ ...e, [id]: !e[id] }));
  return (
    <aside className="ed-navigator" aria-label="Navigator">
      <div className="ed-panel-head">
        <Layers size={15} />
        <strong>Navigator</strong>
        <span className="ed-muted ed-small">{tree.countNodes(page.elements)} elements</span>
        <button type="button" className="ed-icon-btn" onClick={onClose} aria-label="Close navigator" title="Close navigator">
          <X size={14} />
        </button>
      </div>
      <div className="ed-tree" role="tree" aria-label="Page structure">
        <div className={cx('ed-tree__row ed-tree__row--root', !selectedId && 'is-selected')} onClick={() => useEditorStore.getState().select(null)} role="treeitem" aria-selected={!selectedId} tabIndex={0}>
          <Icon name="LayoutTemplate" size={14} />
          <span className="ed-tree__label">{page.name || 'Page'}</span>
        </div>
        {page.elements.map((node) => (
          <TreeNode key={node.id} node={node} depth={1} expanded={expanded} toggle={toggle} />
        ))}
        {page.elements.length === 0 && <p className="ed-muted ed-pad ed-small">The page is empty.</p>}
      </div>
    </aside>
  );
}

function TreeNode({ node, depth, expanded, toggle }) {
  const ref = useRef(null);
  const def = ComponentRegistry.resolve(node.type);
  const selected = useEditorStore((s) => s.selectedId === node.id);
  const drop = useEditorStore((s) => (s.dropTarget?.navId === node.id ? s.dropTarget : null));
  const [renaming, setRenaming] = useState(false);
  const s = useEditorStore.getState;
  const hasChildren = def?.isContainer && node.children?.length > 0;
  const isOpen = expanded[node.id];
  const label = node.label || def?.name || node.type;

  const onDragOver = (e) => {
    const { dragging, history } = s();
    if (!dragging) return;
    e.preventDefault();
    e.stopPropagation();
    const r = ref.current.getBoundingClientRect();
    const y = (e.clientY - r.top) / r.height;
    const loc = tree.findParent(history.present.elements, node.id);
    let target;
    if (def?.isContainer && y > 0.3 && y < 0.7) target = { parentId: node.id, index: (node.children || []).length, navPos: 'inside' };
    else target = y <= 0.5 ? { parentId: loc.parentId, index: loc.index, navPos: 'before' } : { parentId: loc.parentId, index: loc.index + 1, navPos: 'after' };
    const type = payloadType(dragging, history.present.elements);
    const valid = Boolean(type) && s().canDrop(type, target.parentId, dragging.kind === 'node' ? dragging.id : null);
    s().setDropTarget({ ...target, navId: node.id, valid, lineId: null, highlightId: null });
  };

  return (
    <div role="none">
      <div
        ref={ref}
        role="treeitem"
        aria-selected={selected}
        aria-expanded={hasChildren ? Boolean(isOpen) : undefined}
        tabIndex={0}
        className={cx('ed-tree__row', selected && 'is-selected', node.hidden && 'is-hidden', node.locked && 'is-locked', drop && `is-drop-${drop.navPos}`, drop && !drop.valid && 'is-drop-invalid')}
        style={{ paddingLeft: 8 + depth * 14 }}
        draggable={!node.locked && !renaming}
        onDragStart={(e) => startDrag(e, { kind: 'node', id: node.id })}
        onDragEnd={() => s().endDrag()}
        onDragOver={onDragOver}
        onDrop={(e) => {
          e.preventDefault();
          e.stopPropagation();
          performDrop(s().dragging, s().dropTarget);
        }}
        onClick={() => s().select(node.id)}
        onMouseEnter={() => s().hover(node.id)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') s().select(node.id);
          if (e.key === 'ArrowRight' && hasChildren && !isOpen) toggle(node.id);
          if (e.key === 'ArrowLeft' && isOpen) toggle(node.id);
        }}
      >
        <button
          type="button"
          className={cx('ed-tree__caret', !hasChildren && 'is-empty')}
          aria-label={isOpen ? 'Collapse' : 'Expand'}
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation();
            toggle(node.id);
          }}
        >
          {hasChildren && <ChevronRight size={12} className={isOpen ? 'is-rotated' : ''} />}
        </button>
        <Icon name={def?.icon || 'Box'} size={14} />
        {renaming ? (
          <input
            className="ed-input ed-input--sm ed-tree__rename"
            defaultValue={label}
            autoFocus
            aria-label="Rename element"
            onClick={(e) => e.stopPropagation()}
            onBlur={(e) => {
              s().renameNode(node.id, e.target.value.trim() === def?.name ? '' : e.target.value.trim());
              setRenaming(false);
            }}
            onKeyDown={(e) => {
              e.stopPropagation();
              if (e.key === 'Enter') e.currentTarget.blur();
              if (e.key === 'Escape') setRenaming(false);
            }}
          />
        ) : (
          <span className="ed-tree__label" onDoubleClick={() => setRenaming(true)} title="Double-click to rename">
            {label}
          </span>
        )}
        <span className="ed-tree__actions">
          <button type="button" className="ed-icon-btn" title={node.hidden ? 'Show' : 'Hide'} aria-label={node.hidden ? `Show ${label}` : `Hide ${label}`} onClick={(e) => (e.stopPropagation(), s().toggleHidden(node.id))}>
            {node.hidden ? <EyeOff size={13} /> : <Eye size={13} />}
          </button>
          <button type="button" className="ed-icon-btn" title={node.locked ? 'Unlock' : 'Lock'} aria-label={node.locked ? `Unlock ${label}` : `Lock ${label}`} onClick={(e) => (e.stopPropagation(), s().toggleLocked(node.id))}>
            {node.locked ? <Lock size={13} /> : <Unlock size={13} />}
          </button>
          <button type="button" className="ed-icon-btn" title="Duplicate" aria-label={`Duplicate ${label}`} onClick={(e) => (e.stopPropagation(), s().duplicateNode(node.id))}>
            <CopyPlus size={13} />
          </button>
          <button type="button" className="ed-icon-btn ed-icon-btn--danger" title="Delete" aria-label={`Delete ${label}`} disabled={node.locked} onClick={(e) => (e.stopPropagation(), s().removeNode(node.id))}>
            <Trash2 size={13} />
          </button>
        </span>
      </div>
      {hasChildren && isOpen && (
        <div role="group">
          {node.children.map((child) => (
            <TreeNode key={child.id} node={child} depth={depth + 1} expanded={expanded} toggle={toggle} />
          ))}
        </div>
      )}
    </div>
  );
}
