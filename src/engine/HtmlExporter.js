import { createElement } from 'react';
import { PageRenderer } from './TemplateRenderer.jsx';
import { escapeHtml, interpolate } from './utils.js';
import { getBaseCss } from './baseStyles.js';

/**
 * Produces a standalone, production HTML document for a page: semantic markup from the
 * same widget components the editor uses, the base widget CSS, the page's scoped
 * responsive CSS (media queries) and SEO metadata. No editor code or controls are
 * included, and interactive widgets rely on native HTML (details, popover, CSS), so the
 * output needs no JavaScript.
 */
export async function renderPageToHtml(page, { library = {}, header = null, footer = null, data, origin = '', lang = 'en' } = {}) {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const markup = renderToStaticMarkup(
    createElement(PageRenderer, { page, library, header, footer, data, mode: 'production', cssMode: 'media' }),
  );
  return buildDocument({ page, markup, origin, lang, data });
}

/** SEO fields with `{{ data.x }}` placeholders resolved. */
export function resolveSeo(page, data) {
  const scope = { data: { ...(page.data || {}), ...(data || {}) }, page: { name: page.name, slug: page.slug } };
  return interpolate(page.settings?.seo || {}, scope);
}

export function buildDocument({ page, markup, origin = '', lang = 'en', data }) {
  const seo = resolveSeo(page, data);
  const title = seo.title || page.name || 'Untitled page';
  const absolute = (html) =>
    origin ? html.replace(/(src|href|poster)="\/(?!\/)/g, `$1="${origin}/`).replace(/url\(&quot;\/(?!\/)/g, `url(&quot;${origin}/`).replace(/url\("\/(?!\/)/g, `url("${origin}/`) : html;
  const meta = [
    `<meta charset="utf-8">`,
    `<meta name="viewport" content="width=device-width, initial-scale=1">`,
    `<title>${escapeHtml(title)}</title>`,
    seo.description && `<meta name="description" content="${escapeHtml(seo.description)}">`,
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    seo.description && `<meta property="og:description" content="${escapeHtml(seo.description)}">`,
    seo.ogImage && `<meta property="og:image" content="${escapeHtml(absolute(`src="${seo.ogImage}"`).slice(5, -1))}">`,
    `<meta name="generator" content="UI/UX Templating Engine">`,
  ]
    .filter(Boolean)
    .join('\n    ');
  return `<!doctype html>
<html lang="${escapeHtml(lang)}">
  <head>
    ${meta}
    <style>${getBaseCss('media')}
html,body{margin:0;padding:0}</style>
  </head>
  <body>
${absolute(markup)}
  </body>
</html>
`;
}
