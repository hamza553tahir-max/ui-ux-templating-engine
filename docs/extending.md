# Extending the engine

Everything the engine and the builder know comes from registries, so extensions are registrations,
not forks. Register your additions once at startup, after `setupEngine()` (in the app this is
`src/main.jsx`).

```js
import { setupEngine, TemplateEngine, WidgetRegistry, ControlRegistry, ThemeRegistry, LayoutEngine } from './src/index.js';

setupEngine();
WidgetRegistry.register(myWidget);          // shows up in Elements, Properties, docs, renderer
ControlRegistry.register('star-rating', { component: StarRating });
ThemeRegistry.register(myTheme);
TemplateEngine.registerTemplate(myTemplate);
LayoutEngine.registerStructure(myStructure);
```

## Custom widgets

See [widgets.md](widgets.md) for the full definition reference and
[`examples/custom-widget.jsx`](../examples/custom-widget.jsx) for a tested example. Guidelines:

- Read values from `content` (already interpolated) and leave styling to controls with `css`
  mappings, so per-device values, the style editor and token overrides work automatically.
- Use theme variables (`var(--te-color-primary)`) in any base CSS you ship.
- Use `Editable` for text that should be editable on the canvas; it renders plain text in production.
- Keep the component free of editor logic; use `useIsEditor()` only for behaviour differences.
- Set `allowedParents` / `allowedChildren` so invalid structures are impossible to build.

Replacing a built-in: register a widget with the same `id`; the last registration wins.

## Custom style options

Two ways to add style options:

1. **Per widget**: add controls under `controls.style` with a `css` mapping:

   ```js
   style: {
     accentBar: { type: 'color', label: 'Accent bar', css: { selector: '&::before', property: 'background' } },
     cardGap: { type: 'dimension', label: 'Card gap', responsive: true, css: { selector: '& .grid', property: 'gap', unit: 'px' } },
     hoverLift: { type: 'toggle', label: 'Lift on hover', css: { state: 'hover', property: 'transform', format: (v) => (v ? 'translateY(-4px)' : undefined) } },
   }
   ```

2. **For every widget**: add a control to a shared group in `src/controls/commonControls.js` (or a new
   group, then list it in a widget's `commonGroups`).

## Custom control types

`ControlRegistry.register(type, { component })`. The component receives
`{ id, value, onChange, control, disabled, context }` and calls `onChange(next)`; `undefined` clears the
value. `context.palette` holds the theme colours for colour-like inputs. See
[widgets.md](widgets.md#custom-control-types).

## Reusable sections

- In the builder: *Save as reusable* on any element. Reusable elements live in the site store and can
  be placed as linked (global) instances or independent copies.
- From code: a reusable section is just a node tree. Insert it as a `global` node that references a
  library entry, and pass the library to the renderer:

  ```jsx
  const library = { 'promo-strip': { id: 'promo-strip', name: 'Promo strip', node: promoNode } };
  <PageRenderer page={{ ...page, elements: [{ id: 'g1', type: 'global', content: { refId: 'promo-strip' } }, ...page.elements] }} library={library} />
  ```

- Or register a layout structure so it appears in the Elements panel:

  ```js
  LayoutEngine.registerStructure({
    id: 'hero-split', label: 'Hero split', ratios: [60, 40],
    build: () => ({ type: 'container', content: { layout: 'grid', columns: { desktop: 2, mobile: 1 } },
                    children: [{ type: 'heading', content: { text: 'Title', htmlTag: 'h1' } }, { type: 'image' }] }),
  });
  ```

## Extending the renderer

- **Custom wrapper element or classes**: `tag` and `wrapperClass` on the widget definition.
- **Scoped registries**: `PageRenderer` takes `registry` and `themes` props, so you can render with an
  isolated set of widgets (for example a restricted set for an email renderer).
- **Data**: pass `data` to `render()`/`PageRenderer` to inject content from an API without touching
  the page JSON. Combine with `repeat` and `condition` for data-driven sections.
- **Different output**: `renderPageToHtml(page, options)` and `buildDocument({ page, markup })` are
  exported separately; wrap them to add analytics tags, a CSP, or a different head.
- **Programmatic edits**: `TemplateEngine.updateConfig(page, id, patch)` and
  `TemplateEngine.setValue(page, id, 'content.title', 'Hi')` return new page objects.

## Storage

The builder persists through a storage adapter that defaults to `localStorage`. To save to a server or
IndexedDB, set an adapter with `getItem`, `setItem` and `removeItem` (synchronous or returning
promises) before the app renders:

```js
import { setStorageAdapter } from './src/editor/store/storage.js';

setStorageAdapter({
  getItem: (key) => fetch(`/api/state/${key}`).then((r) => (r.ok ? r.text() : null)),
  setItem: (key, value) => fetch(`/api/state/${key}`, { method: 'PUT', body: value }),
  removeItem: (key) => fetch(`/api/state/${key}`, { method: 'DELETE' }),
});
```

Storage errors (for example a full quota after large uploads) are reported through
`onStorageError(fn)` and shown in the editor instead of breaking it.
