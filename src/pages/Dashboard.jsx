import { useMemo, useState } from 'react';
import { CardButton } from '../editor/components/CardButton.jsx';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, FileUp, Pencil, Eye, Globe, Copy, Trash2, Download, LayoutTemplate, Layers, Image as ImageIcon, BookOpen, FileText, Moon, Sun, PenLine } from 'lucide-react';
import { TemplateRegistry } from '../engine/TemplateRegistry.js';
import { useSiteStore, listAllTemplates, pageStatus } from '../editor/store/siteStore.js';
import { TemplateThumb } from './TemplateThumb.jsx';
import { Modal } from '../editor/components/Modal.jsx';
import { ImportModal } from '../editor/components/Modals.jsx';
import { MediaLibrary } from '../editor/components/MediaLibrary.jsx';
import { downloadText } from '../utilities/download.js';
import { slugify, deepMerge } from '../engine/utils.js';

function NewPageModal({ templates, initialTemplate = 'blank', onCreate, onClose }) {
  const [name, setName] = useState('Home');
  const [templateId, setTemplateId] = useState(initialTemplate);
  return (
    <Modal
      title="Create a new page"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ed-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-btn ed-btn--primary" disabled={!name.trim()} onClick={() => onCreate({ name: name.trim(), templateId: templateId === 'blank' ? null : templateId })}>
            Create and open editor
          </button>
        </>
      }
    >
      <label className="ed-field">
        <span className="ed-field__label">Page name</span>
        <input className="ed-input" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
      </label>
      <p className="ed-field__label">Start from</p>
      <div className="ed-template-grid">
        <CardButton  className={`ed-template-card ${templateId === 'blank' ? 'is-selected' : ''}`} onClick={() => setTemplateId('blank')} aria-pressed={templateId === 'blank'}>
          <div className="ed-thumb ed-thumb--blank">
            <Plus size={28} />
          </div>
          <strong>Blank page</strong>
          <span className="ed-muted ed-small">Start from scratch</span>
        </CardButton>
        {templates.map((t) => (
          <CardButton key={t.id}  className={`ed-template-card ${templateId === t.id ? 'is-selected' : ''}`} onClick={() => setTemplateId(t.id)} aria-pressed={templateId === t.id}>
            <TemplateThumb template={t} />
            <strong>{t.name}</strong>
            <span className="ed-muted ed-small">{t.category}</span>
          </CardButton>
        ))}
      </div>
    </Modal>
  );
}

const TABS = [
  { id: 'pages', label: 'Pages', Icon: FileText },
  { id: 'templates', label: 'Templates', Icon: LayoutTemplate },
  { id: 'reusable', label: 'Reusable elements', Icon: Layers },
  { id: 'media', label: 'Media', Icon: ImageIcon },
];

export function Dashboard() {
  const navigate = useNavigate();
  const pages = useSiteStore((s) => s.pages);
  const meta = useSiteStore((s) => s.meta);
  const published = useSiteStore((s) => s.published);
  const userTemplates = useSiteStore((s) => s.templates);
  const reusables = useSiteStore((s) => s.reusables);
  const site = useSiteStore((s) => s.site);
  const prefs = useSiteStore((s) => s.prefs);
  const actions = useSiteStore.getState();
  const [tab, setTab] = useState('pages');
  const [modal, setModal] = useState(null);
  const templates = useMemo(() => listAllTemplates(userTemplates), [userTemplates]);
  const pageList = Object.values(pages).sort((a, b) => (meta[b.id]?.savedAt || 0) - (meta[a.id]?.savedAt || 0));
  const thumbPage = (p) => ({ ...p, settings: { ...p.settings, tokens: deepMerge(site.tokens || {}, p.settings?.tokens || {}) } });

  const create = ({ name, templateId }) => {
    const page = actions.createPage({ name, templateId });
    navigate(`/editor/${page.id}`);
  };

  return (
    <div className={`ed-root ed-theme-${prefs.editorTheme} dash`}>
      <header className="dash__top">
        <Link to="/" className="ed-brand">
          <span className="ed-brand__mark" />
          <span className="ed-brand__name">Template Studio</span>
        </Link>
        <nav className="dash__tabs" aria-label="Sections">
          {TABS.map(({ id, label, Icon }) => (
            <button key={id} type="button" className={`dash__tab ${tab === id ? 'is-active' : ''}`} aria-current={tab === id ? 'page' : undefined} onClick={() => setTab(id)}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </nav>
        <div className="dash__actions">
          <Link to="/docs/widgets" className="ed-btn ed-btn--ghost">
            <BookOpen size={15} /> Widget docs
          </Link>
          <button type="button" className="ed-icon-btn ed-icon-btn--lg" aria-label="Toggle editor theme" title="Toggle light/dark" onClick={() => actions.setPref('editorTheme', prefs.editorTheme === 'dark' ? 'light' : 'dark')}>
            {prefs.editorTheme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
          </button>
        </div>
      </header>

      <main className="dash__main">
        {tab === 'pages' && (
          <>
            <div className="dash__head">
              <div>
                <h1>Pages</h1>
                <p className="ed-muted">Build pages visually, save drafts, preview and publish.</p>
              </div>
              <div className="ed-row">
                <button type="button" className="ed-btn" onClick={() => setModal({ type: 'import-page' })}>
                  <FileUp size={15} /> Import
                </button>
                <button type="button" className="ed-btn ed-btn--primary" onClick={() => setModal({ type: 'new' })} data-testid="new-page">
                  <Plus size={15} /> New page
                </button>
              </div>
            </div>
            {pageList.length === 0 ? (
              <div className="dash__empty">
                <h2>Create your first page</h2>
                <p className="ed-muted">Start blank or pick one of the starter templates below.</p>
                <div className="ed-template-grid ed-template-grid--wide">
                  {templates.map((t) => (
                    <CardButton key={t.id}  className="ed-template-card" onClick={() => setModal({ type: 'new', templateId: t.id })}>
                      <TemplateThumb template={t} />
                      <strong>{t.name}</strong>
                      <span className="ed-muted ed-small">{t.description}</span>
                    </CardButton>
                  ))}
                </div>
              </div>
            ) : (
              <div className="dash__grid">
                {pageList.map((p) => {
                  const status = pageStatus(meta[p.id], false);
                  const live = published[p.id];
                  return (
                    <article key={p.id} className="dash__card" data-testid="page-card">
                      <div className="dash__thumb" role="link" tabIndex={0} aria-label={`Edit ${p.name}`} onClick={() => navigate(`/editor/${p.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/editor/${p.id}`)}>
                        <TemplateThumb page={thumbPage(p)} library={reusables} />
                      </div>
                      <div className="dash__card-body">
                        <div className="dash__card-title">
                          <strong>{p.name}</strong>
                          <span className={`ed-status ed-status--${status.key}`}>{status.label}</span>
                        </div>
                        <small className="ed-muted">
                          /{p.slug} · saved {meta[p.id]?.savedAt ? new Date(meta[p.id].savedAt).toLocaleString() : '—'}
                        </small>
                        <div className="dash__card-actions">
                          <Link to={`/editor/${p.id}`} className="ed-btn ed-btn--primary ed-btn--sm">
                            <Pencil size={13} /> Edit
                          </Link>
                          <a href={`/preview/${p.id}`} target="_blank" rel="noreferrer" className="ed-btn ed-btn--sm">
                            <Eye size={13} /> Preview
                          </a>
                          {live && (
                            <a href={`/site/${live.page.slug}`} target="_blank" rel="noreferrer" className="ed-btn ed-btn--sm">
                              <Globe size={13} /> Live
                            </a>
                          )}
                          <span className="ed-spacer" />
                          <button type="button" className="ed-icon-btn" title="Rename" aria-label={`Rename ${p.name}`} onClick={() => { const name = window.prompt('Page name', p.name); if (name?.trim()) actions.renamePage(p.id, name.trim()); }}>
                            <PenLine size={14} />
                          </button>
                          <button type="button" className="ed-icon-btn" title="Duplicate" aria-label={`Duplicate ${p.name}`} onClick={() => actions.duplicatePage(p.id)}>
                            <Copy size={14} />
                          </button>
                          <button type="button" className="ed-icon-btn" title="Export JSON" aria-label={`Export ${p.name}`} onClick={() => downloadText(`${slugify(p.name)}.json`, JSON.stringify({ kind: 'te-page', schema: 1, page: p }, null, 2))}>
                            <Download size={14} />
                          </button>
                          <button type="button" className="ed-icon-btn ed-icon-btn--danger" title="Delete" aria-label={`Delete ${p.name}`} onClick={() => window.confirm(`Delete “${p.name}”? This cannot be undone.`) && actions.deletePage(p.id)}>
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}

        {tab === 'templates' && (
          <>
            <div className="dash__head">
              <div>
                <h1>Templates</h1>
                <p className="ed-muted">{TemplateRegistry.list().length} starter templates plus your own. Each has its own layout, theme and components.</p>
              </div>
              <button type="button" className="ed-btn" onClick={() => setModal({ type: 'import-template' })}>
                <FileUp size={15} /> Import template
              </button>
            </div>
            <div className="dash__grid">
              {templates.map((t) => (
                <article key={t.id} className="dash__card">
                  <div className="dash__thumb" role="link" tabIndex={0} aria-label={`Preview ${t.name}`} onClick={() => navigate(`/templates/${t.id}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/templates/${t.id}`)}>
                    <TemplateThumb template={t} />
                  </div>
                  <div className="dash__card-body">
                    <div className="dash__card-title">
                      <strong>{t.name}</strong>
                      <span className="ed-pill">{t.builtIn ? t.category : 'custom'}</span>
                    </div>
                    <small className="ed-muted">{t.description}</small>
                    <div className="dash__card-actions">
                      <button type="button" className="ed-btn ed-btn--primary ed-btn--sm" onClick={() => setModal({ type: 'new', templateId: t.id })}>
                        <Plus size={13} /> Use
                      </button>
                      <Link to={`/templates/${t.id}`} className="ed-btn ed-btn--sm">
                        <Eye size={13} /> Preview
                      </Link>
                      <span className="ed-spacer" />
                      <button type="button" className="ed-icon-btn" title="Duplicate as custom template" aria-label={`Duplicate ${t.name}`} onClick={() => actions.duplicateTemplate(t.id)}>
                        <Copy size={14} />
                      </button>
                      <button type="button" className="ed-icon-btn" title="Export JSON" aria-label={`Export ${t.name}`} onClick={() => downloadText(`${t.id}.template.json`, JSON.stringify({ kind: 'te-template', schema: 1, template: t }, null, 2))}>
                        <Download size={14} />
                      </button>
                      {!t.builtIn && (
                        <button type="button" className="ed-icon-btn ed-icon-btn--danger" title="Delete" aria-label={`Delete ${t.name}`} onClick={() => window.confirm(`Delete template “${t.name}”?`) && actions.deleteTemplate(t.id)}>
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {tab === 'reusable' && (
          <>
            <div className="dash__head">
              <div>
                <h1>Reusable elements</h1>
                <p className="ed-muted">Global widgets and sections. Edit one and every linked copy updates.</p>
              </div>
            </div>
            {Object.keys(reusables).length === 0 ? (
              <p className="ed-muted">Nothing saved yet. In the editor, select an element and click the bookmark icon in its toolbar.</p>
            ) : (
              <table className="dash__table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Type</th>
                    <th>Used on</th>
                    <th>Global</th>
                    <th aria-label="Actions" />
                  </tr>
                </thead>
                <tbody>
                  {Object.values(reusables).map((r) => (
                    <tr key={r.id}>
                      <td>
                        <strong>{r.name}</strong>
                      </td>
                      <td>{r.kind}</td>
                      <td>{actions.reusableUsage(r.id).length} pages</td>
                      <td>
                        <select className="ed-input ed-input--sm" aria-label={`Use ${r.name} globally`} value={site.globalHeaderId === r.id ? 'header' : site.globalFooterId === r.id ? 'footer' : ''} onChange={(e) => actions.updateSite({ globalHeaderId: e.target.value === 'header' ? r.id : site.globalHeaderId === r.id ? null : site.globalHeaderId, globalFooterId: e.target.value === 'footer' ? r.id : site.globalFooterId === r.id ? null : site.globalFooterId })}>
                          <option value="">—</option>
                          <option value="header">Global header</option>
                          <option value="footer">Global footer</option>
                        </select>
                      </td>
                      <td className="dash__row-actions">
                        <Link to={`/editor/reusable/${r.id}`} className="ed-btn ed-btn--sm">
                          <Pencil size={13} /> Edit
                        </Link>
                        <button type="button" className="ed-icon-btn" aria-label={`Rename ${r.name}`} onClick={() => { const name = window.prompt('Name', r.name); if (name?.trim()) actions.updateReusable(r.id, { name: name.trim() }); }}>
                          <PenLine size={14} />
                        </button>
                        <button type="button" className="ed-icon-btn ed-icon-btn--danger" aria-label={`Delete ${r.name}`} onClick={() => window.confirm(`Delete “${r.name}”? Linked copies will disappear from pages.`) && actions.deleteReusable(r.id)}>
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </>
        )}

        {tab === 'media' && (
          <>
            <div className="dash__head">
              <div>
                <h1>Media library</h1>
                <p className="ed-muted">Upload images once and use them anywhere. Images are stored in your browser.</p>
              </div>
            </div>
            <MediaLibrary />
          </>
        )}
      </main>

      {modal?.type === 'new' && <NewPageModal templates={templates} initialTemplate={modal.templateId || 'blank'} onCreate={create} onClose={() => setModal(null)} />}
      {modal?.type === 'import-page' && (
        <ImportModal
          title="Import a page (JSON)"
          onClose={() => setModal(null)}
          onImport={(text) => {
            const page = actions.importPage(text);
            setModal(null);
            navigate(`/editor/${page.id}`);
          }}
        />
      )}
      {modal?.type === 'import-template' && (
        <ImportModal
          title="Import a template (JSON)"
          onClose={() => setModal(null)}
          onImport={(text) => {
            actions.importTemplate(text);
            setModal(null);
          }}
        />
      )}
    </div>
  );
}
