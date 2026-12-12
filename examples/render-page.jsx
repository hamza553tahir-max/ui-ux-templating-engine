/**
 * Using the engine without the builder: render a template, a JSON config,
 * or export static HTML.
 */
import { createRoot } from 'react-dom/client';
import { setupEngine, TemplateEngine, ThemeRegistry } from '../src/index.js';
import eventTemplate from './custom-template.json';
import eventTheme from './custom-theme.json';
import { registerCountdown } from './custom-widget.jsx';

// 1. Register the built-in widgets, themes and templates (idempotent).
setupEngine();

// 2. Add your own pieces.
if (!ThemeRegistry.has(eventTheme.id)) TemplateEngine.registerTheme(eventTheme);
registerCountdown();
TemplateEngine.registerTemplate(eventTemplate);

// 3. Render a built-in template with a theme and injected data.
export const corporate = TemplateEngine.render({
  template: 'corporate-business',
  theme: 'corporate',
  data: { companyName: 'Initech', title: 'My Website' },
});

// 4. Render your template with different data.
export const event = TemplateEngine.render({ template: 'event-launch', data: { city: 'Porto', showSponsors: true } });

// 5. Static HTML for a CDN or email (no editor code, mobile-first @media CSS).
export const html = () => TemplateEngine.renderToHTML({ template: 'event-launch', origin: 'https://example.com' });

// In a browser:
//   createRoot(document.getElementById('root')).render(event);
export function mount(el) {
  createRoot(el).render(event);
}
