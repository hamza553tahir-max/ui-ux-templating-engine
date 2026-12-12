import { createElement, useRef } from 'react';
import { ArrowUp, Copy, CopyPlus, ClipboardPaste, GripVertical, Trash2, BookmarkPlus, Lock, Link2Off, PenLine } from 'lucide-react';
import { useEditorStore } from '../store/editorStore.js';
import { startDrag, computeNodeTarget, performDrop } from '../dnd.js';
import * as tree from '../../engine/tree.js';
import { cx } from '../../engine/utils.js';

/**
 * Editor wrapper for every rendered node. It renders the same tag and classes as
 * production (so CSS is identical) and adds selection, hover, drag/drop and the
 * contextual toolbar. None of this exists in production output.
 */
export function EditorNode({ node, def, tag, wrapperProps, children, bridge }) {
  const ref = useRef(null);
  const selected = useEditorStore((s) => s.selectedId === node.id);
  const hovered = useEditorStore((s) => s.hoveredId === node.id && s.selectedId !== node.id && !s.dragging);
  const line = useEditorStore((s) => (s.dropTarget?.lineId === node.id ? s.dropTarget : null));
  const highlight = useEditorStore((s) => s.dropTarget?.highlightId === node.id && s.dropTarget?.parentId === node.id);
  const draggingSelf = useEditorStore((s) => s.dragging?.kind === 'node' && s.dragging.id === node.id);

  const state = useEditorStore.getState;
  const onClick = (e) => {
    e.stopPropagation();
    if (!selected) state().select(node.id);
  };
  const onDragOver = (e) => {
    const { dragging, history } = state();
    if (!dragging) return;
    e.preventDefault();
    e.stopPropagation();
    const target = computeNodeTarget(e, ref.current, node, history.present.elements, dragging);
    if (target) state().setDropTarget(target);
    e.dataTransfer.dropEffect = target?.valid ? (dragging.kind === 'node' ? 'move' : 'copy') : 'none';
  };
  const onDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    performDrop(state().dragging, state().dropTarget);
  };

  const canDragDirectly = !selected && !node.locked;
  const props = {
    ...wrapperProps,
    ref,
    className: cx(
      wrapperProps.className,
      'ed-node',
      def.isContainer && 'ed-node--container',
      selected && 'is-selected',
      hovered && 'is-hovered',
      node.locked && 'is-locked',
      node.hidden && 'is-hidden',
      highlight && (line?.valid === false ? 'is-drop-invalid' : 'is-drop-target'),
      draggingSelf && 'is-dragging',
    ),
    'data-node-id': node.id,
    'data-widget': def.id,
    draggable: canDragDirectly || undefined,
    onDragStart: canDragDirectly ? (e) => startDrag(e, { kind: 'node', id: node.id }, ref.current) : undefined,
    onDragEnd: () => state().endDrag(),
    onDragOver,
    onDrop,
    onClick,
    onMouseOver: (e) => {
      e.stopPropagation();
      state().hover(node.id);
    },
  };

  return createElement(
    tag,
    props,
    children,
    (selected || hovered) && <span className="ed-badge">{node.label || def.name}</span>,
    selected && <NodeToolbar node={node} def={def} nodeRef={ref} bridge={bridge} />,
    selected && !node.locked && <ResizeHandles node={node} def={def} nodeRef={ref} />,
    line && <span className={cx('ed-drop-line', `ed-drop-line--${line.linePos}`, `ed-drop-line--${line.axis}`, !line.valid && 'is-invalid')} aria-hidden="true" />,
  );
}

function NodeToolbar({ node, def, nodeRef, bridge }) {
  const s = useEditorStore.getState;
  const hasClipboard = useEditorStore((st) => Boolean(st.clipboard));
  const parentId = tree.findParent(s().history.present.elements, node.id)?.parentId;
  const stop = (fn) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    fn();
  };
  const isGlobal = node.type === 'global';
  return (
    <div className="ed-toolbar" role="toolbar" aria-label={`${def.name} actions`} onClick={(e) => e.stopPropagation()} contentEditable={false}>
      {node.locked ? (
        <span className="ed-toolbar__lock" title="Locked">
          <Lock size={13} /> Locked
        </span>
      ) : (
        <>
          <span
            className="ed-toolbar__btn ed-toolbar__handle"
            draggable
            role="img"
            title="Drag to move"
            aria-label="Drag to move"
            onDragStart={(e) => startDrag(e, { kind: 'node', id: node.id }, nodeRef.current)}
            onDragEnd={() => s().endDrag()}
          >
            <GripVertical size={14} />
          </span>
          {parentId && (
            <button type="button" className="ed-toolbar__btn" title="Select parent" aria-label="Select parent" onClick={stop(() => s().select(parentId))}>
              <ArrowUp size={14} />
            </button>
          )}
          {isGlobal && (
            <>
              <button type="button" className="ed-toolbar__btn" title="Edit global element" aria-label="Edit global element" onClick={stop(() => bridge.onEditGlobal?.(node.content.refId))}>
                <PenLine size={14} />
              </button>
              <button type="button" className="ed-toolbar__btn" title="Unlink (make independent copy)" aria-label="Unlink" onClick={stop(() => s().unlinkGlobal(node.id, bridge.library))}>
                <Link2Off size={14} />
              </button>
            </>
          )}
          <button type="button" className="ed-toolbar__btn" title="Duplicate (Ctrl+D)" aria-label="Duplicate" onClick={stop(() => s().duplicateNode(node.id))}>
            <CopyPlus size={14} />
          </button>
          <button type="button" className="ed-toolbar__btn" title="Copy (Ctrl+C)" aria-label="Copy" onClick={stop(() => s().copyNode(node.id))}>
            <Copy size={14} />
          </button>
          {hasClipboard && (
            <button type="button" className="ed-toolbar__btn" title="Paste after (Ctrl+V)" aria-label="Paste" onClick={stop(() => s().pasteNode())}>
              <ClipboardPaste size={14} />
            </button>
          )}
          {!isGlobal && (
            <button type="button" className="ed-toolbar__btn" title="Save as reusable element" aria-label="Save as reusable" onClick={stop(() => bridge.onSaveReusable?.(node))}>
              <BookmarkPlus size={14} />
            </button>
          )}
          <button type="button" className="ed-toolbar__btn ed-toolbar__btn--danger" title="Delete (Del)" aria-label="Delete" onClick={stop(() => s().removeNode(node.id))}>
            <Trash2 size={14} />
          </button>
        </>
      )}
    </div>
  );
}

/**
 * Which controls the canvas resize handles change. Widgets can set
 * `resize: { width: 'controlKey' | false, height: 'controlKey' | false }`.
 * By default: width for anything that is not a full-width page section, min-height for containers.
 */
export function resizeSpec(def) {
  const find = (key) => key && def.flatControls.find((c) => c.key === key && c.responsive);
  if (def.resize === false) return {};
  const pageSection = def.allowedParents.includes('root') && !def.isContainer;
  const spec = {
    width: def.resize?.width ?? (pageSection ? false : 'width'),
    height: def.resize?.height ?? (def.isContainer ? 'minHeight' : false),
  };
  return { width: find(spec.width) || null, height: find(spec.height) || null };
}

function ResizeHandles({ node, def, nodeRef }) {
  const spec = resizeSpec(def);
  if (!spec.width && !spec.height) return null;

  const start = (axis) => (e) => {
    if (e.button !== 0) return;
    e.preventDefault();
    e.stopPropagation();
    const el = nodeRef.current;
    const control = spec[axis];
    if (!el || !control) return;
    const rect = el.getBoundingClientRect();
    const parentWidth = el.parentElement?.getBoundingClientRect().width || rect.width;
    // the canvas may be zoomed; convert screen pixels back to CSS pixels
    const scale = el.offsetHeight ? rect.height / el.offsetHeight : 1;
    const origin = { x: e.clientX, y: e.clientY, w: rect.width, h: rect.height };
    const handle = e.currentTarget;
    handle.setPointerCapture?.(e.pointerId);
    document.body.classList.add(axis === 'width' ? 'ed-resizing-x' : 'ed-resizing-y');

    const move = (ev) => {
      const { device } = useEditorStore.getState();
      let value;
      if (axis === 'width') {
        const pct = Math.round(((origin.w + ev.clientX - origin.x) / parentWidth) * 1000) / 10;
        value = `${Math.min(100, Math.max(5, pct))}%`;
      } else {
        value = `${Math.max(0, Math.round((origin.h + ev.clientY - origin.y) / (scale || 1)))}px`;
      }
      useEditorStore.getState().setField(node.id, control.bucket, control.key, value, { device, responsive: true });
    };
    const end = () => {
      handle.removeEventListener('pointermove', move);
      handle.removeEventListener('pointerup', end);
      handle.removeEventListener('pointercancel', end);
      document.body.classList.remove('ed-resizing-x', 'ed-resizing-y');
    };
    handle.addEventListener('pointermove', move);
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  };

  const reset = (axis) => (e) => {
    e.stopPropagation();
    const control = spec[axis];
    const { device } = useEditorStore.getState();
    useEditorStore.getState().setField(node.id, control.bucket, control.key, undefined, { device, responsive: true });
  };

  return (
    <>
      {spec.width && (
        <span
          className="ed-resize ed-resize--x"
          role="separator"
          aria-orientation="vertical"
          aria-label={`Resize width of ${def.name}`}
          title="Drag to resize width (double-click to reset)"
          data-resize="width"
          onPointerDown={start('width')}
          onDoubleClick={reset('width')}
          onClick={(e) => e.stopPropagation()}
        />
      )}
      {spec.height && (
        <span
          className="ed-resize ed-resize--y"
          role="separator"
          aria-orientation="horizontal"
          aria-label={`Resize height of ${def.name}`}
          title="Drag to resize height (double-click to reset)"
          data-resize="height"
          onPointerDown={start('height')}
          onDoubleClick={reset('height')}
          onClick={(e) => e.stopPropagation()}
        />
      )}
    </>
  );
}
