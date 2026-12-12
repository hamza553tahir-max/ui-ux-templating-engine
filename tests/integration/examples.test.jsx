import { render, screen } from '@testing-library/react';
import { TemplateEngine } from '../../src/engine/TemplateEngine.js';
import { ComponentRegistry } from '../../src/engine/ComponentRegistry.js';
import { generatePageCss } from '../../src/engine/StyleEngine.js';
import * as example from '../../examples/render-page.jsx';

describe('examples/ stay runnable', () => {
  it('renders the custom template with the custom theme, repeat and conditions', () => {
    const { container } = render(example.event);
    expect(screen.getByRole('heading', { level: 1, name: 'Frontend Summit' })).toBeInTheDocument();
    expect(screen.getByText('June 12–13 · Porto')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual(['Ana Silva', 'Kenji Mori']);
    expect(container.querySelector('.te-page').style.getPropertyValue('--te-color-primary')).toBe('#ff4f9a');
  });

  it('exports static HTML with SEO from data', async () => {
    const html = await example.html();
    expect(html).toContain('<title>Frontend Summit · Lisbon</title>');
    expect(html).toContain('Frontend Summit');
    expect(html).not.toContain('contenteditable');
  });

  it('registers the custom widget with controls, validation and responsive CSS', () => {
    const def = ComponentRegistry.resolve('Timer');
    expect(def.id).toBe('countdown');
    const node = { ...ComponentRegistry.createNode('countdown', { content: { now: '2027-06-02' } }), id: 'cd' };
    expect(ComponentRegistry.validateProps(node)).toEqual([]);
    expect(ComponentRegistry.validateProps({ ...node, content: { ...node.content, date: 'soon' } })[0].message).toBe('Use a valid date');
    expect(ComponentRegistry.canAccept(null, 'countdown')).toBe(false);
    node.styles.numberSize = { desktop: 56, mobile: 32 };
    const css = generatePageCss([node], (t) => ComponentRegistry.resolve(t));
    expect(css).toMatch(/\.te-n-cd \.countdown__value strong\s*\{\s*font-size: 32px/);
    render(TemplateEngine.render({ page: { id: 'p', name: 'p', elements: [{ type: 'container', children: [node] }] } }));
    expect(screen.getByText('10')).toBeInTheDocument();
  });
});
