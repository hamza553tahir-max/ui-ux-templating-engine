import { ComponentRegistry } from '../../src/engine/ComponentRegistry.js';
import { TemplateRegistry } from '../../src/engine/TemplateRegistry.js';
import { ThemeRegistry, tokensToCssVars } from '../../src/engine/ThemeEngine.js';
import { TemplateEngine } from '../../src/engine/TemplateEngine.js';

describe('ComponentRegistry', () => {
  afterEach(() => ComponentRegistry.unregister('test-badge'));

  it('ships the built-in widget library', () => {
    expect(ComponentRegistry.ids().length).toBeGreaterThanOrEqual(60);
    for (const id of ['container', 'heading', 'button', 'hero', 'pricing', 'navbar', 'form', 'chart', 'modal', 'table']) {
      expect(ComponentRegistry.has(id)).toBe(true);
    }
  });

  it('registers a custom widget, resolves aliases and fills defaults', () => {
    TemplateEngine.registerWidget({
      id: 'test-badge',
      name: 'Test badge',
      category: 'basic',
      aliases: ['TestBadge'],
      component: ({ content }) => content.label,
      controls: { content: { label: { type: 'text', label: 'Label', defaultValue: 'New' } }, style: { tint: { type: 'color', label: 'Tint', css: { property: 'color' } } } },
    });
    expect(ComponentRegistry.resolve('TestBadge').id).toBe('test-badge');
    const node = ComponentRegistry.createNode('test-badge');
    expect(node.content.label).toBe('New');
    expect(node.id).toMatch(/^test-badge/);
    // common control groups are merged in, so every widget gets typography, spacing etc.
    const keys = ComponentRegistry.resolve('test-badge').flatControls.map((c) => c.key);
    expect(keys).toEqual(expect.arrayContaining(['label', 'tint', 'padding', 'margin', 'hideOnMobile', 'customCss']));
  });

  it('enforces nesting rules', () => {
    expect(ComponentRegistry.canAccept(null, 'container')).toBe(true);
    expect(ComponentRegistry.canAccept('container', 'heading')).toBe(true);
    expect(ComponentRegistry.canAccept('form', 'text-input')).toBe(true);
    expect(ComponentRegistry.canAccept('container', 'text-input')).toBe(false); // fields live in forms
    expect(ComponentRegistry.canAccept('form', 'footer')).toBe(false);
    expect(ComponentRegistry.canAccept('heading', 'text')).toBe(false); // leaves have no children
    expect(ComponentRegistry.canAccept('container', 'nope')).toBe(false);
  });

  it('validates props against control types', () => {
    const node = ComponentRegistry.createNode('heading');
    expect(ComponentRegistry.validateProps(node)).toEqual([]);
    node.content.htmlTag = 'h9';
    node.styles.opacity = 'very';
    const errors = ComponentRegistry.validateProps(node).map((e) => e.key);
    expect(errors).toContain('htmlTag');
    expect(errors).toContain('opacity');
    expect(ComponentRegistry.validateProps({ type: 'ghost' })[0].message).toMatch(/Unknown widget/);
  });
});

describe('TemplateRegistry', () => {
  afterEach(() => {
    TemplateRegistry.unregister('test-tpl');
    TemplateRegistry.unregister('test-tpl-copy');
  });

  it('includes the five required starter categories', () => {
    for (const id of ['corporate-business', 'saas-landing', 'ecommerce-store', 'admin-dashboard', 'portfolio-agency']) {
      expect(TemplateRegistry.has(id)).toBe(true);
    }
  });

  it('registers, versions, duplicates and round-trips templates through JSON', () => {
    TemplateEngine.registerTemplate({
      id: 'test-tpl',
      name: 'Test',
      category: 'custom',
      theme: 'minimal',
      elements: [{ type: 'container', children: [{ type: 'heading', content: { text: 'Hi {{ data.name }}' } }] }],
      data: { name: 'Ada' },
    });
    expect(TemplateRegistry.get('test-tpl').version).toBe(1);
    expect(TemplateRegistry.get('test-tpl').page.elements[0].children[0].type).toBe('heading');
    TemplateRegistry.createVersion('test-tpl', { name: 'Test v2' });
    expect(TemplateRegistry.listVersions('test-tpl').length).toBe(2);
    expect(TemplateRegistry.get('test-tpl').name).toBe('Test v2');

    TemplateRegistry.duplicate('test-tpl', { id: 'test-tpl-copy', name: 'Copy' });
    expect(TemplateRegistry.get('test-tpl-copy').name).toBe('Copy');

    const json = TemplateEngine.exportTemplate('test-tpl');
    TemplateRegistry.unregister('test-tpl');
    const imported = TemplateEngine.importTemplate(json);
    expect(imported.id).toBe('test-tpl');
  });

  it('creates pages with fresh ids each time', () => {
    const a = TemplateRegistry.createPage('saas-landing');
    const b = TemplateRegistry.createPage('saas-landing');
    expect(a.elements[0].id).not.toBe(b.elements[0].id);
    expect(a.template).toBe('saas-landing');
  });

  it('rejects an invalid template', () => {
    expect(() => TemplateRegistry.register({ id: 'test-tpl', name: 'Bad', elements: [{ type: 'footer', children: [] , id: 'x'}, { id: 'x', type: 'text' }] })).toThrow();
  });
});

describe('ThemeEngine', () => {
  afterEach(() => ThemeRegistry.unregister('test-theme'));

  it('ships light, dark, corporate, minimal and luxury', () => {
    for (const id of ['light', 'dark', 'corporate', 'minimal', 'luxury']) expect(ThemeRegistry.has(id)).toBe(true);
    expect(ThemeRegistry.get('dark').mode).toBe('dark');
  });

  it('flattens tokens into --te-* CSS variables', () => {
    const vars = tokensToCssVars({ colors: { primary: '#f00', textMuted: '#999' }, spacing: { md: '16px' }, radius: { lg: '12px' } });
    expect(vars['--te-color-primary']).toBe('#f00');
    expect(vars['--te-color-text-muted']).toBe('#999');
    expect(vars['--te-space-md']).toBe('16px');
    expect(vars['--te-radius-lg']).toBe('12px');
  });

  it('switching themes changes resolved tokens', () => {
    const light = TemplateEngine.getCssVars('light');
    const dark = TemplateEngine.getCssVars('dark');
    expect(light['--te-color-background']).not.toBe(dark['--te-color-background']);
  });

  it('custom themes extend a parent and accept overrides', () => {
    ThemeRegistry.createTheme({ id: 'test-theme', name: 'Test', extends: 'dark', tokens: { colors: { primary: '#ff0066' } } });
    const tokens = ThemeRegistry.resolveTokens('test-theme', { colors: { accent: '#00ff00' } });
    expect(tokens.colors.primary).toBe('#ff0066');
    expect(tokens.colors.accent).toBe('#00ff00');
    expect(tokens.colors.background).toBe(ThemeRegistry.resolveTokens('dark').colors.background);
    expect(ThemeRegistry.get('test-theme').mode).toBe('dark');
  });

  it('rejects an invalid theme', () => {
    expect(() => ThemeRegistry.register({ id: 'test-theme' })).toThrow(/name/);
    expect(() => ThemeRegistry.register({ id: 'test-theme', name: 'x', mode: 'sepia' })).toThrow(/mode/);
  });
});

describe('LayoutEngine', () => {
  it('ships the required layout structures and accepts new ones', async () => {
    const { LAYOUT_STRUCTURES, registerStructure, getStructure } = await import('../../src/engine/LayoutEngine.js');
    for (const id of ['1-col', '2-col', '3-col', '4-col', '30-70', '50-50', '70-30']) expect(getStructure(id)).toBeTruthy();
    registerStructure({ id: 'test-hero-split', label: 'Hero split', ratios: [60, 40], build: () => ({ type: 'container', children: [{ type: 'heading' }, { type: 'image' }] }) });
    const node = TemplateEngine.buildNode(getStructure('test-hero-split').build());
    expect(node.children.map((c) => c.type)).toEqual(['heading', 'image']);
    LAYOUT_STRUCTURES.splice(LAYOUT_STRUCTURES.findIndex((s) => s.id === 'test-hero-split'), 1);
  });
});
