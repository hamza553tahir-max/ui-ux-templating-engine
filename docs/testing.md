# Testing

```bash
npm test                         # Vitest: unit, integration, accessibility (jsdom)
npm run test:e2e                 # Playwright: real browser
PW_CHANNEL=chrome npm run test:e2e   # use an installed Chrome instead of Playwright's Chromium
```

The first Playwright run needs `npx playwright install chromium` unless you use `PW_CHANNEL`. The e2e
config starts the dev server itself (or reuses one already on port 5173).

## What is covered

**Unit** (`tests/unit/`)

- `utils.test.js` — deep merge, paths, data interpolation, slugs, escaping; the condition language,
  including that it never executes code.
- `tree-history.test.js` — find/insert/remove/move/duplicate on the element tree; undo/redo, redo
  clearing, edit coalescing, history limit.
- `registries.test.js` — widget registration, aliases, defaults, shared controls, nesting rules, prop
  validation; template registration, versions, duplication, JSON round trip, invalid templates; themes,
  token → CSS variable mapping, theme switching, `extends`, invalid themes; layout structures.
- `responsive-styles.test.js` — device inheritance, per-device set/clear, breakpoints, mobile-first
  CSS order, container vs media queries, hide-per-device, element token overrides, custom CSS.

**Integration** (`tests/integration/`)

- `rendering.test.jsx` — rendering by id with theme and data, nested and loose (`component`/`props`)
  configs, repeaters, conditions and hidden nodes, unknown widgets, error boundaries, invalid config
  errors, immutable updates, page JSON round trip, and static HTML export (SEO, semantics, lazy
  images, media queries, no editor code).
- `editor-store.test.js` — the builder's logic without the UI: auto-wrapping, nesting rejection, moves,
  duplicate/copy/paste/delete, locking, per-device values, undo/redo, dirty state, save/publish status,
  revisions and restore, invalid saves, localStorage persistence, page management, reusable globals,
  page templates.
- `spec-examples.test.jsx` — the configuration snippets from the project brief, used verbatim.
- `examples.test.jsx` — everything in `examples/` keeps working.
- `smoke.test.jsx` — every template validates, renders and exports.

**Accessibility** (`tests/a11y/`)

- axe-core against every starter template and every widget with its default content (colour contrast
  excluded because jsdom cannot compute it).

**End to end** (`e2e/`)

- `builder.spec.js` — the acceptance flow: create a page, drag widgets in (including nesting), reorder
  in the navigator, edit text and styles, set tablet and mobile font sizes, inline editing, undo/redo,
  save, reload with nothing lost, preview, publish, and check the published page at mobile and desktop
  widths has the right sizes and no editor markup. Also: create from a template, invalid nesting is
  refused, save as reusable creates a linked global, canvas resizing per device with undo.
- `a11y.spec.js` — axe including colour contrast on every template at 1440px and 390px.
- `editor-a11y.spec.js` — axe on the dashboard and the editor UI.
