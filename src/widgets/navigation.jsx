import { Editable } from '../engine/Editable.jsx';
import { Icon, Img, ButtonLink, mediaUrl, parseLinks, lines } from './shared.jsx';
import { ICON_NAMES } from './Icon.jsx';

const linksField = (defaultValue) => ({
  type: 'repeater',
  label: 'Links',
  itemLabel: 'label',
  fields: { label: { type: 'text', label: 'Label' }, url: { type: 'url', label: 'URL' } },
  defaultValue,
});

/* Navbar: the mobile menu is a native popover, so it works without JavaScript. */
function Navbar({ node, content }) {
  const menuId = `menu-${node.id}`;
  const links = content.links || [];
  return (
    <nav className={`te-navbar te-navbar--${content.layout} ${content.transparent ? 'te-navbar--transparent' : ''}`} aria-label="Main">
      <a className="te-navbar__brand" href={content.logoUrl || '/'}>
        {mediaUrl(content.logoImage) ? <Img src={content.logoImage} alt={content.logoText} eager /> : <span className="te-navbar__mark" aria-hidden="true" />}
        <Editable node={node} field="logoText" value={content.logoText} />
      </a>
      <ul className="te-navbar__links">
        {links.map((l, i) => (
          <li key={i}>
            <a href={l.url || '#'}>{l.label}</a>
          </li>
        ))}
      </ul>
      <div className="te-navbar__actions">
        {content.secondaryText && (
          <a className="te-navbar__secondary" href={content.secondaryUrl || '#'}>
            {content.secondaryText}
          </a>
        )}
        <ButtonLink text={content.ctaText} url={content.ctaUrl} size="sm" className="te-navbar__cta" />
        <button type="button" className="te-navbar__toggle" popoverTarget={menuId} aria-label="Open menu">
          <Icon name="Menu" size={22} />
        </button>
      </div>
      <div id={menuId} popover="auto" className="te-navbar__drawer">
        <button type="button" className="te-navbar__close" popoverTarget={menuId} popoverTargetAction="hide" aria-label="Close menu">
          <Icon name="X" size={22} />
        </button>
        <ul>
          {links.map((l, i) => (
            <li key={i}>
              <a href={l.url || '#'}>{l.label}</a>
            </li>
          ))}
        </ul>
        <ButtonLink text={content.ctaText} url={content.ctaUrl} className="te-btn--block" />
      </div>
    </nav>
  );
}

export const navbar = {
  id: 'navbar',
  name: 'Navbar',
  category: 'navigation',
  icon: 'PanelTop',
  description: 'Site header with logo, links and mobile menu.',
  aliases: ['Navbar', 'Header', 'Navigation'],
  component: Navbar,
  tag: () => 'header',
  allowedParents: ['root', 'container'],
  controls: {
    content: {
      logoText: { type: 'text', label: 'Logo text', defaultValue: 'Brand' },
      logoImage: { type: 'media', label: 'Logo image' },
      logoUrl: { type: 'url', label: 'Logo link', defaultValue: '/' },
      links: linksField([
        { label: 'Features', url: '#features' },
        { label: 'Pricing', url: '#pricing' },
        { label: 'About', url: '#about' },
        { label: 'Contact', url: '#contact' },
      ]),
      secondaryText: { type: 'text', label: 'Secondary link', defaultValue: '' },
      secondaryUrl: { type: 'url', label: 'Secondary URL', defaultValue: '#' },
      ctaText: { type: 'text', label: 'Button text', defaultValue: 'Get started' },
      ctaUrl: { type: 'url', label: 'Button URL', defaultValue: '#' },
      layout: { type: 'select', label: 'Layout', options: ['split', 'centered'], defaultValue: 'split' },
      sticky: { type: 'toggle', label: 'Sticky', defaultValue: true, css: { property: ['position', 'top', 'z-index'], format: () => undefined } },
      transparent: { type: 'toggle', label: 'Transparent background', defaultValue: false },
    },
    style: {
      barBg: { type: 'color', label: 'Bar background', css: { selector: '& .te-navbar', property: 'background-color' } },
      linkColor: { type: 'color', label: 'Link color', css: { selector: '& .te-navbar__links a', property: 'color' } },
      barHeight: { type: 'dimension', label: 'Height', units: ['px'], css: { selector: '& .te-navbar', property: 'min-height' } },
    },
  },
  docs: 'Below the desktop breakpoint, links collapse into a native popover menu (no JavaScript). Sticky keeps the bar at the top while scrolling.',
};
// sticky emits three declarations through a custom formatter
navbar.controls.content.sticky.css = {
  property: 'position',
  format: (v) => (v ? 'sticky' : undefined),
};
navbar.controls.content.stickyTop = { type: 'dimension', label: 'Sticky offset', units: ['px'], defaultValue: '0px', showIf: { sticky: true }, css: { property: 'top', when: (v) => v.sticky } };

function SidebarMenu({ node, content }) {
  return (
    <nav className="te-sidenav" aria-label={content.title || 'Sidebar'}>
      {content.title && (
        <div className="te-sidenav__brand">
          <span className="te-navbar__mark" aria-hidden="true" />
          <Editable node={node} field="title" value={content.title} />
        </div>
      )}
      {content.sectionLabel && <p className="te-sidenav__label">{content.sectionLabel}</p>}
      <ul>
        {(content.items || []).map((item, i) => (
          <li key={i}>
            <a href={item.url || '#'} className={item.active ? 'is-active' : undefined} aria-current={item.active ? 'page' : undefined}>
              <Icon name={item.icon || 'Box'} size={18} />
              <span>{item.label}</span>
              {item.badge && <span className="te-sidenav__badge">{item.badge}</span>}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export const sidebarMenu = {
  id: 'sidebar-menu',
  name: 'Sidebar',
  category: 'navigation',
  icon: 'PanelLeft',
  description: 'Vertical navigation for apps and docs.',
  aliases: ['Sidebar', 'SideNav'],
  component: SidebarMenu,
  controls: {
    content: {
      title: { type: 'text', label: 'Title', defaultValue: 'Workspace' },
      sectionLabel: { type: 'text', label: 'Section label', defaultValue: 'Menu' },
      items: {
        type: 'repeater',
        label: 'Items',
        itemLabel: 'label',
        fields: {
          label: { type: 'text', label: 'Label' },
          icon: { type: 'icon', label: 'Icon', options: ICON_NAMES },
          url: { type: 'url', label: 'URL' },
          badge: { type: 'text', label: 'Badge' },
          active: { type: 'toggle', label: 'Active' },
        },
        defaultValue: [
          { label: 'Overview', icon: 'LayoutDashboard', url: '#', active: true },
          { label: 'Analytics', icon: 'BarChart', url: '#' },
          { label: 'Customers', icon: 'Users', url: '#', badge: '12' },
          { label: 'Settings', icon: 'Settings', url: '#' },
        ],
      },
    },
    style: {
      activeColor: { type: 'color', label: 'Active color', css: { selector: '& .te-sidenav a.is-active', property: 'color' } },
      activeBg: { type: 'color', label: 'Active background', css: { selector: '& .te-sidenav a.is-active', property: 'background-color' } },
    },
  },
};

function Breadcrumbs({ content }) {
  const items = content.items || [];
  return (
    <nav aria-label="Breadcrumb" className="te-breadcrumbs">
      <ol>
        {items.map((item, i) => (
          <li key={i}>
            {i < items.length - 1 ? <a href={item.url || '#'}>{item.label}</a> : <span aria-current="page">{item.label}</span>}
            {i < items.length - 1 && (
              <span className="te-breadcrumbs__sep" aria-hidden="true">
                {content.separator}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export const breadcrumbs = {
  id: 'breadcrumbs',
  name: 'Breadcrumbs',
  category: 'navigation',
  icon: 'ChevronRight',
  description: 'Shows the path to the current page.',
  component: Breadcrumbs,
  controls: {
    content: {
      items: linksField([
        { label: 'Home', url: '/' },
        { label: 'Products', url: '/products' },
        { label: 'Current page', url: '' },
      ]),
      separator: { type: 'select', label: 'Separator', options: ['/', '›', '→', '•'], defaultValue: '/' },
    },
  },
};

/* Tabs: radio inputs + CSS (keyboard accessible with arrow keys, no JavaScript). */
function Tabs({ node, content }) {
  const tabs = content.tabs || [];
  const name = `tabs-${node.id}`;
  const scope = `.te-n-${node.id.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
  const rules = tabs
    .map(
      (_, i) =>
        `${scope} .te-tabs__radio:nth-of-type(${i + 1}):checked ~ .te-tabs__list .te-tabs__tab:nth-child(${i + 1}){color:var(--te-tab-active,var(--te-color-primary));border-color:currentColor;background:var(--te-tab-active-bg,transparent)}` +
        `${scope} .te-tabs__radio:nth-of-type(${i + 1}):checked ~ .te-tabs__panels .te-tabs__panel:nth-child(${i + 1}){display:block}` +
        `${scope} .te-tabs__radio:nth-of-type(${i + 1}):focus-visible ~ .te-tabs__list .te-tabs__tab:nth-child(${i + 1}){outline:2px solid var(--te-color-primary);outline-offset:2px}`,
    )
    .join('');
  return (
    <div className={`te-tabs te-tabs--${content.style}`}>
      <style>{rules}</style>
      {tabs.map((_, i) => (
        <input key={i} className="te-tabs__radio" type="radio" name={name} id={`${name}-${i}`} defaultChecked={i === 0} aria-label={tabs[i].title} />
      ))}
      <div className="te-tabs__list">
        {tabs.map((tab, i) => (
          <label key={i} htmlFor={`${name}-${i}`} className="te-tabs__tab">
            {tab.title}
          </label>
        ))}
      </div>
      <div className="te-tabs__panels">
        {tabs.map((tab, i) => (
          <div key={i} className="te-tabs__panel">
            <Editable node={node} field={`tabs.${i}.content`} value={tab.content} as="p" multiline />
          </div>
        ))}
      </div>
    </div>
  );
}

export const tabs = {
  id: 'tabs',
  name: 'Tabs',
  category: 'navigation',
  icon: 'Columns3',
  description: 'Switch between panels of content.',
  component: Tabs,
  controls: {
    content: {
      tabs: {
        type: 'repeater',
        label: 'Tabs',
        itemLabel: 'title',
        fields: { title: { type: 'text', label: 'Title' }, content: { type: 'textarea', label: 'Content' } },
        defaultValue: [
          { title: 'Overview', content: 'A short overview of the product and what makes it different.' },
          { title: 'Features', content: 'Everything included: unlimited pages, global styles and one-click publishing.' },
          { title: 'Specs', content: 'Built with React and Vite. Exports semantic, responsive HTML.' },
        ],
      },
      style: { type: 'select', label: 'Style', options: ['underline', 'pills', 'boxed'], defaultValue: 'underline' },
    },
    style: {
      activeColor: { type: 'color', label: 'Active tab color', css: { selector: '& .te-tabs', property: '--te-tab-active' } },
    },
  },
};

function Pagination({ content }) {
  const total = Math.max(1, Number(content.totalPages) || 1);
  const current = Math.min(total, Math.max(1, Number(content.current) || 1));
  const href = (n) => String(content.pattern || '?page={n}').replace('{n}', n);
  const pages = Array.from({ length: total }, (_, i) => i + 1).filter((n) => n === 1 || n === total || Math.abs(n - current) <= 1);
  const items = [];
  pages.forEach((n, i) => {
    if (i && n - pages[i - 1] > 1) items.push('…' + n);
    items.push(n);
  });
  return (
    <nav className="te-pagination" aria-label="Pagination">
      {content.showPrevNext && (
        <a href={href(Math.max(1, current - 1))} aria-disabled={current === 1} className="te-pagination__step">
          <Icon name="ChevronLeft" size={16} /> Prev
        </a>
      )}
      <ul>
        {items.map((n) =>
          typeof n === 'string' ? (
            <li key={n} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              <a href={href(n)} aria-current={n === current ? 'page' : undefined}>
                {n}
              </a>
            </li>
          ),
        )}
      </ul>
      {content.showPrevNext && (
        <a href={href(Math.min(total, current + 1))} aria-disabled={current === total} className="te-pagination__step">
          Next <Icon name="ChevronRight" size={16} />
        </a>
      )}
    </nav>
  );
}

export const pagination = {
  id: 'pagination',
  name: 'Pagination',
  category: 'navigation',
  icon: 'ListOrdered',
  description: 'Page number navigation.',
  component: Pagination,
  controls: {
    content: {
      totalPages: { type: 'number', label: 'Total pages', min: 1, defaultValue: 10 },
      current: { type: 'number', label: 'Current page', min: 1, defaultValue: 1 },
      pattern: { type: 'text', label: 'URL pattern', defaultValue: '?page={n}' },
      showPrevNext: { type: 'toggle', label: 'Previous / next', defaultValue: true },
    },
    style: { justify: { type: 'select', label: 'Alignment', options: ['', 'flex-start', 'center', 'flex-end'], css: { selector: '& .te-pagination', property: 'justify-content' } } },
  },
};

/** Column text: lines starting with "#" start a column, other lines are "Label | url". */
function parseColumns(text) {
  const cols = [];
  for (const line of lines(text)) {
    if (line.startsWith('#')) cols.push({ title: line.replace(/^#+\s*/, ''), links: [] });
    else {
      if (!cols.length) cols.push({ title: '', links: [] });
      cols[cols.length - 1].links.push(parseLinks(line)[0]);
    }
  }
  return cols;
}

function MegaMenu({ content }) {
  return (
    <nav className="te-mega" aria-label={content.label || 'Mega menu'}>
      <ul className="te-mega__top">
        {(content.items || []).map((item, i) => {
          const cols = parseColumns(item.columns);
          return (
            <li key={i} className={cols.length ? 'has-panel' : undefined}>
              <a href={item.url || '#'} aria-haspopup={cols.length ? 'true' : undefined}>
                {item.label}
                {cols.length > 0 && <Icon name="ChevronDown" size={14} />}
              </a>
              {cols.length > 0 && (
                <div className="te-mega__panel">
                  {cols.map((col, j) => (
                    <div key={j} className="te-mega__col">
                      {col.title && <p className="te-mega__title">{col.title}</p>}
                      <ul>
                        {col.links.map((l, k) => (
                          <li key={k}>
                            <a href={l.url}>{l.label}</a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export const megaMenu = {
  id: 'mega-menu',
  name: 'Mega Menu',
  category: 'navigation',
  icon: 'LayoutTemplate',
  description: 'Top-level links with multi-column dropdown panels.',
  component: MegaMenu,
  controls: {
    content: {
      label: { type: 'text', label: 'Accessible name', defaultValue: 'Products menu' },
      items: {
        type: 'repeater',
        label: 'Menu items',
        itemLabel: 'label',
        fields: {
          label: { type: 'text', label: 'Label' },
          url: { type: 'url', label: 'URL' },
          columns: { type: 'textarea', label: 'Panel columns', help: '"# Title" starts a column, then "Label | /url" per line' },
        },
        defaultValue: [
          { label: 'Products', url: '#', columns: '# Platform\nAnalytics | #\nAutomation | #\nIntegrations | #\n# Solutions\nStartups | #\nEnterprise | #\nAgencies | #' },
          { label: 'Resources', url: '#', columns: '# Learn\nDocumentation | #\nGuides | #\n# Company\nBlog | #\nCareers | #' },
          { label: 'Pricing', url: '#pricing', columns: '' },
        ],
      },
    },
  },
};

export default [navbar, sidebarMenu, breadcrumbs, tabs, pagination, megaMenu];
