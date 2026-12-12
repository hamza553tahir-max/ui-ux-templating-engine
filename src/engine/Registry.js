/**
 * Generic keyed registry with change subscriptions.
 * TemplateRegistry, ComponentRegistry, ThemeRegistry and ControlRegistry build on it.
 */
export class Registry {
  constructor(kind) {
    this.kind = kind;
    this.items = new Map();
    this.listeners = new Set();
  }

  register(id, item) {
    if (!id || typeof id !== 'string') throw new Error(`${this.kind}: an id string is required`);
    this.items.set(id, item);
    this.emit({ type: 'register', id });
    return item;
  }

  unregister(id) {
    const existed = this.items.delete(id);
    if (existed) this.emit({ type: 'unregister', id });
    return existed;
  }

  get(id) {
    return this.items.get(id);
  }

  has(id) {
    return this.items.has(id);
  }

  list() {
    return [...this.items.values()];
  }

  ids() {
    return [...this.items.keys()];
  }

  clear() {
    this.items.clear();
    this.emit({ type: 'clear' });
  }

  subscribe(listener) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  emit(event) {
    for (const listener of this.listeners) listener(event);
  }
}
