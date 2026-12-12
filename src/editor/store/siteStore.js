import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { safeStorage } from './storage.js';
import { TemplateRegistry, normalizeTemplate } from '../../engine/TemplateRegistry.js';
import { ComponentRegistry } from '../../engine/ComponentRegistry.js';
import { normalizePage, validatePage } from '../../engine/ConfigValidator.js';
import { cloneWithNewIds, collectIds, walk } from '../../engine/tree.js';
import { deepClone, slugify, uid } from '../../engine/utils.js';

export const STORAGE_KEY = 'te-builder-v1';
export const REVISION_LIMIT = 30;

export const BUILTIN_MEDIA = [
  ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => ({ id: `builtin-abstract-${n}`, name: `Abstract ${n}`, url: `/media/abstract-${n}.svg`, alt: 'Abstract gradient artwork', folder: 'Backgrounds' })),
  ...[1, 2, 3, 4, 5, 6].map((n) => ({ id: `builtin-project-${n}`, name: `Project ${n}`, url: `/media/project-${n}.svg`, alt: 'Editorial project artwork', folder: 'Portfolio' })),
  ...[1, 2, 3, 4].map((n) => ({ id: `builtin-product-${n}`, name: `Product ${n}`, url: `/media/product-${n}.svg`, alt: 'Product photo', folder: 'Products' })),
  ...[1, 2, 3, 4].map((n) => ({ id: `builtin-avatar-${n}`, name: `Avatar ${n}`, url: `/media/avatar-${n}.svg`, alt: 'Portrait', folder: 'People' })),
  { id: 'builtin-dashboard', name: 'Dashboard mockup', url: '/media/dashboard-mockup.svg', alt: 'App dashboard screenshot', folder: 'Products' },
  { id: 'builtin-office', name: 'Office skyline', url: '/media/office.svg', alt: 'City office skyline', folder: 'Backgrounds' },
].map((m) => ({ ...m, builtIn: true, type: 'image/svg+xml', createdAt: 0 }));

const now = () => Date.now();

function uniqueSlug(base, pages, excludeId) {
  const taken = new Set(Object.values(pages).filter((p) => p.id !== excludeId).map((p) => p.slug));
  let slug = slugify(base);
  let i = 2;
  while (taken.has(slug)) slug = `${slugify(base)}-${i++}`;
  return slug;
}

/** Resolves global references so a published snapshot never changes when the library does. */
export function inlineGlobals(elements, reusables) {
  const visit = (nodes, depth = 0) =>
    nodes.map((node) => {
      if (node.type === 'global' && depth < 10) {
        const ref = reusables[node.content?.refId];
        if (!ref) return node;
        const copy = cloneWithNewIds(ref.node);
        return { ...copy, children: copy.children ? visit(copy.children, depth + 1) : undefined };
      }
      return node.children ? { ...node, children: visit(node.children, depth) } : node;
    });
  return visit(elements);
}

export const useSiteStore = create(
  persist(
    (set, get) => ({
      pages: {},
      meta: {},
      published: {},
      revisions: {},
      templates: {},
      reusables: {},
      media: [],
      site: { name: 'My Website', globalHeaderId: null, globalFooterId: null, tokens: {}, customThemes: [] },
      prefs: { editorTheme: 'dark', navigatorOpen: true },

      /* ------------------------------ pages ------------------------------ */
      createPage({ name = 'Untitled page', templateId = null, theme } = {}) {
        let page;
        if (templateId && get().templates[templateId]) {
          const t = get().templates[templateId];
          page = normalizePage({ ...deepClone(t.page), name, theme: t.theme, template: t.id, elements: t.page.elements.map(cloneWithNewIds) }, ComponentRegistry);
        } else if (templateId && TemplateRegistry.has(templateId)) {
          page = TemplateRegistry.createPage(templateId, { name });
        } else {
          page = normalizePage({ name, theme: theme || 'light', elements: [] }, ComponentRegistry);
        }
        page.id = uid('page');
        page.slug = uniqueSlug(name, get().pages);
        const t = now();
        set((s) => ({ pages: { ...s.pages, [page.id]: page }, meta: { ...s.meta, [page.id]: { createdAt: t, savedAt: t, publishedFrom: null } } }));
        return page;
      },

      /** Persists a page (the "Save" action) and records a revision. */
      savePage(page, { label } = {}) {
        const result = validatePage(page, ComponentRegistry);
        if (!result.valid) throw new Error(`Cannot save: ${result.errors[0]}`);
        const t = now();
        const slug = uniqueSlug(page.slug || page.name, get().pages, page.id);
        const saved = { ...page, slug };
        set((s) => {
          const revs = [{ id: uid('rev'), savedAt: t, label: label || 'Saved', page: saved }, ...(s.revisions[page.id] || [])].slice(0, REVISION_LIMIT);
          return {
            pages: { ...s.pages, [page.id]: saved },
            meta: { ...s.meta, [page.id]: { ...(s.meta[page.id] || {}), savedAt: t } },
            revisions: { ...s.revisions, [page.id]: revs },
          };
        });
        return saved;
      },

      /** Publishes the saved version of a page. */
      publishPage(id) {
        const page = get().pages[id];
        if (!page) throw new Error('Page not found');
        const { site, reusables } = get();
        const t = now();
        const header = site.globalHeaderId && reusables[site.globalHeaderId] ? deepClone(reusables[site.globalHeaderId].node) : null;
        const footer = site.globalFooterId && reusables[site.globalFooterId] ? deepClone(reusables[site.globalFooterId].node) : null;
        const snapshot = {
          ...deepClone(page),
          elements: inlineGlobals(page.elements, reusables),
          settings: { ...page.settings, tokens: { ...(site.tokens || {}), ...(page.settings?.tokens || {}) } },
        };
        set((s) => ({
          published: { ...s.published, [id]: { page: snapshot, header, footer, publishedAt: t } },
          meta: { ...s.meta, [id]: { ...(s.meta[id] || {}), publishedFrom: s.meta[id]?.savedAt, publishedAt: t } },
        }));
        return snapshot;
      },

      unpublishPage(id) {
        set((s) => {
          const published = { ...s.published };
          delete published[id];
          return { published, meta: { ...s.meta, [id]: { ...(s.meta[id] || {}), publishedFrom: null, publishedAt: null } } };
        });
      },

      renamePage(id, name) {
        set((s) => {
          const page = s.pages[id];
          if (!page) return s;
          return { pages: { ...s.pages, [id]: { ...page, name, slug: uniqueSlug(name, s.pages, id) } } };
        });
      },

      duplicatePage(id) {
        const source = get().pages[id];
        if (!source) return null;
        const copy = { ...deepClone(source), id: uid('page'), name: `${source.name} (copy)`, elements: source.elements.map(cloneWithNewIds) };
        copy.slug = uniqueSlug(copy.name, get().pages);
        const t = now();
        set((s) => ({ pages: { ...s.pages, [copy.id]: copy }, meta: { ...s.meta, [copy.id]: { createdAt: t, savedAt: t, publishedFrom: null } } }));
        return copy;
      },

      deletePage(id) {
        set((s) => {
          const omit = (obj) => {
            const o = { ...obj };
            delete o[id];
            return o;
          };
          return { pages: omit(s.pages), meta: omit(s.meta), published: omit(s.published), revisions: omit(s.revisions) };
        });
      },

      importPage(json) {
        const parsed = typeof json === 'string' ? JSON.parse(json) : json;
        const raw = parsed?.kind === 'te-page' ? parsed.page : parsed?.kind === 'te-template' ? { ...parsed.template.page, name: parsed.template.name, theme: parsed.template.theme } : parsed;
        const page = normalizePage({ ...raw, id: uid('page') }, ComponentRegistry);
        const result = validatePage(page, ComponentRegistry);
        if (!result.valid) throw new Error(result.errors.join('\n'));
        page.slug = uniqueSlug(page.name, get().pages);
        const t = now();
        set((s) => ({ pages: { ...s.pages, [page.id]: page }, meta: { ...s.meta, [page.id]: { createdAt: t, savedAt: t } } }));
        return page;
      },

      getRevision(pageId, revId) {
        return (get().revisions[pageId] || []).find((r) => r.id === revId);
      },

      /* ---------------------------- templates ---------------------------- */
      saveAsTemplate(page, { name, category = 'custom', description = '' }) {
        const id = uid('tpl');
        const template = normalizeTemplate(
          {
            id,
            name,
            category,
            description,
            version: 1,
            theme: page.theme,
            page: { settings: deepClone(page.settings), data: deepClone(page.data || {}), elements: inlineGlobals(page.elements, get().reusables).map(cloneWithNewIds) },
          },
          ComponentRegistry,
        );
        set((s) => ({ templates: { ...s.templates, [id]: { ...template, builtIn: false, createdAt: now() } } }));
        return template;
      },

      importTemplate(json) {
        const parsed = typeof json === 'string' ? JSON.parse(json) : json;
        const raw = parsed?.kind === 'te-template' ? parsed.template : parsed;
        const template = normalizeTemplate({ ...raw, id: uid('tpl') }, ComponentRegistry);
        const result = validatePage({ id: template.id, name: template.name, ...template.page }, ComponentRegistry);
        if (!result.valid) throw new Error(result.errors.join('\n'));
        set((s) => ({ templates: { ...s.templates, [template.id]: { ...template, builtIn: false, createdAt: now() } } }));
        return template;
      },

      duplicateTemplate(templateId) {
        const source = get().templates[templateId] || TemplateRegistry.get(templateId);
        if (!source) return null;
        const id = uid('tpl');
        const copy = { ...deepClone(source), id, name: `${source.name} (copy)`, builtIn: false, version: 1, createdAt: now() };
        copy.page.elements = copy.page.elements.map(cloneWithNewIds);
        set((s) => ({ templates: { ...s.templates, [id]: copy } }));
        return copy;
      },

      deleteTemplate(id) {
        set((s) => {
          const templates = { ...s.templates };
          delete templates[id];
          return { templates };
        });
      },

      /* ---------------------------- reusables ---------------------------- */
      addReusable(node, { name, kind = 'widget' }) {
        const id = uid('reusable');
        const item = { id, name: name || 'Reusable element', kind, node: cloneWithNewIds(node), createdAt: now(), updatedAt: now() };
        set((s) => ({ reusables: { ...s.reusables, [id]: item } }));
        return item;
      },
      updateReusable(id, patch) {
        set((s) => (s.reusables[id] ? { reusables: { ...s.reusables, [id]: { ...s.reusables[id], ...patch, updatedAt: now() } } } : s));
      },
      deleteReusable(id) {
        set((s) => {
          const reusables = { ...s.reusables };
          delete reusables[id];
          const site = { ...s.site };
          if (site.globalHeaderId === id) site.globalHeaderId = null;
          if (site.globalFooterId === id) site.globalFooterId = null;
          return { reusables, site };
        });
      },
      /** Pages that reference a reusable element. */
      reusableUsage(id) {
        return Object.values(get().pages).filter((p) => {
          let found = false;
          walk(p.elements, (n) => {
            if (n.type === 'global' && n.content?.refId === id) found = true;
            return !found;
          });
          return found;
        });
      },

      /* ------------------------------ media ------------------------------ */
      addMedia(item) {
        const media = { id: uid('media'), folder: 'Uploads', alt: '', createdAt: now(), ...item };
        set((s) => ({ media: [media, ...s.media] }));
        return media;
      },
      updateMedia(id, patch) {
        set((s) => ({ media: s.media.map((m) => (m.id === id ? { ...m, ...patch } : m)) }));
      },
      deleteMedia(id) {
        set((s) => ({ media: s.media.filter((m) => m.id !== id) }));
      },
      allMedia() {
        return [...get().media, ...BUILTIN_MEDIA];
      },

      /* ------------------------------ site ------------------------------- */
      updateSite(patch) {
        set((s) => ({ site: { ...s.site, ...patch } }));
      },
      setPref(key, value) {
        set((s) => ({ prefs: { ...s.prefs, [key]: value } }));
      },

      /** Ids used anywhere, for diagnostics. */
      allNodeIds(pageId) {
        return collectIds(get().pages[pageId]?.elements || []);
      },
    }),
    {
      name: STORAGE_KEY,
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      partialize: (s) => ({
        pages: s.pages,
        meta: s.meta,
        published: s.published,
        revisions: s.revisions,
        templates: s.templates,
        reusables: s.reusables,
        media: s.media,
        site: s.site,
        prefs: s.prefs,
      }),
    },
  ),
);

/** Combined template list: built-in registry + user templates. */
export function listAllTemplates(userTemplates) {
  return [...TemplateRegistry.list(), ...Object.values(userTemplates || {})];
}

export function getTemplate(id, userTemplates) {
  return userTemplates?.[id] || TemplateRegistry.get(id);
}

export function pageStatus(meta, dirty) {
  if (dirty) return { key: 'dirty', label: 'Unsaved changes' };
  if (!meta?.publishedFrom) return { key: 'draft', label: 'Draft saved' };
  if (meta.publishedFrom !== meta.savedAt) return { key: 'changed', label: 'Saved · not published' };
  return { key: 'published', label: 'Published' };
}
