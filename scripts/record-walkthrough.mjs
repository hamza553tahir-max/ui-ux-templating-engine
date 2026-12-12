/**
 * Records a captioned walkthrough of the builder with Playwright.
 *   npm run dev          (in another terminal)
 *   node scripts/record-walkthrough.mjs [outDir]
 * Produces walkthrough.webm in outDir (default ./walkthrough). Set PW_CHANNEL=chrome to use Chrome.
 */
import { chromium } from '@playwright/test';
import { mkdirSync, readdirSync, renameSync } from 'node:fs';
import { join } from 'node:path';

const BASE = process.env.BASE_URL || 'http://localhost:5173';
const OUT = process.argv[2] || 'walkthrough';
const W = 1440;
const H = 900;
mkdirSync(OUT, { recursive: true });

const OVERLAY = () => {
  if (window !== window.top) return; // not inside the phone-frame iframe
  const install = () => {
    if (document.getElementById('wt-caption')) return;
    const style = document.createElement('style');
    style.textContent = `
      #wt-caption{position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:2147483647;max-width:min(1000px,90vw);
        padding:12px 22px;border-radius:12px;background:rgba(12,14,20,.88);color:#fff;font:500 19px/1.45 Inter,system-ui,sans-serif;
        text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.35);pointer-events:none;transition:opacity .25s}
      #wt-caption:empty{opacity:0}
      #wt-step{display:block;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#a395ff;margin-bottom:2px}
      #wt-cursor{position:fixed;left:0;top:0;width:22px;height:22px;margin:-3px 0 0 -3px;z-index:2147483647;pointer-events:none;
        background:no-repeat url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24'%3E%3Cpath d='M4 2l15 9-6.5 1.5L9 19z' fill='%23111' stroke='%23fff' stroke-width='1.6' stroke-linejoin='round'/%3E%3C/svg%3E");}
      #wt-cursor.down::after{content:'';position:absolute;left:-8px;top:-8px;width:22px;height:22px;border-radius:50%;background:rgba(124,108,246,.45)}
      #wt-title{position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;
        background:radial-gradient(circle at 30% 20%,#2a2363,#0b0d12 70%);color:#fff;font-family:Inter,system-ui,sans-serif;text-align:center}
      #wt-title h1{margin:0;font-size:54px;letter-spacing:-.02em}#wt-title p{margin:0;font-size:22px;color:#c9c6ff;max-width:900px}`;
    document.head.appendChild(style);
    const cap = document.createElement('div');
    cap.id = 'wt-caption';
    document.body.appendChild(cap);
    const cur = document.createElement('div');
    cur.id = 'wt-cursor';
    document.body.appendChild(cur);
    const saved = JSON.parse(sessionStorage.getItem('wt') || '{}');
    if (saved.text) cap.innerHTML = saved.html;
    if (saved.x != null) cur.style.transform = `translate(${saved.x}px,${saved.y}px)`;
    const move = (e) => {
      cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
      const s = JSON.parse(sessionStorage.getItem('wt') || '{}');
      s.x = e.clientX; s.y = e.clientY;
      sessionStorage.setItem('wt', JSON.stringify(s));
    };
    addEventListener('mousemove', move, true);
    addEventListener('dragover', move, true);
    addEventListener('drag', (e) => e.clientX && move(e), true);
    addEventListener('mousedown', () => cur.classList.add('down'), true);
    addEventListener('mouseup', () => cur.classList.remove('down'), true);
    addEventListener('drop', () => cur.classList.remove('down'), true);
    addEventListener('dragend', () => cur.classList.remove('down'), true);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', install);
  else install();
};

const browser = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
const context = await browser.newContext({ viewport: { width: W, height: H }, recordVideo: { dir: OUT, size: { width: W, height: H } } });
await context.addInitScript(OVERLAY);
const page = await context.newPage();
const wait = (ms) => page.waitForTimeout(ms);

let step = 0;
async function say(text, ms = 2600, { numbered = true } = {}) {
  if (numbered) step += 1;
  const html = text ? `${numbered ? `<span id="wt-step">Step ${step}</span>` : ''}${text}` : '';
  await page.evaluate(
    ({ html, text }) => {
      const s = JSON.parse(sessionStorage.getItem('wt') || '{}');
      Object.assign(s, { html, text });
      sessionStorage.setItem('wt', JSON.stringify(s));
      const el = document.getElementById('wt-caption');
      if (el) el.innerHTML = html;
    },
    { html, text },
  );
  await wait(ms);
}
async function center(locator) {
  await locator.scrollIntoViewIfNeeded();
  const b = await locator.boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2, b };
}
async function moveTo(locator, steps = 18) {
  const c = await center(locator);
  await page.mouse.move(c.x, c.y, { steps });
  return c;
}
async function click(locator, pause = 350) {
  await moveTo(locator);
  await wait(pause);
  await locator.click();
}
async function drag(from, to, { dx = 0, dy = 0, at } = {}) {
  const a = await moveTo(from);
  await wait(250);
  await page.mouse.down();
  await page.mouse.move(a.x + 12, a.y + 6, { steps: 4 });
  const target = await to.boundingBox();
  const x = at ? target.x + at.x : target.x + target.width / 2 + dx;
  const y = at ? target.y + at.y : target.y + target.height / 2 + dy;
  await page.mouse.move(x, y, { steps: 28 });
  await wait(350);
  await page.mouse.move(x + 2, y + 1, { steps: 2 });
  await page.mouse.up();
  await wait(500);
}
async function typeInto(locator, text) {
  await click(locator);
  await page.keyboard.press('ControlOrMeta+a'); // replace, as a person would
  await locator.pressSequentially(text, { delay: 45 });
}
const canvas = () => page.locator('.ed-frame .te-page');
const control = (key) => page.locator(`[data-control="${key}"]`).first();

/* ----------------------------------------------------------------------------- */
await page.goto(BASE);
await page.evaluate(() => localStorage.clear());
await page.reload();
await page.evaluate(() => {
  const t = document.createElement('div');
  t.id = 'wt-title';
  t.innerHTML = '<h1>UI/UX Templating Engine</h1><p>A walkthrough of the visual builder: create a page, design it for every device, save, preview and publish.</p>';
  document.body.appendChild(t);
});
await wait(3500);
await page.evaluate(() => document.getElementById('wt-title')?.remove());

await say('The dashboard lists your pages, templates, reusable elements and media.', 3200);
await click(page.locator('.dash__tab', { hasText: 'Templates' }));
await say('Six starter templates are included: corporate, SaaS, e-commerce, dashboard, portfolio and product landing.', 3600, { numbered: false });
await page.mouse.wheel(0, 500);
await wait(1500);
await page.mouse.wheel(0, -500);
await click(page.locator('.dash__tab', { hasText: 'Pages' }));

await say('Create a new page from a blank canvas.', 1800);
await click(page.getByTestId('new-page'));
await typeInto(page.locator('.ed-modal input.ed-input'), 'Spring Launch');
await click(page.locator('.ed-modal .ed-template-card').first());
await click(page.getByRole('button', { name: 'Create and open editor' }));
await page.locator('.ed-empty').waitFor();
await say('The editor has three panels: elements and properties, the live canvas, and the navigator.', 3600, { numbered: false });

await say('Drag a heading onto the canvas. It is placed in a section container automatically.', 1200);
await drag(page.locator('[data-widget-tile="heading"]'), page.locator('.ed-empty'));
await wait(900);
const heading = canvas().locator('[data-widget="heading"]');

await say('Add a button the same way. Every drop is checked against nesting rules.', 1000);
const hb = await heading.boundingBox();
await drag(page.locator('[data-widget-tile="button"]'), heading, { at: { x: 60, y: hb.height - 3 } });
await wait(900);

await say('Search the library and drop a feature grid section below.', 1000);
await typeInto(page.locator('.ed-search input'), 'feature');
await wait(600);
const fb = await canvas().boundingBox();
await drag(page.locator('[data-widget-tile="feature-grid"]'), canvas(), { at: { x: fb.width / 2, y: fb.height - 25 } });
await page.locator('.ed-search input').fill('');
await wait(1200);

await say('Rearrange sections by dragging them in the navigator.', 1000);
const rows = page.locator('.ed-tree > [role="none"] > .ed-tree__row');
await drag(rows.nth(1), rows.nth(0), { at: { x: 60, y: 3 } });
await wait(1500);

await say('Select the heading and edit its content in the Properties panel.', 1200);
await click(heading);
await wait(500);
await typeInto(control('text').locator('textarea'), 'Spring collection is here');
await wait(1200);

await say('Style tab: change colour and font size. The canvas updates immediately.', 1200);
await click(page.getByRole('tab', { name: 'Style' }));
await typeInto(control('color').locator('input[type="text"]'), '#7c3aed');
await typeInto(control('fontSize').locator('input.ed-input').first(), '52');
await wait(1500);

await say('Switch to tablet and set a smaller size. It only applies to tablet.', 1200);
await click(page.getByRole('radio', { name: 'Tablet' }));
await wait(800);
await typeInto(control('fontSize').locator('input.ed-input').first(), '38');
await wait(1500);
await say('Mobile gets its own value too. Desktop keeps 52px.', 1000, { numbered: false });
await click(page.getByRole('radio', { name: 'Mobile' }));
await wait(800);
await typeInto(control('fontSize').locator('input.ed-input').first(), '30');
await wait(1800);
await click(page.getByRole('radio', { name: 'Desktop' }));
await wait(1200);

await say('Edit text directly on the canvas.', 1000);
await click(heading.locator('h2'));
await page.keyboard.press('ControlOrMeta+a');
await page.keyboard.type('Fresh styles for spring', { delay: 55 });
await page.keyboard.press('Enter');
await wait(1200);

await say('Undo and redo every change (Ctrl+Z / Ctrl+Shift+Z).', 800);
await page.mouse.click(fb.x - 10, fb.y + 5);
await page.keyboard.press('ControlOrMeta+z');
await wait(1300);
await page.keyboard.press('ControlOrMeta+Shift+z');
await wait(1500);

await say('Resize the selected element with the handle on its edge.', 1000);
const button = canvas().locator('[data-widget="button"]');
await click(button);
await wait(500);
const handle = page.locator('[data-resize="width"]');
const inner = await canvas().locator('[data-widget="container"] .te-container__inner').first().boundingBox();
const hc = await moveTo(handle);
await page.mouse.down();
await page.mouse.move(inner.x + inner.width * 0.45, hc.y, { steps: 30 });
await page.mouse.up();
await wait(1500);

await say('Save. The page is validated and a revision is stored.', 1000);
await click(page.getByRole('button', { name: 'Save', exact: true }));
await wait(1800);
await say('Reload the browser: nothing is lost.', 1000);
await page.reload();
await canvas().locator('[data-widget="heading"]').waitFor();
await wait(2200);

await say('Preview shows the page without any editor controls.', 1000);
await click(page.getByRole('button', { name: 'Preview', exact: true }));
await wait(2000);
await click(page.getByRole('button', { name: 'Exit preview' }));
await wait(600);

await say('Publish. The status changes from “Draft saved” to “Published”.', 1000);
await click(page.getByRole('button', { name: 'Publish', exact: true }));
await wait(2200);

await say('The published page is rendered by the production renderer: no editor code.', 800);
await page.goto(`${BASE}/site/spring-launch`);
await wait(2600);
await say('On a phone-sized screen the mobile font size and stacked layout apply.', 600, { numbered: false });
// show the same URL in a phone-sized frame so the video keeps one size
await page.evaluate((url) => {
  const wrap = document.createElement('div');
  wrap.id = 'wt-phone';
  wrap.style.cssText = 'position:fixed;inset:0;z-index:2147483640;display:flex;align-items:center;justify-content:center;background:rgba(11,13,18,.92)';
  wrap.innerHTML = `<iframe src="${url}" title="Mobile view" style="width:390px;height:780px;border:10px solid #1f2330;border-radius:36px;background:#fff;box-shadow:0 30px 80px rgba(0,0,0,.5)"></iframe>`;
  document.body.appendChild(wrap);
}, `${BASE}/site/spring-launch`);
await page.frameLocator('#wt-phone iframe').locator('.te-page h2').first().waitFor();
await wait(2200);
await page.mouse.move(W / 2, H / 2, { steps: 10 });
await page.mouse.wheel(0, 500);
await wait(1800);
await page.mouse.wheel(0, -500);
await wait(1200);
await page.evaluate(() => document.getElementById('wt-phone')?.remove());
await wait(800);

await say('Templates can be previewed live with any theme.', 800);
await page.goto(`${BASE}/templates/corporate-business`);
await wait(2000);
const themeSelect = page.locator('select').first();
if (await themeSelect.count()) {
  await moveTo(themeSelect);
  await themeSelect.selectOption('dark');
  await wait(2000);
  await themeSelect.selectOption('luxury');
  await wait(2000);
}
await page.mouse.wheel(0, 900);
await wait(1800);

await say('Every widget has a generated reference page with its controls and a live preview.', 800);
await page.goto(`${BASE}/docs/widgets/pricing`);
await wait(3200);

await say('', 0, { numbered: false });
await page.evaluate(() => {
  const t = document.createElement('div');
  t.id = 'wt-title';
  t.innerHTML = '<h1>That’s the builder</h1><p>66 widgets · 5 themes · 6 templates · JSON pages · static HTML export<br>See the documentation PDF for the developer API.</p>';
  document.body.appendChild(t);
});
await wait(3500);

const video = page.video();
await context.close();
await browser.close();
const path = await video.path();
const target = join(OUT, 'walkthrough.webm');
renameSync(path, target);
for (const f of readdirSync(OUT)) if (f.endsWith('.webm') && f !== 'walkthrough.webm') console.log('extra', f);
console.log(target);
