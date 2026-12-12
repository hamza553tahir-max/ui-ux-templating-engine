import { useEditorStore } from '../../src/editor/store/editorStore.js';
import { useSiteStore, pageStatus, inlineGlobals, STORAGE_KEY } from '../../src/editor/store/siteStore.js';
import * as tree from '../../src/engine/tree.js';

const ed = () => useEditorStore.getState();
const site = () => useSiteStore.getState();
const elements = () => ed().history.present.elements;

beforeEach(() => {
  localStorage.clear();
  useSiteStore.setState({ pages: {}, meta: {}, published: {}, revisions: {}, templates: {}, reusables: {} });
  const page = site().createPage({ name: 'Store test' });
  ed().load(page);
});

describe('editor store: building a page', () => {
  it('wraps a loose widget dropped at the root in a container', () => {
    const heading = ed().addWidget('heading', { parentId: null, index: 0 });
    expect(elements()).toHaveLength(1);
    expect(elements()[0].type).toBe('container');
    expect(elements()[0].children[0].id).toBe(heading.id);
    expect(ed().selectedId).toBe(heading.id);
  });

  it('keeps sections at the root and nests into the selected container', () => {
    const hero = ed().addWidget('hero', { parentId: null, index: 0 });
    expect(elements()[0].id).toBe(hero.id);
    const box = ed().addWidget('container', { parentId: null, index: 1 });
    ed().select(box.id);
    const btn = ed().addWidget('button');
    expect(tree.findParent(elements(), btn.id).parentId).toBe(box.id);
  });

  it('rejects drops that break nesting rules', () => {
    const form = ed().addWidget('form', { parentId: null, index: 0 });
    const before = ed().history.present;
    expect(ed().canDrop('footer', form.id)).toBe(false);
    expect(ed().addWidget('footer', { parentId: form.id, index: 0 })).toBeNull();
    expect(ed().history.present).toBe(before);
    expect(ed().notice.tone).toBe('error');
  });

  it('cannot move a container into its own descendant', () => {
    const outer = ed().addWidget('container', { parentId: null, index: 0 });
    const inner = ed().addWidget('container', { parentId: outer.id, index: 0 });
    expect(ed().moveNode(outer.id, { parentId: inner.id, index: 0 })).toBe(false);
  });

  it('reorders, duplicates, copies/pastes and deletes', () => {
    const a = ed().addWidget('hero', { parentId: null, index: 0 });
    const b = ed().addWidget('cta-banner', { parentId: null, index: 1 });
    ed().nudge(b.id, -1);
    expect(elements().map((n) => n.id)).toEqual([b.id, a.id]);
    ed().duplicateNode(a.id);
    expect(elements()).toHaveLength(3);
    expect(elements()[2].type).toBe('hero');
    ed().copyNode(b.id);
    ed().select(a.id);
    ed().pasteNode();
    expect(elements()).toHaveLength(4);
    expect(elements()[2].type).toBe('cta-banner');
    ed().removeNode(a.id);
    expect(tree.findNode(elements(), a.id)).toBeNull();
  });

  it('locked elements cannot be edited, moved or deleted', () => {
    const h = ed().addWidget('hero', { parentId: null, index: 0 });
    ed().toggleLocked(h.id);
    ed().setField(h.id, 'content', 'title', 'Changed');
    ed().removeNode(h.id);
    expect(tree.findNode(elements(), h.id).content.title).not.toBe('Changed');
  });
});

describe('editor store: properties and history', () => {
  it('sets per-device values without touching other devices', () => {
    const h = ed().addWidget('heading', { parentId: null, index: 0 });
    ed().setField(h.id, 'styles', 'fontSize', 48, { device: 'desktop', responsive: true });
    ed().setField(h.id, 'styles', 'fontSize', 28, { device: 'mobile', responsive: true });
    expect(tree.findNode(elements(), h.id).styles.fontSize).toEqual({ desktop: 48, mobile: 28 });
  });

  it('undoes and redoes structural and property edits', () => {
    const h = ed().addWidget('heading', { parentId: null, index: 0 });
    ed().updateContent(h.id, 'text', 'Hello');
    expect(tree.findNode(elements(), h.id).content.text).toBe('Hello');
    ed().undo();
    expect(tree.findNode(elements(), h.id).content.text).toBe('Your Heading');
    ed().undo();
    expect(elements()).toHaveLength(0);
    expect(ed().selectedId).toBeNull();
    ed().redo();
    ed().redo();
    expect(tree.findNode(elements(), h.id).content.text).toBe('Hello');
    expect(ed().canRedo()).toBe(false);
  });

  it('tracks dirty state against the saved page', () => {
    expect(ed().isDirty()).toBe(false);
    ed().addWidget('hero');
    expect(ed().isDirty()).toBe(true);
    const saved = site().savePage(ed().page());
    ed().markSaved(saved);
    expect(ed().isDirty()).toBe(false);
  });
});

describe('site store: save, publish, revisions, persistence', () => {
  it('saves, publishes and reports status', () => {
    ed().addWidget('hero');
    const id = ed().page().id;
    const saved = site().savePage(ed().page());
    expect(pageStatus(site().meta[id], false).key).toBe('draft');
    site().publishPage(id);
    expect(pageStatus(site().meta[id], false).key).toBe('published');
    expect(site().published[id].page.elements[0].type).toBe('hero');
    expect(pageStatus(site().meta[id], true).key).toBe('dirty');
    site().unpublishPage(id);
    expect(site().published[id]).toBeUndefined();
    expect(saved.slug).toBe('store-test');
  });

  it('keeps revisions and can restore one', () => {
    const id = ed().page().id;
    ed().addWidget('hero');
    site().savePage(ed().page(), { label: 'v1' });
    ed().addWidget('faq');
    site().savePage(ed().page(), { label: 'v2' });
    const revs = site().revisions[id];
    expect(revs.map((r) => r.label)).toEqual(['v2', 'v1']);
    const v1 = site().getRevision(id, revs[1].id);
    ed().replaceElements(v1.page.elements);
    expect(elements().map((n) => n.type)).toEqual(['hero']);
  });

  it('refuses to save an invalid page', () => {
    const page = { ...ed().page(), elements: [{ id: 'x', type: 'heading', children: [] }] };
    expect(() => site().savePage(page)).toThrow(/Cannot save/);
  });

  it('persists to localStorage so a reload does not lose work', () => {
    ed().addWidget('hero');
    const page = site().savePage(ed().page());
    const stored = JSON.parse(localStorage.getItem(STORAGE_KEY));
    expect(stored.state.pages[page.id].elements[0].type).toBe('hero');
  });

  it('page management: rename, duplicate, delete, import', () => {
    const id = ed().page().id;
    site().renamePage(id, 'About us');
    expect(site().pages[id].slug).toBe('about-us');
    const copy = site().duplicatePage(id);
    expect(copy.slug).not.toBe('about-us');
    site().deletePage(copy.id);
    expect(site().pages[copy.id]).toBeUndefined();
    const imported = site().importPage(JSON.stringify({ kind: 'te-page', page: { name: 'Imported', elements: [{ type: 'hero' }] } }));
    expect(site().pages[imported.id].elements[0].type).toBe('hero');
    expect(() => site().importPage('{"name":"bad","elements":[{"type":"footer","children":[{"type":"footer"}]}]}')).toThrow();
  });

  it('reusable globals are inlined when publishing and updates propagate', () => {
    const navbar = ed().addWidget('navbar', { parentId: null, index: 0 });
    const item = site().addReusable(tree.findNode(elements(), navbar.id), { name: 'Main nav' });
    ed().removeNode(navbar.id);
    ed().addReusable(item, { linked: true }, { parentId: null, index: 0 });
    expect(elements()[0].type).toBe('global');
    const id = ed().page().id;
    site().savePage(ed().page());
    expect(site().reusableUsage(item.id).map((p) => p.id)).toEqual([id]);
    site().updateReusable(item.id, { node: { ...item.node, content: { ...item.node.content, brand: 'Acme' } } });
    const published = site().publishPage(id);
    expect(published.elements[0].type).toBe('navbar');
    expect(published.elements[0].content.brand).toBe('Acme');
    // a dangling reference is left in place; the production renderer skips it
    expect(inlineGlobals([{ id: 'g', type: 'global', content: { refId: 'missing' } }], {})[0].type).toBe('global');
  });

  it('saves a page as a reusable template', () => {
    ed().addWidget('hero');
    const tpl = site().saveAsTemplate(ed().page(), { name: 'My layout' });
    expect(site().templates[tpl.id].page.elements[0].type).toBe('hero');
    const fromTpl = site().createPage({ name: 'From mine', templateId: tpl.id });
    expect(fromTpl.elements[0].type).toBe('hero');
  });
});
