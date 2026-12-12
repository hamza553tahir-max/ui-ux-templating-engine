import { test, expect } from '@playwright/test';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const AXE = require.resolve('axe-core/axe.min.js');
const TEMPLATES = ['corporate-business', 'saas-landing', 'ecommerce-store', 'admin-dashboard', 'portfolio-agency', 'product-landing'];

// Real-browser checks, including colour contrast, which jsdom cannot compute.
for (const id of TEMPLATES) {
  for (const width of [1440, 390]) {
    test(`${id} @${width}px passes axe (incl. contrast)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/templates/${id}`);
      await page.locator('.te-page').first().waitFor();
      await page.addScriptTag({ path: AXE });
      const violations = await page.evaluate(async () => {
        const r = await window.axe.run(document.querySelector('.te-page'), { resultTypes: ['violations'] });
        return r.violations.map((v) => `${v.id}: ${v.nodes.slice(0, 4).map((n) => n.target.join(' ') + ' ' + (n.any[0]?.message || '')).join(' | ')}`);
      });
      expect(violations).toEqual([]);
    });
  }
}
