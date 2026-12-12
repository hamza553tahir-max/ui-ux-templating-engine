import { render, cleanup } from '@testing-library/react';
import axe from 'axe-core';
import { TemplateEngine } from '../../src/engine/TemplateEngine.js';
import { TemplateRegistry } from '../../src/engine/TemplateRegistry.js';
import { ComponentRegistry } from '../../src/engine/ComponentRegistry.js';

// jsdom has no layout engine, so colour contrast is checked in the browser (see docs/testing.md).
const AXE_OPTIONS = { iframes: false, rules: { 'color-contrast': { enabled: false } }, resultTypes: ['violations'] };

async function violations(container, options = AXE_OPTIONS) {
  const results = await axe.run(container, options);
  return results.violations.map((v) => `${v.id} (${v.impact}): ${v.help}\n  ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join('\n  ')}`);
}

afterEach(cleanup);

describe('accessibility: starter templates', () => {
  it.each(TemplateRegistry.ids())('%s has no axe violations', async (id) => {
    const { container } = render(TemplateEngine.render({ template: id }));
    expect(await violations(container)).toEqual([]);
  });
});

describe('accessibility: every widget with default content', () => {
  const skip = new Set(['global', 'html', 'embed']);
  const ids = ComponentRegistry.ids().filter((id) => !skip.has(id));
  it.each(ids)('%s', async (id) => {
    const def = ComponentRegistry.resolve(id);
    const node = ComponentRegistry.createNode(id);
    // place the widget where its nesting rules allow
    let elements;
    if (ComponentRegistry.canAccept(null, id)) elements = [node];
    else if (ComponentRegistry.canAccept('container', id)) elements = [ComponentRegistry.createNode('container', { children: [node] })];
    else if (ComponentRegistry.canAccept('form', id)) elements = [ComponentRegistry.createNode('container', { children: [ComponentRegistry.createNode('form', { children: [node] })] })];
    else throw new Error(`no valid parent for ${def.id}`);
    const { container } = render(<main>{TemplateEngine.render({ page: { id: 'a11y', name: 'A11y', elements } })}</main>);
    // a lone widget has no page outline around it, so heading order is checked per template
    expect(await violations(container, { ...AXE_OPTIONS, rules: { ...AXE_OPTIONS.rules, 'heading-order': { enabled: false } } })).toEqual([]);
  });
});
