import { uid, deepClone } from './utils.js';

/**
 * Immutable helpers for the element tree (`page.elements`).
 * Every write returns a new array and only copies the path to the changed node.
 * A `parentId` of `null` means the page root.
 */

export function walk(nodes, fn, parent = null, depth = 0) {
  for (let i = 0; i < (nodes || []).length; i++) {
    const node = nodes[i];
    if (fn(node, parent, i, depth) === false) return false;
    if (node.children && walk(node.children, fn, node, depth + 1) === false) return false;
  }
  return true;
}

export function findNode(nodes, id) {
  let found = null;
  walk(nodes, (node) => {
    if (node.id === id) {
      found = node;
      return false;
    }
    return true;
  });
  return found;
}

/** Returns `{ parent, parentId, index }` for the node, or null when absent. */
export function findParent(nodes, id) {
  let result = null;
  walk(nodes, (node, parent, index) => {
    if (node.id === id) {
      result = { parent, parentId: parent ? parent.id : null, index };
      return false;
    }
    return true;
  });
  return result;
}

/** Ancestors from the root down to the node's parent. */
export function getAncestors(nodes, id) {
  const path = [];
  const visit = (list, trail) => {
    for (const node of list || []) {
      if (node.id === id) {
        path.push(...trail);
        return true;
      }
      if (node.children && visit(node.children, [...trail, node])) return true;
    }
    return false;
  };
  visit(nodes, []);
  return path;
}

export function isDescendant(nodes, ancestorId, id) {
  const ancestor = findNode(nodes, ancestorId);
  if (!ancestor) return false;
  return Boolean(findNode(ancestor.children || [], id));
}

export function updateNode(nodes, id, updater) {
  let changed = false;
  const visit = (list) =>
    list.map((node) => {
      if (changed) return node;
      if (node.id === id) {
        changed = true;
        return updater(node);
      }
      if (node.children) {
        const children = visit(node.children);
        if (changed) return { ...node, children };
      }
      return node;
    });
  const result = visit(nodes || []);
  return changed ? result : nodes;
}

export function removeNode(nodes, id) {
  let removed = null;
  const visit = (list) => {
    const out = [];
    for (const node of list) {
      if (node.id === id) {
        removed = node;
        continue;
      }
      out.push(node.children ? { ...node, children: visit(node.children) } : node);
    }
    return out;
  };
  const result = visit(nodes || []);
  return [removed ? result : nodes, removed];
}

export function insertNode(nodes, parentId, index, node) {
  const insertAt = (list) => {
    const copy = [...(list || [])];
    const at = index == null || index < 0 || index > copy.length ? copy.length : index;
    copy.splice(at, 0, node);
    return copy;
  };
  if (parentId == null) return insertAt(nodes);
  return updateNode(nodes, parentId, (parent) => ({ ...parent, children: insertAt(parent.children) }));
}

/** Moves a node to `parentId` at `index` (index as seen before the node is removed). */
export function moveNode(nodes, id, parentId, index) {
  if (id === parentId || (parentId && isDescendant(nodes, id, parentId))) return nodes;
  const origin = findParent(nodes, id);
  if (!origin) return nodes;
  let target = index;
  if (origin.parentId === parentId && target != null && origin.index < target) target -= 1;
  const [without, node] = removeNode(nodes, id);
  return insertNode(without, parentId, target, node);
}

/** Deep copy with fresh ids for the node and all its descendants. */
export function cloneWithNewIds(node) {
  const copy = deepClone(node);
  const reassign = (n) => {
    n.id = uid(n.type || 'el');
    (n.children || []).forEach(reassign);
    return n;
  };
  return reassign(copy);
}

export function duplicateNode(nodes, id) {
  const origin = findParent(nodes, id);
  if (!origin) return [nodes, null];
  const node = findNode(nodes, id);
  const copy = cloneWithNewIds(node);
  return [insertNode(nodes, origin.parentId, origin.index + 1, copy), copy];
}

export function countNodes(nodes) {
  let count = 0;
  walk(nodes, () => {
    count += 1;
  });
  return count;
}

export function collectIds(nodes) {
  const ids = [];
  walk(nodes, (node) => {
    ids.push(node.id);
  });
  return ids;
}
