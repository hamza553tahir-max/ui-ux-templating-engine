import { create } from 'zustand';
import { ComponentRegistry } from '../../engine/ComponentRegistry.js';
import { buildNode } from '../../engine/TemplateEngine.js';
import { getStructure } from '../../engine/LayoutEngine.js';
import { createHistory, pushHistory, undoHistory, redoHistory, canUndo, canRedo } from '../../engine/history.js';
import * as tree from '../../engine/tree.js';
import { setDeviceValue } from '../../engine/ResponsiveEngine.js';
import { setPath, deepClone } from '../../engine/utils.js';

/**
 * Editor working state. The page document is immutable; every edit goes through
 * `commit`, which records an undo step. `savedPage` is the last persisted version,
 * so `dirty` is a cheap reference comparison.
 */

const EMPTY_PAGE = { id: '', name: '', elements: [], settings: {}, theme: 'light' };

export const useEditorStore = create((set, get) => ({
  docKind: 'page', // 'page' | 'reusable'
  history: createHistory(EMPTY_PAGE),
  savedPage: EMPTY_PAGE,
  selectedId: null,
  hoveredId: null,
  device: 'desktop',
  leftTab: 'elements',
  propTab: 'content',
  navigatorOpen: true,
  preview: false,
  clipboard: null,
  dragging: null,
  dropTarget: null,
  notice: null,

  /* ------------------------------- derived ------------------------------ */
  page: () => get().history.present,
  isDirty: () => get().history.present !== get().savedPage,
  canUndo: () => canUndo(get().history),
  canRedo: () => canRedo(get().history),
  selectedNode: () => (get().selectedId ? tree.findNode(get().history.present.elements, get().selectedId) : null),

  /* ------------------------------- lifecycle ---------------------------- */
  load(page, { kind = 'page' } = {}) {
    set({ docKind: kind, history: createHistory(page), savedPage: page, selectedId: null, hoveredId: null, dropTarget: null, dragging: null, leftTab: 'elements' });
  },
  markSaved(page) {
    const { history } = get();
    // keep undo history; replace the present with the saved (slug-normalized) version
    set({ history: { ...history, present: page }, savedPage: page });
  },

  /** Applies `updater(page) => page` as one undoable step. */
  commit(updater, { coalesceKey, select } = {}) {
    const { history } = get();
    const next = updater(history.present);
    if (!next || next === history.present) return false;
    set({ history: pushHistory(history, next, { coalesceKey }), ...(select !== undefined ? { selectedId: select } : {}) });
    return true;
  },
  undo() {
    const history = undoHistory(get().history);
    set({ history, selectedId: tree.findNode(history.present.elements, get().selectedId) ? get().selectedId : null });
  },
  redo() {
    const history = redoHistory(get().history);
    set({ history, selectedId: tree.findNode(history.present.elements, get().selectedId) ? get().selectedId : null });
  },

  /* ------------------------------- selection ---------------------------- */
  select(id) {
    set((s) => ({ selectedId: id, leftTab: id ? 'properties' : s.leftTab === 'properties' ? 'properties' : s.leftTab }));
  },
  hover(id) {
    if (get().hoveredId !== id) set({ hoveredId: id });
  },
  setDevice(device) {
    set({ device });
  },
  setLeftTab(leftTab) {
    set({ leftTab });
  },
  setPropTab(propTab) {
    set({ propTab });
  },
  toggleNavigator() {
    set((s) => ({ navigatorOpen: !s.navigatorOpen }));
  },
  setPreview(preview) {
    set({ preview, selectedId: preview ? null : get().selectedId });
  },
  notify(message, tone = 'info') {
    const id = Date.now();
    set({ notice: { id, message, tone } });
    setTimeout(() => {
      if (get().notice?.id === id) set({ notice: null });
    }, 3200);
  },

  /* ------------------------------- structure ---------------------------- */
  /**
   * Where a new element goes when added by click: inside the selected container,
   * after the selected element, or at the end of the page.
   */
  defaultTarget(type) {
    const page = get().history.present;
    const sel = get().selectedNode();
    if (sel) {
      const def = ComponentRegistry.resolve(sel.type);
      if (def?.isContainer && ComponentRegistry.canAccept(sel.type, type)) return { parentId: sel.id, index: (sel.children || []).length };
      const loc = tree.findParent(page.elements, sel.id);
      const parentType = loc.parent?.type ?? null;
      if (ComponentRegistry.canAccept(parentType, type)) return { parentId: loc.parentId, index: loc.index + 1 };
    }
    return { parentId: null, index: page.elements.length };
  },

  /** Checks nesting rules and that a node is not dropped into itself. */
  canDrop(type, parentId, movingId) {
    const page = get().history.present;
    if (movingId && (movingId === parentId || (parentId && tree.isDescendant(page.elements, movingId, parentId)))) return false;
    const parent = parentId ? tree.findNode(page.elements, parentId) : null;
    if (parent?.locked) return false;
    return ComponentRegistry.canAccept(parent ? parent.type : null, type);
  },

  /** Inserts a node; at the root, non-section widgets are wrapped in a container. */
  insertNode(node, target) {
    const { parentId = null, index } = target || get().defaultTarget(node.type);
    let toInsert = node;
    const def = ComponentRegistry.resolve(node.type);
    // Loose widgets dropped at the page root get a container (like Elementor), which
    // gives them section padding and a place for siblings. Sections stay as they are.
    const needsSection = parentId == null && def && !def.isContainer && def.category !== 'content' && !def.allowedParents.includes('root') && node.type !== 'global';
    if (needsSection && get().canDrop('container', null)) {
      toInsert = ComponentRegistry.createNode('container', { children: [node] });
    } else if (!get().canDrop(node.type, parentId)) {
      const wrapperOk = get().canDrop('container', parentId) && ComponentRegistry.canAccept('container', node.type);
      if (!wrapperOk) {
        get().notify(`${ComponentRegistry.resolve(node.type)?.name || node.type} can’t be placed there.`, 'error');
        return null;
      }
      toInsert = ComponentRegistry.createNode('container', { children: [node] });
    }
    get().commit((p) => ({ ...p, elements: tree.insertNode(p.elements, parentId, index, toInsert) }), { select: node.id });
    return node;
  },

  addWidget(type, target) {
    const node = ComponentRegistry.createNode(type);
    return get().insertNode(node, target);
  },

  addStructure(structureId, target) {
    const structure = getStructure(structureId);
    if (!structure) return null;
    const node = buildNode(structure.build());
    return get().insertNode(node, target);
  },

  addReusable(item, { linked = true } = {}, target) {
    const node = linked ? ComponentRegistry.createNode('global', { content: { refId: item.id }, label: item.name }) : tree.cloneWithNewIds(item.node);
    return get().insertNode(node, target);
  },

  moveNode(id, { parentId = null, index }) {
    const page = get().history.present;
    const node = tree.findNode(page.elements, id);
    if (!node || node.locked) return false;
    if (!get().canDrop(node.type, parentId, id)) {
      get().notify('That element can’t be moved there.', 'error');
      return false;
    }
    return get().commit((p) => ({ ...p, elements: tree.moveNode(p.elements, id, parentId, index) }), { select: id });
  },

  /** Moves a node one step up/down among its siblings. */
  nudge(id, delta) {
    const loc = tree.findParent(get().history.present.elements, id);
    if (!loc) return;
    const siblings = loc.parent ? loc.parent.children : get().history.present.elements;
    const to = loc.index + delta;
    if (to < 0 || to >= siblings.length) return;
    get().moveNode(id, { parentId: loc.parentId, index: delta > 0 ? to + 1 : to });
  },

  removeNode(id) {
    const node = tree.findNode(get().history.present.elements, id);
    if (!node || node.locked) return;
    get().commit((p) => ({ ...p, elements: tree.removeNode(p.elements, id)[0] }), { select: get().selectedId === id ? null : get().selectedId });
  },

  duplicateNode(id) {
    let copyId = null;
    get().commit(
      (p) => {
        const [elements, copy] = tree.duplicateNode(p.elements, id);
        copyId = copy?.id;
        return { ...p, elements };
      },
      {},
    );
    if (copyId) set({ selectedId: copyId });
  },

  copyNode(id) {
    const node = tree.findNode(get().history.present.elements, id);
    if (node) {
      set({ clipboard: deepClone(node) });
      get().notify('Copied to clipboard');
    }
  },

  pasteNode(target) {
    const { clipboard } = get();
    if (!clipboard) return null;
    const copy = tree.cloneWithNewIds(clipboard);
    let t = target;
    if (!t) {
      const sel = get().selectedNode();
      if (sel) {
        const loc = tree.findParent(get().history.present.elements, sel.id);
        t = { parentId: loc.parentId, index: loc.index + 1 };
      }
    }
    return get().insertNode(copy, t);
  },

  /** Replaces a global reference with an independent copy. */
  unlinkGlobal(id, library) {
    const node = tree.findNode(get().history.present.elements, id);
    const ref = node && library[node.content?.refId];
    if (!ref) return;
    const copy = tree.cloneWithNewIds(ref.node);
    get().commit((p) => {
      const loc = tree.findParent(p.elements, id);
      const [without] = tree.removeNode(p.elements, id);
      return { ...p, elements: tree.insertNode(without, loc.parentId, loc.index, copy) };
    }, { select: copy.id });
  },

  /* ------------------------------- properties --------------------------- */
  updateNode(id, updater, coalesceKey) {
    const node = tree.findNode(get().history.present.elements, id);
    if (!node || node.locked) return;
    get().commit((p) => ({ ...p, elements: tree.updateNode(p.elements, id, updater) }), { coalesceKey });
  },

  /** Sets a control value. For responsive controls pass `device` to set only that breakpoint. */
  setField(id, bucket, key, value, { device, responsive } = {}) {
    get().updateNode(
      id,
      (node) => {
        const current = node[bucket]?.[key];
        const next = responsive && device ? setDeviceValue(current, device, value) : value;
        const values = { ...(node[bucket] || {}) };
        if (next === undefined) delete values[key];
        else values[key] = next;
        return { ...node, [bucket]: values };
      },
      `${id}:${bucket}:${key}:${device || ''}`,
    );
  },

  /** Inline (canvas) text edits, supports paths like `items.0.title`. */
  updateContent(id, path, value) {
    get().updateNode(id, (node) => ({ ...node, content: setPath(node.content || {}, path, value) }), `${id}:inline:${path}`);
  },

  renameNode(id, label) {
    get().commit((p) => ({ ...p, elements: tree.updateNode(p.elements, id, (n) => ({ ...n, label: label || undefined })) }));
  },
  toggleHidden(id) {
    get().commit((p) => ({ ...p, elements: tree.updateNode(p.elements, id, (n) => ({ ...n, hidden: !n.hidden || undefined })) }));
  },
  toggleLocked(id) {
    get().commit((p) => ({ ...p, elements: tree.updateNode(p.elements, id, (n) => ({ ...n, locked: !n.locked || undefined })) }));
  },

  /* ------------------------------- page --------------------------------- */
  updatePage(patch, coalesceKey) {
    get().commit((p) => ({ ...p, ...patch }), { coalesceKey });
  },
  updateSettings(patch, coalesceKey) {
    get().commit((p) => ({ ...p, settings: { ...p.settings, ...patch } }), { coalesceKey });
  },
  replaceElements(elements) {
    get().commit((p) => ({ ...p, elements }), { select: null });
  },

  /* ------------------------------- drag & drop -------------------------- */
  setDragging(dragging) {
    set({ dragging, dropTarget: null });
  },
  setDropTarget(dropTarget) {
    const cur = get().dropTarget;
    if (cur === dropTarget) return;
    if (cur && dropTarget && cur.nodeId === dropTarget.nodeId && cur.position === dropTarget.position && cur.index === dropTarget.index && cur.valid === dropTarget.valid) return;
    set({ dropTarget });
  },
  endDrag() {
    set({ dragging: null, dropTarget: null });
  },
}));

export const editorActions = () => useEditorStore.getState();
