import { useContext } from 'react';
import { RenderContext } from '../engine/RenderContext.js';
import { RenderNode } from '../engine/TemplateRenderer.jsx';
import { Icon } from './shared.jsx';

/* Custom HTML: rendered as-is. Only page authors can edit it; scripts in innerHTML do not execute. */
export const html = {
  id: 'html',
  name: 'Custom HTML',
  category: 'advanced',
  icon: 'Code',
  description: 'Paste your own HTML markup.',
  aliases: ['HTML', 'Embed'],
  component: ({ content }) => <div className="te-html" dangerouslySetInnerHTML={{ __html: content.code }} />,
  controls: {
    content: {
      code: { type: 'code', label: 'HTML', defaultValue: '<p style="padding:16px;border:1px dashed currentColor;border-radius:8px">Custom HTML block</p>' },
    },
  },
  docs: 'Raw HTML from the page author. Script tags are not executed in the editor or the React renderer.',
};

export const codeBlock = {
  id: 'code-block',
  name: 'Code Block',
  category: 'advanced',
  icon: 'Code2',
  description: 'Preformatted code snippet.',
  component: ({ content }) => (
    <figure className="te-code">
      {content.filename && <figcaption>{content.filename}</figcaption>}
      <pre>
        <code className={`language-${content.language}`}>{content.code}</code>
      </pre>
    </figure>
  ),
  controls: {
    content: {
      filename: { type: 'text', label: 'File name', defaultValue: 'example.js' },
      language: { type: 'select', label: 'Language', options: ['javascript', 'jsx', 'css', 'html', 'json', 'bash'], defaultValue: 'javascript' },
      code: { type: 'code', label: 'Code', defaultValue: "import { TemplateEngine } from './engine';\n\nconst page = TemplateEngine.render({\n  template: 'saas-landing',\n  theme: 'light',\n});" },
    },
  },
};

export const mapEmbed = {
  id: 'map',
  name: 'Map',
  category: 'advanced',
  icon: 'MapPin',
  description: 'Embedded map for an address.',
  component: ({ content }) => (
    <div className="te-map" style={{ height: content.height }}>
      <iframe title={`Map of ${content.address}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={`https://maps.google.com/maps?q=${encodeURIComponent(content.address)}&z=${content.zoom}&output=embed`} />
    </div>
  ),
  controls: {
    content: {
      address: { type: 'text', label: 'Address', defaultValue: 'Golden Gate Bridge, San Francisco' },
      zoom: { type: 'slider', label: 'Zoom', min: 1, max: 20, defaultValue: 13 },
      height: { type: 'text', label: 'Height', defaultValue: '360px' },
    },
  },
};

export const embed = {
  id: 'embed',
  name: 'Iframe Embed',
  category: 'advanced',
  icon: 'AppWindow',
  description: 'Embed any page in an iframe.',
  component: ({ content }) => (
    <div className="te-map" style={{ height: content.height }}>
      {content.url ? <iframe title={content.title} src={content.url} loading="lazy" /> : <div className="te-video__empty">Add a URL to embed</div>}
    </div>
  ),
  controls: {
    content: {
      url: { type: 'url', label: 'URL', defaultValue: '' },
      title: { type: 'text', label: 'Title', defaultValue: 'Embedded content' },
      height: { type: 'text', label: 'Height', defaultValue: '400px' },
    },
  },
};

const ALERT_ICON = { info: 'Info', success: 'Check', warning: 'Alert', error: 'X' };
export const alert = {
  id: 'alert',
  name: 'Alert',
  category: 'advanced',
  icon: 'Alert',
  description: 'Callout box for notices.',
  component: ({ content }) => (
    <div className={`te-alert te-alert--${content.variant}`} role={content.variant === 'error' ? 'alert' : 'note'}>
      <Icon name={ALERT_ICON[content.variant]} size={18} />
      <div>
        {content.title && <strong>{content.title}</strong>}
        <p>{content.text}</p>
      </div>
    </div>
  ),
  controls: {
    content: {
      variant: { type: 'select', label: 'Variant', options: ['info', 'success', 'warning', 'error'], defaultValue: 'info' },
      title: { type: 'text', label: 'Title', defaultValue: 'Heads up' },
      text: { type: 'textarea', label: 'Text', defaultValue: 'This is an informational message.' },
    },
  },
};

/* Reference to a reusable element in the library ("global widget"). Editing the library
   item updates every page that references it. Inner nodes are not selectable here. */
function GlobalRef({ content }) {
  const ctx = useContext(RenderContext);
  const ref = ctx.library?.[content.refId];
  if (!ref) return null;
  return (
    <RenderContext.Provider value={{ ...ctx, editor: null, mode: 'production' }}>
      <RenderNode node={ref.node} scope={{}} />
    </RenderContext.Provider>
  );
}

export const globalRef = {
  id: 'global',
  name: 'Global Element',
  category: 'advanced',
  icon: 'Layers',
  description: 'Linked copy of a reusable element.',
  hidden: true,
  component: GlobalRef,
  commonGroups: ['dimensions', 'attributes', 'responsive'],
  controls: { content: { refId: { type: 'text', label: 'Reusable element id', required: true } } },
};

export default [html, codeBlock, mapEmbed, embed, alert, globalRef];
