# Architecture

```text
                ┌───────────────────────── src/engine ─────────────────────────┐
 JSON config →  │ ConfigValidator → TemplateRegistry → TemplateEngine.render()  │
 (template,     │        │                                  │                   │
  page, theme,  │ ComponentRegistry (widgets) ◄── TemplateRenderer (JSON→React) │ → React tree
  data)         │ ThemeEngine (tokens→CSS vars)   StyleEngine (scoped CSS)      │ → static HTML
                │ ResponsiveEngine (devices)      LayoutEngine (structures)     │   (HtmlExporter)
                └───────────────────────────────────────────────────────────────┘
                         ▲ same widget definitions and renderer ▲
                ┌───────────────────────── src/editor ─────────────────────────┐
                │ editorStore (history, selection, DnD)  siteStore (persisted) │
                │ Canvas · ElementsPanel · PropertiesPanel · Navigator · Media │
                └───────────────────────────────────────────────────────────────┘
```

## Modules

| Module | Responsibility |
|---|---|
| `TemplateEngine` | Developer facade: `render`, `renderToHTML`, `register*`, `createPage`, `validate`, `updateConfig`, `setValue`, token access, import/export |
| `TemplateRegistry` | Stores templates with versions; duplicate, categorize, export/import; `createPage` clones a template into a page with fresh ids |
| `ComponentRegistry` (= `WidgetRegistry`) | Widget definitions: normalizes controls into one flat list, aliases (`HeroSection` → `hero`), defaults, nesting rules (`canAccept`), prop validation |
| `ControlRegistry` | Maps control types (`text`, `color`, `box`, …) to the editor inputs that edit them |
| `TemplateRenderer` | `PageRenderer` and `RenderNode`: resolves widgets, interpolates data, evaluates conditions, repeats nodes, isolates errors per widget, wraps nodes for the editor when an editor context is present |
| `ConfigValidator` | Normalizes loose input (`sections`, `component`, `props`, `settings`) into the page schema and validates structure, ids, nesting and prop types |
| `ThemeEngine` (= `ThemeRegistry`) | Themes as token JSON with `extends`; flattens tokens into `--te-*` CSS variables |
| `ResponsiveEngine` | Devices, breakpoints, per-device values, inheritance, media/container query preludes |
| `StyleEngine` | Turns control values into node-scoped CSS (`.te-page .te-n-<id>`), mobile-first |
| `LayoutEngine` | Page layouts (full width, boxed, narrow) and insertable layout structures |
| `HtmlExporter` | Server-renders a page to a standalone HTML document with SEO tags |

## Page schema

```jsonc
{
  "id": "page-home",
  "name": "Home",
  "slug": "home",
  "template": "custom",          // template id it came from
  "version": 1,                  // schema version
  "theme": "light",
  "data": { "title": "Hello" },  // content data for {{ data.* }} bindings
  "settings": {
    "layout": "full-width",      // full-width | boxed | narrow
    "background": "", "textColor": "", "maxWidth": "",
    "tokens": {},                // page-level token overrides
    "seo": { "title": "", "description": "", "ogImage": "" },
    "showGlobalHeader": true, "showGlobalFooter": true
  },
  "elements": [ /* nodes */ ]
}
```

A node:

```jsonc
{
  "id": "heading-1",
  "type": "heading",             // widget id or alias
  "label": "Main title",         // optional navigator name
  "hidden": false, "locked": false,
  "content":  { "text": "Welcome", "htmlTag": "h1" },          // Content tab
  "styles":   { "fontSize": { "desktop": 48, "mobile": 28 } }, // Style tab
  "advanced": { "padding": "24px", "condition": "data.showIntro", "hideOnMobile": false }, // Advanced + Responsive tabs
  "repeat":   { "source": "data.items", "as": "item" },        // optional
  "children": [ ]                                               // containers only
}
```

Loose input is accepted and normalized: `sections` for `elements`, `component` for `type`, and
`props`/`settings` objects whose keys are sorted into the right bucket by control.

## Rendering pipeline

1. **Normalize and validate** (`resolvePage`). Structural problems (duplicate ids, invalid nesting,
   children on a leaf widget, non-object buckets) throw a readable error listing every problem. Unknown
   widgets and prop type mismatches are warnings: unknown widgets are skipped in production and shown
   as a labelled placeholder in the editor.
2. **Theme**: tokens are resolved (`base.json` → theme `extends` chain → theme → site tokens → page
   tokens) and set as CSS variables on the `.te-page` root.
3. **Styles**: `StyleEngine` walks the tree and emits CSS only for values that are set, scoped to each
   node's class, so no widget can affect another.
4. **Nodes**: for each node the renderer resolves the widget, merges defaults, interpolates
   `{{ data.* }}`, evaluates `condition`, expands `repeat`, and renders the widget component inside an
   error boundary.

The editor uses the same `PageRenderer` and passes an editor context; the context swaps the node
wrapper for one with selection, drag and drop and the contextual toolbar. Production output never
imports editor code.

## Editor state

- `editorStore` holds the document being edited as immutable snapshots in an undo history (100 steps;
  typing in a field is coalesced into one step), plus selection, device, drag state and clipboard.
- `siteStore` (zustand `persist`) holds pages, save metadata, published snapshots, revisions (30 per
  page), user templates, reusable elements, media and site settings.
- Publishing snapshots the saved page with reusable (global) elements inlined and site tokens merged,
  so later edits never change the live page until you publish again.

## Decisions

- **Native HTML5 drag and drop instead of dnd-kit.** The canvas renders arbitrary nested widgets; native
  DnD gives drop targets for free on every node with no per-node registration, and works between the
  panel, the canvas and the navigator. Drop position and nesting validity are computed in
  `src/editor/dnd.js`. Keyboard users have Alt + ↑/↓ and the navigator.
- **No Tailwind.** Widgets are styled by design tokens (CSS variables) plus generated, node-scoped CSS
  from control values. Utility classes would duplicate that system and leak into user content. The
  base styles live in one file (`src/styles/engine.css`).
- **No Storybook.** The widget registry already holds names, descriptions, controls and defaults, so
  the app renders a live reference at `/docs/widgets` straight from it, and the builder itself is the
  playground. This avoids a second build and keeps docs from drifting.
- **Container queries in the editor, media queries in production.** The canvas is narrower than the
  window, so device previews use `@container` on the page root; exports convert the same CSS to
  `@media`. What you see per device in the editor is what ships.
- **Widgets need no JavaScript of their own.** Accordions, FAQs and dropdowns use `<details>`; modals,
  drawers, toasts and the mobile menu use the Popover API; tabs use radio inputs and CSS; forms use
  native validation. So the static HTML export works with no script at all, and the in-app published
  page hydrates nothing per widget.
- **`src/widgets` instead of `src/components`.** A widget is a component plus its definition; keeping
  them together makes a widget one self-contained unit to add or remove.
