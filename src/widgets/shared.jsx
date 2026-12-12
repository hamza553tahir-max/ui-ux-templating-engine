import { Icon } from './Icon.jsx';

/** Helpers shared by widget components. */

export const mediaUrl = (value) => (typeof value === 'string' ? value : value?.url || '');
export const mediaAlt = (value, fallback = '') => (typeof value === 'object' && value?.alt) || fallback;

/** Responsive, lazy-loaded image. */
export function Img({ src, alt = '', className, eager = false, ...rest }) {
  const url = mediaUrl(src);
  if (!url) return <div className={`te-img-placeholder ${className || ''}`} role="img" aria-label={alt || 'Image placeholder'} />;
  return <img src={url} alt={mediaAlt(src, alt)} className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" {...rest} />;
}

/** Parses "Label | /url" lines into [{ label, url }]. */
export function parseLinks(text) {
  return String(text || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, url = '#'] = line.split('|').map((s) => s.trim());
      return { label, url };
    });
}

export const lines = (text) =>
  String(text || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

export const csv = (text) =>
  String(text ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s !== '');

export function ButtonLink({ text, url = '#', variant = 'primary', size = 'md', icon, iconPosition = 'right', newTab, className = '', children }) {
  if (!text && !children) return null;
  return (
    <a
      className={`te-btn te-btn--${variant} te-btn--${size} ${className}`}
      href={url || '#'}
      target={newTab ? '_blank' : undefined}
      rel={newTab ? 'noopener noreferrer' : undefined}
    >
      {icon && iconPosition === 'left' && <Icon name={icon} size={size === 'lg' ? 20 : 16} />}
      {children || <span>{text}</span>}
      {icon && iconPosition !== 'left' && <Icon name={icon} size={size === 'lg' ? 20 : 16} />}
    </a>
  );
}

export function SectionHeading({ node, content, eyebrowField = 'eyebrow', titleField = 'title', subtitleField = 'subtitle', Editable }) {
  const eyebrow = content[eyebrowField];
  const title = content[titleField];
  const subtitle = content[subtitleField];
  if (!eyebrow && !title && !subtitle) return null;
  return (
    <header className="te-section-head">
      {eyebrow && <Editable node={node} field={eyebrowField} value={eyebrow} as="p" className="te-eyebrow" />}
      {title && <Editable node={node} field={titleField} value={title} as="h2" className="te-section-title" />}
      {subtitle && <Editable node={node} field={subtitleField} value={subtitle} as="p" className="te-section-subtitle" multiline />}
    </header>
  );
}

export function Stars({ rating = 5 }) {
  const n = Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
  return (
    <span className="te-stars" role="img" aria-label={`${n} out of 5 stars`}>
      {'★★★★★'.slice(0, n)}
      <span className="te-stars__off">{'★★★★★'.slice(n)}</span>
    </span>
  );
}

/** Builds grid-template-columns CSS for a responsive `columns` control. */
export const gridColumns = (selector = '& .te-grid') => ({
  selector,
  property: 'grid-template-columns',
  format: (v) => `repeat(${Number(v) || 1}, minmax(0, 1fr))`,
});

export const columnsControl = (desktop = 3, tablet = 2, mobile = 1, selector) => ({
  type: 'number',
  label: 'Columns',
  responsive: true,
  min: 1,
  max: 6,
  defaultValue: { desktop, tablet, mobile },
  css: gridColumns(selector),
});

export const gapControl = (defaultValue = '24px', selector = '& .te-grid') => ({
  type: 'dimension',
  label: 'Gap',
  responsive: true,
  units: ['px', 'rem'],
  defaultValue,
  css: { selector, property: 'gap', format: (v) => (typeof v === 'number' ? `${v}px` : v) },
});

export { Icon };
