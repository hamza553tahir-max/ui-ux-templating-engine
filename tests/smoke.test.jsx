import { render } from '@testing-library/react';
import { TemplateEngine } from '../src/engine/TemplateEngine.js';
import { TemplateRegistry } from '../src/engine/TemplateRegistry.js';
import { validatePage } from '../src/engine/ConfigValidator.js';
import { ComponentRegistry } from '../src/engine/ComponentRegistry.js';

describe('smoke', () => {
  it.each(TemplateRegistry.ids())('renders template %s', async (id) => {
    const page = TemplateRegistry.createPage(id);
    const result = validatePage(page, ComponentRegistry);
    expect(result.errors).toEqual([]);
    if (result.warnings.length) console.log(id, result.warnings);
    const { container } = render(TemplateEngine.render({ page }));
    expect(container.querySelector('.te-page')).toBeTruthy();
    const html = await TemplateEngine.renderToHTML({ page });
    expect(html).toContain('<!doctype html>');
  });
});
