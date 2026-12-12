import { render, screen } from '@testing-library/react';
import { TemplateEngine } from '../../src/engine/TemplateEngine.js';
import { ComponentRegistry } from '../../src/engine/ComponentRegistry.js';
import { validatePage } from '../../src/engine/ConfigValidator.js';

const page = (elements, extra = {}) => ({ id: 'p1', name: 'Test', elements, ...extra });

describe('TemplateRenderer', () => {
  beforeEach(() => vi.spyOn(console, 'warn').mockImplementation(() => {}));
  afterEach(() => vi.restoreAllMocks());

  it('renders a registered template by id with a theme and injected data', () => {
    const { container } = render(TemplateEngine.render({ template: 'corporate-business', theme: 'dark', data: { companyName: 'Initech' } }));
    const root = container.querySelector('.te-page');
    expect(root).toBeTruthy();
    expect(root.style.getPropertyValue('--te-color-background')).toBe(TemplateEngine.getCssVars('dark')['--te-color-background']);
    expect(container.textContent).toContain('Initech');
  });

  it('renders nested components and loose `component`/`props` configs', () => {
    render(
      TemplateEngine.render({
        template: {
          name: 'Nested',
          sections: [
            {
              component: 'Container',
              children: [
                { component: 'Card', children: [{ type: 'heading', props: { text: 'Deep {{ data.who }}', htmlTag: 'h3' } }, { type: 'button', props: { text: 'Go' } }] },
              ],
            },
          ],
        },
        data: { who: 'inside' },
      }),
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Deep inside' })).toBeInTheDocument();
    expect(screen.getByText('Go')).toBeInTheDocument();
  });

  it('repeats a node over a data array', () => {
    render(
      TemplateEngine.render({
        page: page([{ type: 'container', children: [{ type: 'heading', repeat: { source: 'data.items', as: 'item' }, content: { text: '{{ item.name }} #{{ index }}' } }] }], {
          data: { items: [{ name: 'Alpha' }, { name: 'Beta' }, { name: 'Gamma' }] },
        }),
      }),
    );
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['Alpha #0', 'Beta #1', 'Gamma #2']);
  });

  it('shows or hides sections by condition and the hidden flag', () => {
    const el = (text, extra) => ({ type: 'heading', content: { text }, ...extra });
    render(
      TemplateEngine.render({
        page: page(
          [
            {
              type: 'container',
              children: [
                el('Pro only', { advanced: { condition: "data.plan == 'pro'" } }),
                el('Free only', { advanced: { condition: "data.plan == 'free'" } }),
                el('Hidden', { hidden: true }),
                el('Always'),
              ],
            },
          ],
          { data: { plan: 'pro' } },
        ),
      }),
    );
    expect(screen.queryByText('Pro only')).toBeInTheDocument();
    expect(screen.queryByText('Free only')).not.toBeInTheDocument();
    expect(screen.queryByText('Hidden')).not.toBeInTheDocument();
    expect(screen.queryByText('Always')).toBeInTheDocument();
  });

  it('skips an unknown widget in production with a warning instead of crashing', () => {
    const doc = page([{ id: 'x', type: 'container', children: [{ id: 'ghost', type: 'does-not-exist' }] }]);
    const result = validatePage(doc, ComponentRegistry);
    expect(result.valid).toBe(true);
    expect(result.warnings[0]).toMatch(/unknown widget "does-not-exist"/);
    const { container } = render(TemplateEngine.render({ page: doc }));
    expect(container.querySelector('.te-page')).toBeTruthy();
    expect(container.querySelector('.te-missing')).toBeNull();
    expect(console.warn).toHaveBeenCalledWith(expect.stringMatching(/does-not-exist/));
  });

  it('isolates a widget that throws with an error boundary', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    ComponentRegistry.register({ id: 'test-boom', name: 'Boom', category: 'basic', component: () => { throw new Error('kaboom'); } });
    try {
      render(TemplateEngine.render({ page: page([{ type: 'container', children: [{ type: 'test-boom' }, { type: 'heading', content: { text: 'Survivor' } }] }]) }));
      expect(screen.getByText('Survivor')).toBeInTheDocument();
    } finally {
      ComponentRegistry.unregister('test-boom');
    }
  });

  it('throws a readable error for invalid configs', () => {
    expect(() => TemplateEngine.render({})).toThrow(/needs a `template`/);
    expect(() => TemplateEngine.render({ template: 'nope-not-registered' })).toThrow();
    const bad = page([{ id: 'dup', type: 'container', children: [] }, { id: 'dup', type: 'container', children: [] }]);
    expect(() => TemplateEngine.render({ page: bad })).toThrow(/duplicate element id/);
    expect(() => TemplateEngine.render({ page: page([{ type: 'container', children: [{ type: 'footer' }] }]) })).toThrow(/cannot be placed inside/);
    expect(() => TemplateEngine.render({ page: page([{ type: 'heading', children: [{ type: 'text' }] }]) })).toThrow(/cannot contain child elements/);
  });

  it('updateConfig and setValue are immutable', () => {
    const doc = TemplateEngine.resolvePage({ page: page([{ id: 'h', type: 'heading', content: { text: 'A' } }]) });
    const next = TemplateEngine.setValue(doc, 'h', 'content.text', 'B');
    const merged = TemplateEngine.updateConfig(next, 'h', { styles: { color: 'red' } });
    expect(doc.elements[0].content.text).toBe('A');
    expect(merged.elements[0]).toMatchObject({ content: { text: 'B' }, styles: { color: 'red' } });
  });

  it('round-trips pages through JSON export/import', () => {
    const doc = TemplateEngine.createPage('saas-landing');
    const again = TemplateEngine.importPage(TemplateEngine.exportPage(doc));
    expect(again).toEqual(doc);
    expect(() => TemplateEngine.importPage('{"elements": 4, "id":"x","name":"y"}')).toThrow();
  });
});

describe('Production HTML export', () => {
  it('contains SEO metadata, semantic output and no editor code', async () => {
    const doc = TemplateEngine.createPage('portfolio-agency');
    doc.settings.seo = { ...doc.settings.seo, title: 'Studio — Home', description: 'We design things.' };
    const html = await TemplateEngine.renderToHTML({ page: doc });
    expect(html).toMatch(/^<!doctype html>/);
    expect(html).toContain('<title>Studio — Home</title>');
    expect(html).toContain('name="description" content="We design things."');
    expect(html).toContain('name="viewport"');
    expect(html).toMatch(/<html lang="en"/);
    expect(html).toContain('loading="lazy"');
    expect(html).toMatch(/<(header|nav|main|section|footer)[\s>]/);
    expect(html).toContain('@media');
    for (const editorOnly of ['contenteditable', 'data-node-id', 'ed-toolbar', 'ed-badge', 'draggable', '@container te-page', '<script']) {
      expect(html).not.toContain(editorOnly);
    }
  });
});
