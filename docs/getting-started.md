# Getting started

## Install and run

```bash
npm install
npm run dev        # opens the dashboard at http://localhost:5173
```

Node 20 or newer is required. There is no backend: the builder stores its data in the browser's
`localStorage`.

## Build your first page in the builder

1. On the dashboard click **New page**, give it a name, pick **Blank page** or a template, and choose
   **Create and open editor**.
2. Drag a widget from the **Elements** panel onto the canvas. Loose widgets dropped on the page get a
   container (a section) automatically; sections such as *Hero* or *Pricing* are placed as they are.
   Use the layout presets (1–4 columns, 30/70, 50/50, 70/30, grid, sidebar, split screen, dashboard)
   to start from a structure.
3. Click an element to select it. The left panel switches to **Properties** with the *Content*, *Style*,
   *Advanced* and *Responsive* tabs. Double-click text on the canvas to edit it in place.
4. Switch the device in the toolbar (desktop, tablet, mobile). Responsive controls show a device icon;
   changing them while on tablet or mobile only changes that device.
5. Reorder by dragging on the canvas (use the grip in the element toolbar) or in the **Navigator**.
6. **Save** (Ctrl/⌘ + S) stores the page and a revision. **Preview** shows the saved version.
   **Publish** makes the saved version live at `/site/<slug>`. The status pill shows *Unsaved changes*,
   *Draft saved*, *Saved · not published* or *Published*.

## Render pages from code

```jsx
import { createRoot } from 'react-dom/client';
import { setupEngine, TemplateEngine } from './src/index.js';

setupEngine();

createRoot(document.getElementById('root')).render(
  TemplateEngine.render({ template: 'saas-landing', theme: 'light', data: { product: 'Acme' } }),
);
```

Pass a page or template object instead of an id to render your own JSON:

```js
TemplateEngine.render({
  template: {
    name: 'Hello',
    theme: 'minimal',
    sections: [
      { component: 'Hero', props: { title: 'Hello {{ data.name }}' } },
      { type: 'footer' },
    ],
  },
  data: { name: 'world' },
});
```

Static HTML for hosting anywhere:

```js
const html = await TemplateEngine.renderToHTML({ template: 'portfolio-agency', origin: 'https://studio.example' });
```

The builder can also download the HTML of any page from **Menu → Export static HTML**.

## Next steps

- [Architecture](architecture.md) for how the pieces fit together.
- [Templates](templates.md) and [Widgets](widgets.md) to add your own.
- [examples/](../examples) for complete, tested examples.
