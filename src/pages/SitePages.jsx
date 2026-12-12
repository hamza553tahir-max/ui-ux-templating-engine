import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { PageRenderer } from '../engine/TemplateRenderer.jsx';
import { ThemeRegistry } from '../engine/ThemeEngine.js';
import { deepMerge } from '../engine/utils.js';
import { resolveSeo } from '../engine/HtmlExporter.js';
import { useSiteStore, getTemplate } from '../editor/store/siteStore.js';
import { templateToPage } from './TemplateThumb.jsx';

function useDocumentMeta(page) {
  useEffect(() => {
    if (!page) return undefined;
    const prev = document.title;
    const seo = resolveSeo(page);
    document.title = seo.title || page.name;
    let meta = document.querySelector('meta[name="description"]');
    const prevDesc = meta?.getAttribute('content');
    if (meta && seo.description) meta.setAttribute('content', seo.description);
    return () => {
      document.title = prev;
      if (meta && prevDesc != null) meta.setAttribute('content', prevDesc);
    };
  }, [page]);
}

function NotFound({ title, text }) {
  return (
    <div className="site-404">
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/">Go to the dashboard</Link>
    </div>
  );
}

/** /site/:slug: the published production page (no editor code, media queries). */
export function PublishedSite() {
  const { slug } = useParams();
  const published = useSiteStore((s) => s.published);
  const entry = Object.values(published).find((p) => p.page.slug === slug);
  useDocumentMeta(entry?.page);
  if (!entry) return <NotFound title="Page not published" text={`Nothing is published at /site/${slug}.`} />;
  return <PageRenderer page={entry.page} header={entry.header} footer={entry.footer} cssMode="media" />;
}

/** /preview/:id: the latest saved draft, rendered exactly like production. */
export function PreviewPage() {
  const { id } = useParams();
  const page = useSiteStore((s) => s.pages[id]);
  const reusables = useSiteStore((s) => s.reusables);
  const site = useSiteStore((s) => s.site);
  const doc = useMemo(() => page && { ...page, settings: { ...page.settings, tokens: deepMerge(site.tokens || {}, page.settings?.tokens || {}) } }, [page, site.tokens]);
  useDocumentMeta(doc);
  if (!doc) return <NotFound title="Page not found" text="This draft does not exist." />;
  return (
    <>
      <PageRenderer page={doc} library={reusables} header={site.globalHeaderId ? reusables[site.globalHeaderId]?.node : null} footer={site.globalFooterId ? reusables[site.globalFooterId]?.node : null} cssMode="media" />
      <div className="preview-pill" role="note">
        Draft preview · <Link to={`/editor/${id}`}>Back to editor</Link>
      </div>
    </>
  );
}

/** /templates/:id: template demo with live theme switching. */
export function TemplatePreview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const userTemplates = useSiteStore((s) => s.templates);
  const template = getTemplate(id, userTemplates);
  const [theme, setTheme] = useState(null);
  const page = useMemo(() => (template ? templateToPage(template) : null), [template]);
  if (!page) return <NotFound title="Template not found" text={`No template “${id}”.`} />;
  const doc = theme ? { ...page, theme, settings: { ...page.settings, tokens: {} } } : page;
  return (
    <>
      <div className="tpl-bar">
        <Link to="/">← Dashboard</Link>
        <strong>{template.name}</strong>
        <label>
          Theme{' '}
          <select value={theme || ''} onChange={(e) => setTheme(e.target.value || null)} aria-label="Switch theme">
            <option value="">Template default ({template.theme})</option>
            {ThemeRegistry.list().map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
        </label>
        <button
          type="button"
          onClick={() => {
            const p = useSiteStore.getState().createPage({ name: template.name, templateId: template.id });
            navigate(`/editor/${p.id}`);
          }}
        >
          Use this template
        </button>
      </div>
      <PageRenderer page={doc} cssMode="media" />
    </>
  );
}
