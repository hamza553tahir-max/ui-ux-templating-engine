import { resolveValue, setDeviceValue, hasOwnValue, listOverrides, deviceForWidth, queryPrelude } from '../../src/engine/ResponsiveEngine.js';
import { ComponentRegistry } from '../../src/engine/ComponentRegistry.js';
import { generatePageCss, nodeRules } from '../../src/engine/StyleEngine.js';

describe('ResponsiveEngine', () => {
  it('inherits desktop-first while editing', () => {
    const v = { desktop: 48, tablet: 36 };
    expect(resolveValue(v, 'desktop')).toBe(48);
    expect(resolveValue(v, 'tablet')).toBe(36);
    expect(resolveValue(v, 'mobile')).toBe(36); // mobile inherits from tablet
    expect(resolveValue(v, 'large')).toBe(48); // large inherits from desktop
    expect(resolveValue(12, 'mobile')).toBe(12);
  });

  it('sets and clears per-device values, collapsing to a scalar', () => {
    let v = setDeviceValue(48, 'mobile', 28);
    expect(v).toEqual({ desktop: 48, mobile: 28 });
    expect(hasOwnValue(v, 'mobile')).toBe(true);
    expect(hasOwnValue(v, 'tablet')).toBe(false);
    expect(listOverrides(v)).toEqual(['mobile']);
    v = setDeviceValue(v, 'mobile', '');
    expect(v).toBe(48);
  });

  it('maps widths to devices and builds media/container queries', () => {
    expect(deviceForWidth(390)).toBe('mobile');
    expect(deviceForWidth(800)).toBe('tablet');
    expect(deviceForWidth(1300)).toBe('desktop');
    expect(queryPrelude({ min: 768 })).toBe('@media (min-width: 768px)');
    expect(queryPrelude({ min: 768, max: 1023 }, 'container')).toBe('@container te-page (min-width: 768px) and (max-width: 1023px)');
  });
});

describe('StyleEngine', () => {
  const heading = (styles = {}, advanced = {}) => ({ ...ComponentRegistry.createNode('heading'), id: 'h1', styles, advanced });
  const def = ComponentRegistry.resolve('heading');

  it('emits mobile-first CSS scoped to the node', () => {
    const css = generatePageCss([heading({ fontSize: { desktop: 48, tablet: 36, mobile: 28 }, color: '#ff0000' })], (t) => ComponentRegistry.resolve(t));
    expect(css).toContain('.te-n-h1');
    expect(css).toMatch(/font-size: 28px/);
    expect(css).toMatch(/@media \(min-width: 768px\)[^}]*\{[^}]*font-size: 36px/);
    expect(css).toMatch(/@media \(min-width: 1024px\)[^}]*\{[^}]*font-size: 48px/);
    expect(css).toContain('color: #ff0000');
    // mobile base must come before the larger breakpoints
    expect(css.indexOf('28px')).toBeLessThan(css.indexOf('36px'));
    expect(css.indexOf('36px')).toBeLessThan(css.indexOf('48px'));
  });

  it('uses container queries in editor mode', () => {
    const css = generatePageCss([heading({ fontSize: { desktop: 48, mobile: 20 } })], (t) => ComponentRegistry.resolve(t), { mode: 'container' });
    expect(css).toContain('@container te-page');
    expect(css).not.toContain('@media');
  });

  it('hides per device: display:none in production, dimmed in the editor', () => {
    const node = heading({}, { hideOnMobile: true });
    const prod = nodeRules(node, def).map((r) => `${r.prelude} ${r.decl}`).join('\n');
    expect(prod).toContain('@media (max-width: 767px) display: none !important');
    const editor = nodeRules(node, def, { editor: true }).map((r) => r.decl).join('\n');
    expect(editor).toContain('opacity: 0.35');
    expect(editor).not.toContain('display: none');
  });

  it('turns element token overrides into scoped CSS variables', () => {
    const rules = nodeRules(heading({}, { tokenOverrides: '{"colors":{"primary":"#123456"}}' }), def);
    expect(rules.some((r) => r.decl === '--te-color-primary: #123456')).toBe(true);
  });

  it('supports custom CSS with the `selector` keyword', () => {
    const css = generatePageCss([heading({}, { customCss: 'selector { letter-spacing: 2px; }' })], (t) => ComponentRegistry.resolve(t));
    expect(css).toMatch(/\.te-n-h1[^{]*\{ ?letter-spacing: 2px/);
  });
});
