import * as tree from '../../src/engine/tree.js';
import { createHistory, pushHistory, undoHistory, redoHistory, canUndo, canRedo, HISTORY_LIMIT } from '../../src/engine/history.js';

const sample = () => [
  { id: 'a', type: 'container', children: [{ id: 'a1', type: 'heading' }, { id: 'a2', type: 'text' }] },
  { id: 'b', type: 'container', children: [{ id: 'b1', type: 'container', children: [{ id: 'b11', type: 'button' }] }] },
];

describe('tree operations', () => {
  it('finds nodes, parents and ancestors', () => {
    const nodes = sample();
    expect(tree.findNode(nodes, 'b11').type).toBe('button');
    expect(tree.findParent(nodes, 'a2')).toMatchObject({ parentId: 'a', index: 1 });
    expect(tree.getAncestors(nodes, 'b11').map((n) => n.id)).toEqual(['b', 'b1']);
    expect(tree.isDescendant(nodes, 'b', 'b11')).toBe(true);
    expect(tree.isDescendant(nodes, 'a', 'b11')).toBe(false);
    expect(tree.countNodes(nodes)).toBe(6);
  });

  it('updates immutably and preserves untouched branches', () => {
    const nodes = sample();
    const next = tree.updateNode(nodes, 'a1', (n) => ({ ...n, label: 'Title' }));
    expect(tree.findNode(next, 'a1').label).toBe('Title');
    expect(tree.findNode(nodes, 'a1').label).toBeUndefined();
    expect(next[1]).toBe(nodes[1]);
  });

  it('inserts, removes and moves (including same-parent index shifts)', () => {
    let nodes = tree.insertNode(sample(), 'a', 0, { id: 'n', type: 'divider' });
    expect(tree.findNode(nodes, 'a').children.map((c) => c.id)).toEqual(['n', 'a1', 'a2']);
    const [without, removed] = tree.removeNode(nodes, 'n');
    expect(removed.id).toBe('n');
    nodes = without;
    expect(tree.findNode(nodes, 'n')).toBeNull();
    // move a1 after a2 within the same parent (target index counts the moving node)
    nodes = tree.moveNode(nodes, 'a1', 'a', 2);
    expect(tree.findNode(nodes, 'a').children.map((c) => c.id)).toEqual(['a2', 'a1']);
    // move into another branch
    nodes = tree.moveNode(nodes, 'a2', 'b1', 0);
    expect(tree.findNode(nodes, 'b1').children.map((c) => c.id)).toEqual(['a2', 'b11']);
    // to root
    nodes = tree.moveNode(nodes, 'b11', null, 0);
    expect(nodes[0].id).toBe('b11');
  });

  it('duplicates a subtree with fresh unique ids', () => {
    const [nodes, copy] = tree.duplicateNode(sample(), 'b');
    expect(nodes).toHaveLength(3);
    expect(nodes[2]).toBe(copy);
    expect(copy.id).not.toBe('b');
    const ids = tree.collectIds(nodes);
    expect(new Set(ids).size).toBe(ids.length);
    expect(nodes[2].children[0].children[0].type).toBe('button');
  });
});

describe('history', () => {
  it('undoes and redoes snapshots', () => {
    let h = createHistory(1);
    h = pushHistory(h, 2);
    h = pushHistory(h, 3);
    expect(canUndo(h)).toBe(true);
    h = undoHistory(h);
    expect(h.present).toBe(2);
    expect(canRedo(h)).toBe(true);
    h = redoHistory(h);
    expect(h.present).toBe(3);
  });

  it('clears the redo stack after a new edit', () => {
    let h = pushHistory(createHistory(1), 2);
    h = undoHistory(h);
    h = pushHistory(h, 5);
    expect(canRedo(h)).toBe(false);
    expect(h.present).toBe(5);
  });

  it('coalesces rapid edits to the same key into one step', () => {
    let h = createHistory('a');
    h = pushHistory(h, 'ab', { coalesceKey: 'title', now: 1000 });
    h = pushHistory(h, 'abc', { coalesceKey: 'title', now: 1300 });
    h = pushHistory(h, 'abcd', { coalesceKey: 'title', now: 1600 });
    expect(h.past).toEqual(['a']);
    h = pushHistory(h, 'x', { coalesceKey: 'title', now: 5000 });
    expect(h.past).toEqual(['a', 'abcd']);
  });

  it('caps the history length', () => {
    let h = createHistory(0);
    for (let i = 1; i <= HISTORY_LIMIT + 20; i++) h = pushHistory(h, i);
    expect(h.past.length).toBe(HISTORY_LIMIT);
  });
});
