import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Menu, Plus, Undo2, Redo2, Monitor, Tablet, Smartphone, Layers, Eye, EyeOff, Save, Rocket, ChevronDown, LayoutDashboard, LayoutTemplate,
  History, FileJson, FileUp, FileDown, Image as ImageIcon, Keyboard, Moon, Sun, Settings2, ExternalLink, Palette, BookmarkPlus, Globe, CircleDot, X,
} from 'lucide-react';
import { ThemeRegistry } from '../../engine/ThemeEngine.js';
import { ComponentRegistry } from '../../engine/ComponentRegistry.js';
import { normalizePage } from '../../engine/ConfigValidator.js';
import { renderPageToHtml } from '../../engine/HtmlExporter.js';
import { cloneWithNewIds } from '../../engine/tree.js';
import * as tree from '../../engine/tree.js';
import { deepClone, deepMerge, slugify } from '../../engine/utils.js';
import { useEditorStore } from '../store/editorStore.js';
import { useSiteStore, pageStatus, inlineGlobals } from '../store/siteStore.js';
import { useShortcuts } from '../hooks/useShortcuts.js';
import { onStorageError } from '../store/storage.js';
import { downloadText } from '../../utilities/download.js';
import { Canvas } from './Canvas.jsx';
import { ElementsPanel } from './ElementsPanel.jsx';
import { PropertiesPanel } from './PropertiesPanel.jsx';
import { SiteSettings } from './SiteSettings.jsx';
import { Navigator } from './Navigator.jsx';
import { MediaLibrary } from './MediaLibrary.jsx';
import { Modal } from './Modal.jsx';
import { TemplatesModal, SaveTemplateModal, SaveReusableModal, RevisionsModal, ShortcutsModal, ImportModal } from './Modals.jsx';
import { templateToPage } from '../../pages/TemplateThumb.jsx';

const DEVICES = [
  { id: 'desktop', label: 'Desktop', Icon: Monitor },
  { id: 'tablet', label: 'Tablet', Icon: Tablet },
  { id: 'mobile', label: 'Mobile', Icon: Smartphone },
];

function usePalette(themeId, tokens) {
  return useMemo(() => {
    const resolved = ThemeRegistry.resolveTokens(themeId, tokens);
    return Object.entries(resolved.colors || {}).map(([name, hex]) => ({ name, hex, value: `var(--te-color-${name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()})` }));
  }, [themeId, tokens]);
}

/**
 * The visual builder: toolbar, left panel (elements / properties / site),
 * live canvas, and the structure navigator.
 */
export function Editor({ kind = 'page', docId }) {
  const navigate = useNavigate();
  const pages = useSiteStore((s) => s.pages);
  const meta = useSiteStore((s) => s.meta[docId]);
  const reusables = useSiteStore((s) => s.reusables);
  const site = useSiteStore((s) => s.site);
  const prefs = useSiteStore((s) => s.prefs);
  const revisions = useSiteStore((s) => s.revisions[docId]);
  const published = useSiteStore((s) => s.published[docId]);
  const siteActions = useSiteStore.getState();

  const page = useEditorStore((s) => s.history.present);
  const dirty = useEditorStore((s) => s.history.present !== s.savedPage);
  const canUndo = useEditorStore((s) => s.history.past.length > 0);
  const canRedo = useEditorStore((s) => s.history.future.length > 0);
  const device = useEditorStore((s) => s.device);
  const leftTab = useEditorStore((s) => s.leftTab);
  const navigatorOpen = useEditorStore((s) => s.navigatorOpen);
  const preview = useEditorStore((s) => s.preview);
  const notice = useEditorStore((s) => s.notice);
  const es = useEditorStore.getState;

  const [modal, setModal] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [publishMenu, setPublishMenu] = useState(false);
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [mediaPicker, setMediaPicker] = useState(null);
  const [loaded, setLoaded] = useState(false);

  /* ----------------------------- load document ----------------------------- */
  useEffect(() => {
    const state = useSiteStore.getState();
    if (kind === 'page') {
      const doc = state.pages[docId];
      if (doc) es().load(doc, { kind });
      setLoaded(Boolean(doc));
    } else {
      const item = state.reusables[docId];
      if (item) es().load(normalizePage({ id: item.id, name: item.name, theme: 'light', elements: [item.node], settings: { showGlobalHeader: false, showGlobalFooter: false } }, ComponentRegistry), { kind });
      setLoaded(Boolean(item));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kind, docId]);

  useEffect(() => {
    const warn = (e) => {
      if (useEditorStore.getState().history.present !== useEditorStore.getState().savedPage) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, []);

  // Surface persistence failures (e.g. storage quota full after large uploads).
  useEffect(
    () =>
      onStorageError((error) => {
        const full = /quota/i.test(error?.name || '') || /quota/i.test(error?.message || '');
        useEditorStore.getState().notify(full ? 'Browser storage is full. Delete unused media or export your pages.' : `Could not save to storage: ${error?.message || 'unknown error'}`, 'error');
      }),
    [],
  );

  /* ------------------------------- actions -------------------------------- */
  const save = useCallback(() => {
    const current = es().history.present;
    try {
      if (es().docKind === 'reusable') {
        const els = current.elements;
        const node = els.length === 1 ? els[0] : ComponentRegistry.createNode('container', { children: els });
        useSiteStore.getState().updateReusable(current.id, { node, name: current.name });
        es().markSaved(current);
        es().notify('Reusable element saved. Every page using it is updated.', 'success');
        return current;
      }
      const saved = useSiteStore.getState().savePage(current);
      es().markSaved(saved);
      es().notify('Page saved', 'success');
      return saved;
    } catch (e) {
      es().notify(e.message, 'error');
      return null;
    }
  }, [es]);

  const publish = useCallback(() => {
    if (es().docKind !== 'page') return;
    const saved = es().history.present !== es().savedPage ? save() : es().history.present;
    if (!saved) return;
    useSiteStore.getState().publishPage(saved.id);
    es().notify(`Published to /site/${saved.slug}`, 'success');
    setPublishMenu(false);
  }, [es, save]);

  const togglePreview = useCallback(() => es().setPreview(!es().preview), [es]);
  useShortcuts({ onSave: save, onPreview: togglePreview });

  const library = reusables;
  const header = kind === 'page' && site.globalHeaderId ? reusables[site.globalHeaderId]?.node : null;
  const footer = kind === 'page' && site.globalFooterId ? reusables[site.globalFooterId]?.node : null;
  const palette = usePalette(page.theme, deepMerge(site.tokens || {}, page.settings?.tokens || {}));
  const context = useMemo(() => ({ palette, openMedia: (cb) => setMediaPicker(() => cb) }), [palette]);
  const status = kind === 'page' ? pageStatus(meta, dirty) : { key: dirty ? 'dirty' : 'draft', label: dirty ? 'Unsaved changes' : 'Saved' };

  const onSaveReusable = useCallback((node) => setModal({ type: 'reusable', node }), []);
  const onEditGlobal = useCallback(
    (refId) => {
      if (es().history.present !== es().savedPage && !window.confirm('You have unsaved changes. Leave without saving?')) return;
      navigate(`/editor/reusable/${refId}`);
    },
    [es, navigate],
  );
  const onOpenTemplates = useCallback(() => setModal({ type: 'templates' }), []);

  const go = (path) => {
    if (dirty && !window.confirm('You have unsaved changes. Leave without saving?')) return;
    navigate(path);
  };

  const exportJson = () => downloadText(`${slugify(page.name)}.json`, JSON.stringify({ kind: 'te-page', schema: 1, page }, null, 2));
  const exportHtml = async () => {
    const doc = { ...page, elements: inlineGlobals(page.elements, reusables), settings: { ...page.settings, tokens: deepMerge(site.tokens || {}, page.settings?.tokens || {}) } };
    const html = await renderPageToHtml(doc, { header, footer, origin: window.location.origin });
    downloadText(`${slugify(page.name)}.html`, html, 'text/html');
  };

  const menuItems = [
    { icon: LayoutDashboard, label: 'All pages (dashboard)', run: () => go('/') },
    kind === 'page' && { icon: LayoutTemplate, label: 'Apply template…', run: () => setModal({ type: 'templates' }) },
    kind === 'page' && { icon: BookmarkPlus, label: 'Save page as template…', run: () => setModal({ type: 'save-template' }) },
    kind === 'page' && { icon: History, label: 'Revision history…', run: () => setModal({ type: 'revisions' }) },
    { icon: Palette, label: 'Site settings (global styles)', run: () => es().setLeftTab('site') },
    { icon: Settings2, label: 'Page settings', run: () => (es().select(null), es().setLeftTab('properties')) },
    { icon: ImageIcon, label: 'Media library…', run: () => setModal({ type: 'media' }) },
    kind === 'page' && { icon: FileUp, label: 'Import page JSON…', run: () => setModal({ type: 'import' }) },
    { icon: FileJson, label: 'Export page JSON', run: exportJson },
    kind === 'page' && { icon: FileDown, label: 'Export static HTML', run: exportHtml },
    { icon: Keyboard, label: 'Keyboard shortcuts', run: () => setModal({ type: 'shortcuts' }) },
    { icon: prefs.editorTheme === 'dark' ? Sun : Moon, label: prefs.editorTheme === 'dark' ? 'Light editor theme' : 'Dark editor theme', run: () => siteActions.setPref('editorTheme', prefs.editorTheme === 'dark' ? 'light' : 'dark') },
  ].filter(Boolean);

  if (!loaded) {
    return (
      <div className={`ed-root ed-theme-${prefs.editorTheme} ed-missing-doc`}>
        <div className="ed-empty-state">
          <h1>{kind === 'page' ? 'Page not found' : 'Reusable element not found'}</h1>
          <p className="ed-muted">It may have been deleted.</p>
          <Link className="ed-btn ed-btn--primary" to="/">
            Back to dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`ed-root ed-theme-${prefs.editorTheme} ${preview ? 'is-previewing' : ''}`}>
      {/* ------------------------------ Toolbar ------------------------------ */}
      <header className="ed-topbar" role="banner">
        <div className="ed-topbar__group">
          <div className="ed-menu">
            <button type="button" className="ed-icon-btn ed-icon-btn--lg" aria-label="Main menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>
              <Menu size={18} />
            </button>
            {menuOpen && (
              <>
                <div className="ed-menu__scrim" onClick={() => setMenuOpen(false)} />
                <ul className="ed-menu__list" role="menu">
                  {menuItems.map((item) => (
                    <li key={item.label} role="none">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuOpen(false);
                          item.run();
                        }}
                      >
                        <item.icon size={15} /> {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
          <Link to="/" className="ed-brand" onClick={(e) => (e.preventDefault(), go('/'))} title="Dashboard">
            <span className="ed-brand__mark" />
            <span className="ed-brand__name">Builder</span>
          </Link>
          {kind === 'page' ? (
            <select className="ed-input ed-page-select" aria-label="Page" value={docId} onChange={(e) => go(`/editor/${e.target.value}`)}>
              {Object.values(pages).map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          ) : (
            <span className="ed-pill ed-pill--accent">
              <Layers size={13} /> Editing reusable: {page.name}
            </span>
          )}
          <button type="button" className={`ed-icon-btn ed-icon-btn--lg ${leftTab === 'elements' && !leftCollapsed ? 'is-active' : ''}`} title="Add element" aria-label="Add element" onClick={() => (setLeftCollapsed(false), es().setLeftTab('elements'), es().setPreview(false))}>
            <Plus size={18} />
          </button>
          <span className="ed-sep" />
          <button type="button" className="ed-icon-btn ed-icon-btn--lg" title="Undo (Ctrl+Z)" aria-label="Undo" disabled={!canUndo} onClick={() => es().undo()}>
            <Undo2 size={17} />
          </button>
          <button type="button" className="ed-icon-btn ed-icon-btn--lg" title="Redo (Ctrl+Shift+Z)" aria-label="Redo" disabled={!canRedo} onClick={() => es().redo()}>
            <Redo2 size={17} />
          </button>
        </div>

        <div className="ed-topbar__group ed-devices" role="radiogroup" aria-label="Device preview">
          {DEVICES.map(({ id, label, Icon }) => (
            <button key={id} type="button" role="radio" aria-checked={device === id} aria-label={label} title={`${label} view`} className={`ed-icon-btn ed-icon-btn--lg ${device === id ? 'is-active' : ''}`} onClick={() => es().setDevice(id)}>
              <Icon size={17} />
            </button>
          ))}
        </div>

        <div className="ed-topbar__group">
          <span className={`ed-status ed-status--${status.key}`} role="status" aria-live="polite" data-testid="page-status">
            <CircleDot size={11} /> {status.label}
          </span>
          <button type="button" className={`ed-icon-btn ed-icon-btn--lg ${navigatorOpen ? 'is-active' : ''}`} title="Navigator" aria-label="Toggle navigator" aria-pressed={navigatorOpen} onClick={() => es().toggleNavigator()}>
            <Layers size={17} />
          </button>
          <button type="button" className={`ed-btn ${preview ? 'is-active' : ''}`} onClick={togglePreview} title="Preview (Ctrl+Shift+P)">
            {preview ? <EyeOff size={15} /> : <Eye size={15} />} {preview ? 'Exit preview' : 'Preview'}
          </button>
          {kind === 'page' && (
            <a className="ed-icon-btn ed-icon-btn--lg" href={`/preview/${docId}`} target="_blank" rel="noreferrer" title="Open saved draft in a new tab" aria-label="Open preview in new tab">
              <ExternalLink size={16} />
            </a>
          )}
          <button type="button" className="ed-btn" onClick={save} disabled={!dirty} title="Save (Ctrl+S)">
            <Save size={15} /> Save
          </button>
          {kind === 'page' && (
            <div className="ed-split">
              <button type="button" className="ed-btn ed-btn--primary" onClick={publish}>
                <Rocket size={15} /> Publish
              </button>
              <button type="button" className="ed-btn ed-btn--primary ed-split__toggle" aria-label="Publish options" aria-expanded={publishMenu} onClick={() => setPublishMenu(!publishMenu)}>
                <ChevronDown size={14} />
              </button>
              {publishMenu && (
                <>
                  <div className="ed-menu__scrim" onClick={() => setPublishMenu(false)} />
                  <ul className="ed-menu__list ed-menu__list--right" role="menu">
                    <li role="none">
                      <button type="button" role="menuitem" onClick={publish}>
                        <Rocket size={15} /> Save and publish
                      </button>
                    </li>
                    {published && (
                      <>
                        <li role="none">
                          <a role="menuitem" href={`/site/${published.page.slug}`} target="_blank" rel="noreferrer" onClick={() => setPublishMenu(false)}>
                            <Globe size={15} /> View live page
                          </a>
                        </li>
                        <li role="none">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => {
                              siteActions.unpublishPage(docId);
                              setPublishMenu(false);
                              es().notify('Page unpublished');
                            }}
                          >
                            <EyeOff size={15} /> Unpublish
                          </button>
                        </li>
                      </>
                    )}
                    <li role="none">
                      <button type="button" role="menuitem" onClick={() => (setPublishMenu(false), exportHtml())}>
                        <FileDown size={15} /> Download HTML
                      </button>
                    </li>
                  </ul>
                </>
              )}
            </div>
          )}
        </div>
      </header>

      {/* ------------------------------ Workspace ------------------------------ */}
      <div className="ed-workspace">
        {!preview && (
          <aside className={`ed-left ${leftCollapsed ? 'is-collapsed' : ''}`} aria-label="Elements and properties">
            <div className="ed-left__tabs">
              <div className="ed-left__tablist" role="tablist" aria-label="Left panel">
              {[
                ['elements', 'Elements'],
                ['properties', 'Properties'],
                ['site', 'Site'],
              ].map(([id, label]) => (
                <button key={id} type="button" role="tab" aria-selected={leftTab === id} className={`ed-tab ${leftTab === id ? 'is-active' : ''}`} onClick={() => es().setLeftTab(id)}>
                  {label}
                </button>
              ))}
              </div>
              <button type="button" className="ed-icon-btn" aria-label={leftCollapsed ? 'Expand panel' : 'Collapse panel'} title="Collapse panel" onClick={() => setLeftCollapsed(!leftCollapsed)}>
                <ChevronDown size={14} className={leftCollapsed ? 'is-rot-270' : 'is-rot-90'} />
              </button>
            </div>
            {!leftCollapsed && (
              <div className="ed-left__body">
                {leftTab === 'elements' && <ElementsPanel reusables={reusables} />}
                {leftTab === 'properties' && <PropertiesPanel context={context} />}
                {leftTab === 'site' && <SiteSettings context={context} />}
              </div>
            )}
          </aside>
        )}
        <main className="ed-center" aria-label="Canvas">
          <Canvas library={library} header={header} footer={footer} siteTokens={site.tokens} onSaveReusable={onSaveReusable} onEditGlobal={onEditGlobal} onOpenTemplates={kind === 'page' ? onOpenTemplates : undefined} />
        </main>
        {navigatorOpen && !preview && <Navigator onClose={() => es().toggleNavigator()} />}
      </div>

      {notice && (
        <div className={`ed-toast ed-toast--${notice.tone}`} role="status">
          {notice.message}
          <button type="button" className="ed-icon-btn" aria-label="Dismiss" onClick={() => useEditorStore.setState({ notice: null })}>
            <X size={14} />
          </button>
        </div>
      )}

      {/* ------------------------------ Modals ------------------------------ */}
      {modal?.type === 'templates' && (
        <TemplatesModal
          onClose={() => setModal(null)}
          onApply={(t) => {
            const doc = templateToPage(t);
            es().commit((p) => ({ ...p, theme: doc.theme, template: t.id, data: deepClone(doc.data || {}), settings: { ...p.settings, ...deepClone(doc.settings), seo: p.settings.seo }, elements: doc.elements.map(cloneWithNewIds) }), { select: null });
            setModal(null);
            es().notify(`Applied “${t.name}”. Undo with Ctrl+Z.`, 'success');
          }}
        />
      )}
      {modal?.type === 'save-template' && (
        <SaveTemplateModal
          defaultName={`${page.name} template`}
          onClose={() => setModal(null)}
          onSave={(opts) => {
            siteActions.saveAsTemplate(page, opts);
            setModal(null);
            es().notify(`Template “${opts.name}” saved`, 'success');
          }}
        />
      )}
      {modal?.type === 'reusable' && (
        <SaveReusableModal
          node={modal.node}
          defaultName={modal.node.label || ComponentRegistry.resolve(modal.node.type)?.name || 'Element'}
          onClose={() => setModal(null)}
          onSave={({ name, kind: itemKind, replace }) => {
            const item = siteActions.addReusable(modal.node, { name, kind: itemKind });
            if (replace) {
              const ref = ComponentRegistry.createNode('global', { content: { refId: item.id }, label: name });
              es().commit((p) => {
                const loc = tree.findParent(p.elements, modal.node.id);
                if (!loc) return p;
                const [without] = tree.removeNode(p.elements, modal.node.id);
                return { ...p, elements: tree.insertNode(without, loc.parentId, loc.index, ref) };
              }, { select: ref.id });
            }
            if (itemKind === 'header' && !site.globalHeaderId && window.confirm('Use this as the global header on every page?')) siteActions.updateSite({ globalHeaderId: item.id });
            if (itemKind === 'footer' && !site.globalFooterId && window.confirm('Use this as the global footer on every page?')) siteActions.updateSite({ globalFooterId: item.id });
            setModal(null);
            es().notify(`Saved “${name}” to reusable elements`, 'success');
          }}
        />
      )}
      {modal?.type === 'revisions' && (
        <RevisionsModal
          revisions={revisions}
          onClose={() => setModal(null)}
          onRestore={(r) => {
            es().commit(() => ({ ...deepClone(r.page) }), { select: null });
            setModal(null);
            es().notify('Revision restored. Save to keep it, or undo.', 'success');
          }}
        />
      )}
      {modal?.type === 'shortcuts' && <ShortcutsModal onClose={() => setModal(null)} />}
      {modal?.type === 'import' && (
        <ImportModal
          title="Import page JSON into this page"
          onClose={() => setModal(null)}
          onImport={(text) => {
            const parsed = JSON.parse(text);
            const raw = parsed?.kind === 'te-page' ? parsed.page : parsed?.kind === 'te-template' ? parsed.template.page : parsed;
            const doc = normalizePage({ ...raw, id: page.id, name: raw.name || page.name }, ComponentRegistry);
            es().commit((p) => ({ ...p, theme: doc.theme || p.theme, settings: doc.settings, data: doc.data, elements: doc.elements.map(cloneWithNewIds) }), { select: null });
            setModal(null);
            es().notify('Imported. Save to keep the changes.', 'success');
          }}
        />
      )}
      {modal?.type === 'media' && (
        <Modal title="Media library" size="xl" onClose={() => setModal(null)}>
          <MediaLibrary />
        </Modal>
      )}
      {mediaPicker && (
        <Modal title="Choose an image" size="xl" onClose={() => setMediaPicker(null)}>
          <MediaLibrary
            onPick={(item) => {
              mediaPicker(item);
              setMediaPicker(null);
            }}
          />
        </Modal>
      )}
    </div>
  );
}
