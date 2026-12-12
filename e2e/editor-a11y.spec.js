import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');

async function audit(page, selector = 'body') {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async (sel) => {
    const r = await window.axe.run(sel, { resultTypes: ['violations'] });
    return r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ')).join(' | ')}`);
  }, selector);
}

test('dashboard has no axe violations', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('new-page').waitFor();
  expect(await audit(page)).toEqual([]);
});

test('editor chrome has no axe violations', async ({ page }) => {
  await page.goto('/');
  await page.getByTestId('new-page').click();
  await page.getByRole('button', { name: 'Create and open editor' }).click();
  await page.locator('.ed-toolbar, header').first().waitFor();
  await page.locator('[data-widget-tile="heading"]').dragTo(page.locator('.ed-empty'));
  expect(await audit(page)).toEqual([]);
});
