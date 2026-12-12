import { test, expect } from '@playwright/test';

/**
 * Acceptance flow: open the app, create a page, drag components onto the canvas,
 * edit content and styles, rearrange sections, configure tablet/mobile layouts,
 * save, reload without losing changes, preview and publish.
 */

const canvas = (page) => page.locator('.ed-frame .te-page');
const control = (page, key) => page.locator(`[data-control="${key}"]`).first();

test.beforeEach(async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
});

test('build, save, reload, preview and publish a page', async ({ page }) => {
  // 1. Create a blank page
  await page.getByTestId('new-page').click();
  await page.locator('.ed-modal input.ed-input').fill('Acceptance Page');
  await page.locator('.ed-modal .ed-template-card').first().click();
  await page.getByRole('button', { name: 'Create and open editor' }).click();
  await expect(page.locator('.ed-empty')).toBeVisible();

  // 2. Drag a heading onto the empty canvas (it is wrapped in a container automatically)
  await page.locator('[data-widget-tile="heading"]').dragTo(page.locator('.ed-empty'));
  const heading = canvas(page).locator('[data-widget="heading"]');
  await expect(heading).toHaveCount(1);
  await expect(canvas(page).locator('> [data-widget="container"]')).toHaveCount(1);

  // 3. Drag a button next to the heading, inside the same container
  await page.locator('[data-widget-tile="button"]').dragTo(heading);
  await expect(canvas(page).locator('[data-widget="container"] [data-widget="button"]')).toHaveCount(1);

  // 4. Add a feature grid section at the end of the page by dragging to the root
  await page.locator('.ed-search input').fill('feature grid');
  const frameBox = await canvas(page).boundingBox();
  await page.locator('[data-widget-tile="feature-grid"]').dragTo(canvas(page), { targetPosition: { x: frameBox.width / 2, y: frameBox.height - 20 } });
  await page.locator('.ed-search input').fill('');
  const roots = canvas(page).locator('> [data-node-id]');
  await expect(roots).toHaveCount(2);
  await expect(roots.nth(1)).toHaveAttribute('data-widget', 'feature-grid');

  // 5. Rearrange sections: move the feature grid above the container using the navigator
  const rows = page.locator('.ed-tree > [role="none"] > .ed-tree__row');
  await rows.nth(1).dragTo(rows.nth(0), { targetPosition: { x: 60, y: 3 } });
  await expect(roots.nth(0)).toHaveAttribute('data-widget', 'feature-grid');

  // 6. Edit heading content and styles in the properties panel
  await heading.click();
  await expect(page.locator('.ed-props__name')).toHaveValue('Heading');
  await control(page, 'text').locator('textarea').fill('Welcome to our website');
  await expect(heading).toContainText('Welcome to our website');
  await page.getByRole('tab', { name: 'Style' }).click();
  await control(page, 'color').locator('input[type="text"]').fill('#ff0000');
  await control(page, 'fontSize').locator('input.ed-input').first().fill('48');
  await expect(heading.locator('h2')).toHaveCSS('font-size', '48px');
  await expect(heading.locator('h2')).toHaveCSS('color', 'rgb(255, 0, 0)');

  // 7. Device-specific values: tablet 36px, mobile 28px, desktop stays 48px
  await page.getByRole('radio', { name: 'Tablet' }).click();
  await control(page, 'fontSize').locator('input.ed-input').first().fill('36');
  await page.getByRole('radio', { name: 'Mobile' }).click();
  await control(page, 'fontSize').locator('input.ed-input').first().fill('28');
  await expect(heading.locator('h2')).toHaveCSS('font-size', '28px');
  await page.getByRole('radio', { name: 'Tablet' }).click();
  await expect(heading.locator('h2')).toHaveCSS('font-size', '36px');
  await page.getByRole('radio', { name: 'Desktop' }).click();
  await expect(heading.locator('h2')).toHaveCSS('font-size', '48px');

  // 8. Inline text editing on the canvas, then undo / redo
  await heading.locator('h2').click();
  await page.keyboard.press('ControlOrMeta+a');
  await page.keyboard.type('Inline edited title');
  await page.keyboard.press('Enter');
  await expect(heading).toContainText('Inline edited title');
  await page.locator('.ed-canvas').click({ position: { x: 5, y: 5 } });
  await page.keyboard.press('ControlOrMeta+z');
  await expect(heading).toContainText('Welcome to our website');
  await page.keyboard.press('ControlOrMeta+Shift+z');
  await expect(heading).toContainText('Inline edited title');

  // 9. Save, then reload: nothing is lost
  await expect(page.getByTestId('page-status')).toHaveText(/Unsaved changes/);
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByTestId('page-status')).toHaveText(/Draft saved/);
  await page.reload();
  await expect(heading).toContainText('Inline edited title');
  await expect(roots.nth(0)).toHaveAttribute('data-widget', 'feature-grid');
  await page.getByRole('radio', { name: 'Mobile' }).click();
  await expect(heading.locator('h2')).toHaveCSS('font-size', '28px');
  await page.getByRole('radio', { name: 'Desktop' }).click();

  // 10. Preview hides all editor controls
  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(page.locator('.ed-frame .ed-node')).toHaveCount(0);
  await expect(page.locator('.ed-frame')).toContainText('Inline edited title');
  await page.getByRole('button', { name: 'Exit preview' }).click();

  // 11. Publish and open the production page
  await page.getByRole('button', { name: 'Publish', exact: true }).click();
  await expect(page.getByTestId('page-status')).toHaveText(/Published/);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/site/acceptance-page');
  await expect(page.locator('.te-page h2').first()).toBeVisible();
  await expect(page.getByText('Inline edited title')).toBeVisible();
  await expect(page.locator('.ed-node, .ed-toolbar, [data-node-id]')).toHaveCount(0);
  await expect(page.locator('h2', { hasText: 'Inline edited title' })).toHaveCSS('font-size', '28px');
  await page.setViewportSize({ width: 1440, height: 900 });
  await expect(page.locator('h2', { hasText: 'Inline edited title' })).toHaveCSS('font-size', '48px');
});

test('templates, reusable elements and invalid nesting', async ({ page }) => {
  await page.getByTestId('new-page').click();
  await page.locator('.ed-modal input.ed-input').fill('Shop');
  await page.locator('.ed-modal .ed-template-card', { has: page.locator('strong', { hasText: 'E-commerce Website' }) }).click();
  await page.getByRole('button', { name: 'Create and open editor' }).click();
  await expect(canvas(page).locator('[data-widget="product-grid"]')).toHaveCount(1);

  // Footer may only live at the page root: dropping it into a form is rejected
  const formField = canvas(page).locator('[data-widget="form"] [data-widget="text-input"]').first();
  await page.locator('.ed-search input').fill('footer');
  await page.locator('[data-widget-tile="footer"]').dragTo(formField);
  await expect(canvas(page).locator('[data-widget="form"] [data-widget="footer"]')).toHaveCount(0);
  await page.locator('.ed-search input').fill('');

  // Save the navbar as a linked reusable element
  await canvas(page).locator('[data-widget="navbar"]').click({ position: { x: 600, y: 20 } });
  await page.getByRole('button', { name: 'Save as reusable' }).click();
  page.once('dialog', (d) => d.accept());
  await page.locator('.ed-modal').getByRole('button', { name: 'Save' }).click();
  await expect(canvas(page).locator('[data-widget="global"]')).toHaveCount(1);
  await page.getByRole('tab', { name: 'Elements' }).click();
  await page.getByRole('tab', { name: 'Saved' }).click();
  await expect(page.locator('.ed-tile--row')).toHaveCount(1);
});

test('resize elements on the canvas, per device, with undo', async ({ page }) => {
  await page.getByTestId('new-page').click();
  await page.locator('.ed-modal input.ed-input').fill('Resize Page');
  await page.locator('.ed-modal .ed-template-card').first().click();
  await page.getByRole('button', { name: 'Create and open editor' }).click();
  await page.locator('[data-widget-tile="button"]').dragTo(page.locator('.ed-empty'));
  const button = canvas(page).locator('[data-widget="button"]');
  await button.click();

  // width handle: drag to about half of the container
  const box = await button.boundingBox();
  const parentBox = await canvas(page).locator('[data-widget="container"] .te-container__inner').first().boundingBox();
  const handle = page.locator('[data-resize="width"]');
  const hb = await handle.boundingBox();
  await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2);
  await page.mouse.down();
  await page.mouse.move(parentBox.x + parentBox.width * 0.5, hb.y + hb.height / 2, { steps: 8 });
  await page.mouse.up();
  const after = await button.boundingBox();
  expect(Math.abs(after.width - parentBox.width * 0.5)).toBeLessThan(parentBox.width * 0.05);
  expect(after.width).not.toBeCloseTo(box.width, 0);

  // the value was written to the width control
  await page.getByRole('tab', { name: 'Properties' }).click();
  await page.locator('.ed-left__body').getByRole('tab', { name: 'Advanced' }).click();
  await expect(control(page, 'width').locator('input').first()).toHaveValue(/^(4[5-9]|5[0-5])(\.\d)?$/);

  // container min-height handle
  await canvas(page).locator('[data-widget="container"]').first().click({ position: { x: 5, y: 5 } });
  const container = canvas(page).locator('[data-widget="container"]').first();
  const cBox = await container.boundingBox();
  const yHandle = page.locator('[data-resize="height"]');
  const yb = await yHandle.boundingBox();
  await page.mouse.move(yb.x + yb.width / 2, yb.y + yb.height / 2);
  await page.mouse.down();
  await page.mouse.move(yb.x + yb.width / 2, yb.y + 150, { steps: 8 });
  await page.mouse.up();
  const cAfter = await container.boundingBox();
  expect(cAfter.height).toBeGreaterThan(cBox.height + 100);

  // undo restores the previous height
  await page.keyboard.press('Control+z');
  await expect.poll(async () => (await container.boundingBox()).height).toBeLessThan(cBox.height + 20);
});
