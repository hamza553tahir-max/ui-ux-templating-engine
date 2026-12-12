# UI/UX Templating Engine + Visual Builder

A JSON-driven templating engine for React with an Elementor-style visual page builder on top of it.
Pages, templates and themes are plain JSON. The same widget definitions render the editor canvas, the
live preview, the published site and static HTML exports, so there is only one implementation of every
component.

- **Engine:** template, component (widget), theme and control registries; JSON → React renderer with
  validation; design tokens as CSS variables; mobile-first responsive CSS; data binding, conditions,
  repeaters and nesting; static HTML export with SEO metadata.
- **Builder:** three-panel editor (elements/properties, live canvas, navigator), drag and drop with
  nesting rules, inline text editing, per-device styling, undo/redo, reusable and global elements,
  page/template management with revisions, media library, save → preview → publish.
- **Library:** 66 widgets in 11 categories, 5 themes, 6 starter templates (corporate, SaaS, e-commerce,
  admin dashboard, portfolio/agency, product landing).

## Quick start

```bash
npm install
npm run dev            # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm run dev` | Builder, dashboard, previews and widget docs with hot reload |
| `npm run build` / `npm run preview` | Production build of the app |
| `npm test` | 150+ unit, integration and accessibility tests (Vitest + Testing Library + axe-core) |
| `npm run test:e2e` | Playwright: full acceptance flow in a real browser + axe with colour contrast. Needs `npx playwright install chromium` once, or set `PW_CHANNEL=chrome` to use an installed Chrome |

Requires Node 20+.

## Using the engine in code

```jsx
import { createRoot } from 'react-dom/client';
import { setupEngine, TemplateEngine } from './src/index.js';

setupEngine(); // registers built-in widgets, themes and templates

const website = TemplateEngine.render({
  template: 'corporate-business',
  theme: 'corporate',
  data: { title: 'My Website', companyName: 'Initech' },
});
createRoot(document.getElementById('root')).render(website);

// Static HTML (no editor code, no JavaScript needed by the page)
const html = await TemplateEngine.renderToHTML({ template: 'saas-landing', origin: 'https://example.com' });
```

## The app

| Route | |
|---|---|
| `/` | Dashboard: pages (status, rename, duplicate, delete, import), templates, reusable elements, media |
| `/editor/:pageId` | The visual builder |
| `/editor/reusable/:id` | Edit a reusable / global element; every page that uses it updates |
| `/preview/:id` | Preview of the current saved version |
| `/site/:slug` | The published page (production renderer) |
| `/templates/:id` | Live template preview with a theme switcher |
| `/docs/widgets` | Generated reference for every registered widget and its controls |

Everything is stored in `localStorage` (key `te-builder-v1`), so a reload never loses saved work. The
storage adapter can be swapped for a server API (see [docs/extending.md](docs/extending.md)).

## Documentation

| Doc | |
|---|---|
| [Getting started](docs/getting-started.md) | Install, run, first page in the builder and in code |
| [Architecture](docs/architecture.md) | Modules, data flow, page schema, design decisions |
| [Templates](docs/templates.md) | Template JSON, data binding, conditions, repeaters, registering and versioning |
| [Widgets and controls](docs/widgets.md) | Writing and registering widgets, control types, nesting rules, custom controls |
| [Themes and design tokens](docs/themes-and-tokens.md) | Token reference, themes, overrides at site/template/page/element level |
| [Responsive design](docs/responsive.md) | Breakpoints, per-device values, CSS generation |
| [Visual builder guide](docs/builder.md) | Every feature of the editor and its keyboard shortcuts |
| [Extending the engine](docs/extending.md) | Custom renderers, storage, reusable sections, layout structures |
| [API reference](docs/api.md) | Every public export |
| [Testing](docs/testing.md) | What is tested and how to run it |
| [examples/](examples) | Runnable examples: custom template, theme and widget (kept working by `tests/integration/examples.test.jsx`) |

## Project structure

```text
src/
  engine/          TemplateEngine, TemplateRenderer, registries, ThemeEngine, LayoutEngine,
                   ResponsiveEngine, StyleEngine, ConfigValidator, HtmlExporter, tree/history utils
  widgets/         The component library, one file per category, each widget = definition + component
  controls/        Shared style control groups (typography, background, border, effects, ...)
  templates/       Starter templates (JSON-like JS modules)
  themes/          Theme JSON files
  design-tokens/   Base token set (base.json)
  styles/          engine.css (widget base styles), editor.css (builder chrome)
  editor/          The visual builder: stores (zustand), drag and drop, panels, canvas, navigator
  pages/           App routes: dashboard, previews, published site, widget docs
  utilities/       Small browser helpers
examples/          Runnable usage examples
tests/             Vitest: unit/, integration/, a11y/
e2e/               Playwright: acceptance flow and real-browser accessibility
docs/              Documentation
```

`src/components/*` from the original brief is `src/widgets/*` here: in this design a component is
always paired with its definition (controls, defaults, nesting rules, docs), and that pair is a widget.
See [docs/architecture.md](docs/architecture.md#decisions) for this and the other deliberate deviations
(no Tailwind, no Storybook, native drag and drop instead of dnd-kit).
