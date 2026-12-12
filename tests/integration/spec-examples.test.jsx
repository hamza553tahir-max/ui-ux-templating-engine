/**
 * The configuration snippets from the project brief, used verbatim, must work.
 */
import { render, screen } from '@testing-library/react';
import { TemplateEngine } from '../../src/engine/TemplateEngine.js';
import { WidgetRegistry, ComponentRegistry } from '../../src/engine/ComponentRegistry.js';
import { TemplateRegistry } from '../../src/engine/TemplateRegistry.js';
import { generatePageCss } from '../../src/engine/StyleEngine.js';

beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

it('renders the brief’s "modern-business" template config', () => {
  const pageTemplate = {
    id: 'modern-business',
    name: 'Modern Business Website',
    layout: 'full-width',
    theme: 'corporate',
    sections: [
      { type: 'navbar', component: 'Navbar', props: { logo: '/assets/logo.svg', sticky: true, transparent: false } },
      { type: 'hero', component: 'HeroSection', props: { title: 'Build Something Amazing', subtitle: 'Modern solutions for modern businesses', alignment: 'center', background: 'gradient' } },
      { type: 'features', component: 'FeatureGrid', props: { columns: 3, items: [] } },
      { type: 'footer', component: 'Footer', props: {} },
    ],
  };
  TemplateEngine.registerTemplate(pageTemplate);
  try {
    const { container } = render(TemplateEngine.render({ template: 'modern-business', theme: 'corporate', data: { title: 'My Website' } }));
    expect(screen.getByRole('heading', { level: 1, name: 'Build Something Amazing' })).toBeInTheDocument();
    expect(container.querySelector('nav')).toBeTruthy();
    expect(container.querySelector('footer')).toBeTruthy();
    const types = TemplateRegistry.get('modern-business').page.elements.map((n) => n.type);
    expect(types).toEqual(['navbar', 'hero', 'feature-grid', 'footer']);
  } finally {
    TemplateRegistry.unregister('modern-business');
  }
});

it('loads the brief’s persisted page JSON, including per-device font sizes', () => {
  const page = {
    id: 'page-home',
    name: 'Home Page',
    template: 'custom',
    version: 1,
    theme: 'default',
    settings: { width: 'full', background: '#ffffff' },
    elements: [
      {
        id: 'section-1',
        type: 'container',
        settings: { direction: 'column', width: '100%' },
        children: [
          { id: 'heading-1', type: 'heading', content: { text: 'Welcome to Our Website' }, styles: { fontSize: { desktop: '48px', tablet: '36px', mobile: '28px' } } },
        ],
      },
    ],
  };
  expect(TemplateEngine.validate(page).errors).toEqual([]);
  render(TemplateEngine.render({ page }));
  expect(screen.getByText('Welcome to Our Website')).toBeInTheDocument();
  const doc = TemplateEngine.resolvePage({ page });
  const css = generatePageCss(doc.elements, (t) => ComponentRegistry.resolve(t));
  expect(css).toContain('font-size: 28px');
  expect(css).toMatch(/min-width: 768px[^}]*\{[^}]*font-size: 36px/);
  expect(css).toMatch(/min-width: 1024px[^}]*\{[^}]*font-size: 48px/);
});

it('accepts the brief’s widget definitions (responsive-number, defaultProps)', () => {
  const CustomBanner = ({ content }) => <aside>{content.message}</aside>;
  WidgetRegistry.register({ id: 'custom-banner', name: 'Custom Banner', category: 'content', component: CustomBanner, controls: {}, defaultProps: { message: 'Hello banner' }, render: true });
  WidgetRegistry.register({
    id: 'brief-heading',
    name: 'Heading',
    category: 'basic',
    icon: 'heading',
    component: ({ content }) => <h2>{content.text}</h2>,
    controls: {
      content: { text: { type: 'text', defaultValue: 'Your Heading' }, htmlTag: { type: 'select', options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] } },
      style: {
        color: { type: 'color', defaultValue: '#111111' },
        fontSize: { type: 'responsive-number', defaultValue: 32 },
        fontWeight: { type: 'select', options: ['400', '500', '600', '700'] },
        alignment: { type: 'select', options: ['left', 'center', 'right'] },
      },
    },
  });
  try {
    const fontSize = WidgetRegistry.resolve('brief-heading').flatControls.find((c) => c.key === 'fontSize' && c.bucket === 'styles');
    expect(fontSize).toMatchObject({ type: 'number', responsive: true, defaultValue: 32 });
    // redeclared shared controls keep the shared CSS mapping
    const css = generatePageCss([{ id: 'bh', type: 'brief-heading', content: {}, styles: { fontSize: { desktop: 40, mobile: 24 } }, advanced: {} }], (t) => ComponentRegistry.resolve(t));
    expect(css).toContain('font-size: 24px');
    expect(css).toContain('color: #111111');
    render(TemplateEngine.render({ page: { id: 'p', name: 'p', elements: [{ type: 'custom-banner' }, { type: 'container', children: [{ type: 'brief-heading' }] }] } }));
    expect(screen.getByText('Hello banner')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Your Heading' })).toBeInTheDocument();
  } finally {
    WidgetRegistry.unregister('custom-banner');
    WidgetRegistry.unregister('brief-heading');
  }
});
