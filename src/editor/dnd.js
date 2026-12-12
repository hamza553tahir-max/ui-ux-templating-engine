import { ComponentRegistry } from '../engine/ComponentRegistry.js';
import * as tree from '../engine/tree.js';
import { useEditorStore } from './store/editorStore.js';

/**
 * Drag-and-drop engine (native HTML5 drag events).
 *
 * A drag carries a payload: { kind: 'widget' | 'structure' | 'reusable' | 'node', ... }.
 * While dragging over the canvas or navigator we compute a drop target:
 *   { parentId, index, valid, highlightId, lineId, linePos, axis }
 * which the canvas renders as an insertion line (and a container highlight for nesting).
 * Nesting rules come from the widget registry (allowedParents / allowedChildren).
 */

const store = () => useEditorStore.getState();

export function payloadType(payload, elements) {
  if (!payload) return null;
  switch (payload.kind) {
    case 'widget':
      return payload.type;
    case 'structure':
      return 'container';
    case 'reusable':
      return payload.linked === false ? payload.item.node.type : 'global';
    case 'node':
      return tree.findNode(elements, payload.id)?.type;
    default:
      return null;
  }
}

export function startDrag(event, payload, dragImageEl) {
  event.stopPropagation();
  store().setDragging(payload);
  event.dataTransfer.effectAllowed = payload.kind === 'node' ? 'move' : 'copy';
  event.dataTransfer.setData('text/plain', JSON.stringify({ kind: payload.kind, id: payload.id || payload.type || payload.item?.id }));
  if (dragImageEl && event.dataTransfer.setDragImage) {
    try {
      event.dataTransfer.setDragImage(dragImageEl, 16, 16);
    } catch {
      /* ignore */
    }
  }
}

export function axisOf(el) {
  if (!el || typeof getComputedStyle !== 'function') return 'y';
  const cs = getComputedStyle(el);
  if (cs.display.includes('grid')) return cs.gridTemplateColumns.split(' ').filter(Boolean).length > 1 ? 'x' : 'y';
  if (cs.display.includes('flex')) return cs.flexDirection.startsWith('row') ? 'x' : 'y';
  return 'y';
}

function childIndexAt(event, childEls) {
  if (!childEls.length) return 0;
  const axis = axisOf(childEls[0].parentElement);
  let index = 0;
  childEls.forEach((child, i) => {
    const r = child.getBoundingClientRect();
    if (axis === 'x') {
      // rows of a wrapped flex/grid: compare within the same row first
      const sameRow = event.clientY >= r.top && event.clientY <= r.bottom;
      if ((sameRow && event.clientX > r.left + r.width / 2) || event.clientY > r.bottom) index = i + 1;
    } else if (event.clientY > r.top + r.height / 2) index = i + 1;
  });
  return index;
}

function finalize(target, payload, elements) {
  const type = payloadType(payload, elements);
  const movingId = payload?.kind === 'node' ? payload.id : null;
  const valid = Boolean(type) && store().canDrop(type, target.parentId, movingId);
  return { ...target, valid };
}

function insideTarget(event, el, node) {
  const children = node.children || [];
  const childEls = children.map((c) => el.querySelector(`[data-node-id="${CSS.escape(c.id)}"]`)).filter(Boolean);
  const index = childIndexAt(event, childEls);
  const target = { parentId: node.id, index, highlightId: node.id, lineId: null, linePos: null, axis: childEls[0] ? axisOf(childEls[0].parentElement) : 'y' };
  if (childEls.length) {
    if (index < children.length) Object.assign(target, { lineId: children[index].id, linePos: 'before' });
    else Object.assign(target, { lineId: children[children.length - 1].id, linePos: 'after' });
  }
  return target;
}

/** Computes the drop target when hovering element `el` that renders `node`. */
export function computeNodeTarget(event, el, node, elements, payload) {
  const def = ComponentRegistry.resolve(node.type);
  const loc = tree.findParent(elements, node.id);
  if (!loc) return null;
  const rect = el.getBoundingClientRect();
  const axis = axisOf(el.parentElement);
  const start = axis === 'x' ? rect.left : rect.top;
  const size = axis === 'x' ? rect.width : rect.height;
  const coord = axis === 'x' ? event.clientX : event.clientY;
  const offset = coord - start;
  const before = { parentId: loc.parentId, index: loc.index, highlightId: loc.parentId, lineId: node.id, linePos: 'before', axis };
  const after = { parentId: loc.parentId, index: loc.index + 1, highlightId: loc.parentId, lineId: node.id, linePos: 'after', axis };

  if (def?.isContainer && !node.locked && payload?.id !== node.id) {
    const edge = Math.min(22, size * 0.2);
    if (offset < edge) return finalize(before, payload, elements);
    if (offset > size - edge) return finalize(after, payload, elements);
    const inside = finalize(insideTarget(event, el, node), payload, elements);
    if (inside.valid) return inside;
    const fallback = finalize(offset < size / 2 ? before : after, payload, elements);
    return fallback.valid ? fallback : inside;
  }
  return finalize(offset < size / 2 ? before : after, payload, elements);
}

/** Drop target for the page root (hovering canvas space outside any element). */
export function computeRootTarget(event, rootEl, elements, payload) {
  const childEls = elements.map((n) => rootEl.querySelector(`:scope > [data-node-id="${CSS.escape(n.id)}"]`)).filter(Boolean);
  const index = childIndexAt(event, childEls);
  const target = { parentId: null, index, highlightId: null, lineId: null, linePos: null, axis: 'y' };
  if (elements.length) {
    if (index < elements.length) Object.assign(target, { lineId: elements[index].id, linePos: 'before' });
    else Object.assign(target, { lineId: elements[elements.length - 1].id, linePos: 'after' });
  }
  return finalize(target, payload, elements);
}

/** Executes the drop for the current payload. */
export function performDrop(payload, target) {
  const s = store();
  if (!payload || !target || !target.valid) {
    s.endDrag();
    return null;
  }
  const where = { parentId: target.parentId, index: target.index };
  let result = null;
  switch (payload.kind) {
    case 'widget':
      result = s.addWidget(payload.type, where);
      break;
    case 'structure':
      result = s.addStructure(payload.id, where);
      break;
    case 'reusable':
      result = s.addReusable(payload.item, { linked: payload.linked !== false }, where);
      break;
    case 'node':
      result = s.moveNode(payload.id, where);
      break;
    default:
      break;
  }
  s.endDrag();
  return result;
}
