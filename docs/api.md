# API reference

Everything below is exported from `src/index.js` unless noted.

## Setup

| Export | |
|---|---|
| `setupEngine()` | Registers built-in widgets, themes and templates. Idempotent |

## `TemplateEngine`

| Member | Returns | |
|---|---|---|
| `render({ template \| page, theme?, data?, tokens?, name?, library?, header?, footer? })` | React element | `template` is an id or a template object; throws on invalid config |
| `renderToHTML(options & { origin?, lang? })` | `Promise<string>` | Full HTML document; `origin` makes `/media/…` URLs absolute |
| `resolvePage(options)` | page | Normalized, validated page document |
| `createPage(templateId, { name? })` | page | New page from a template, fresh ids |
| `validate(page)` | `{ valid, errors, warnings }` | |
| `updateConfig(page, nodeId, patch)` | page | Immutable deep merge into a node |
| `setValue(page, nodeId, path, value)` | page | Immutable set by path, e.g. `'content.title'` |
| `buildNode(spec)` | node | Loose spec → full node with ids and defaults |
| `getTokens(themeId, overrides?)` | tokens | Resolved token object |
| `getCssVars(themeId, overrides?)` | object | `{ '--te-color-primary': … }` |
| `registerTemplate(t)`, `registerWidget(def)` (= `registerComponent`), `registerTheme(t)`, `registerControl(type, def)` | | |
| `exportTemplate(id)` / `importTemplate(json)` | string / template | |
| `exportPage(page)` / `importPage(json)` | string / page | `importPage` validates |
| `components`, `widgets`, `templates`, `themes`, `controls`, `layouts` | | The underlying registries |

## Registries

All registries share `register`, `unregister(id)`, `get(id)`, `has(id)`, `list()`, `ids()`,
`subscribe(fn)`.

**`ComponentRegistry` / `WidgetRegistry`**

| | |
|---|---|
| `register(definition)` | Normalizes and stores a widget (see [widgets.md](widgets.md)) |
| `resolve(idOrAlias)` | Definition with `flatControls`, `isContainer`, nesting rules |
| `byCategory()` | `[{ id, label, widgets }]`, ordered like `CATEGORIES` |
| `defaults(type, bucket)` | Default values of a bucket |
| `createNode(type, overrides?)` | New node with defaults and default children |
| `canAccept(parentType \| null, childType)` | Nesting check |
| `validateProps(node)` | `[{ key, message }]` |

**`TemplateRegistry`**: `register(t, { validate })`, `get(id, version?)`, `listVersions(id)`,
`createVersion(id, changes)`, `duplicate(id, { id, name })`, `categories()`, `byCategory(c)`,
`createPage(id, opts)`, `exportTemplate(id)`, `importTemplate(json)`.

**`ThemeRegistry` / `ThemeEngine`**: `register(theme)`, `resolveTokens(id, overrides?)`,
`cssVars(id, overrides?)`, `getToken(id, path)`, `createTheme({ id, name, extends, tokens, mode })`.
Also `tokensToCssVars(tokens)`.

**`ControlRegistry`**: `register(type, { component })`.

## Rendering

| Export | |
|---|---|
| `PageRenderer` | `{ page, data?, library?, header?, footer?, mode?, registry?, themes?, cssMode?: 'media' \| 'container', className?, style? }` |
| `TemplateRenderer` | Alias of `PageRenderer` |
| `RenderNode` | Renders one node: `{ node, scope?, parent? }` (inside a `PageRenderer`) |
| `Editable` | `{ node, field, value, as?, className?, multiline? }` — inline-editable text in the builder, plain text elsewhere |
| `useRenderContext()`, `useIsEditor()` | Render context hooks for widgets |
| `renderPageToHtml(page, options)` | Static HTML document |
| `generatePageCss(elements, resolveDef, { mode, editor })` | Scoped CSS for a tree |

## Configuration

| Export | |
|---|---|
| `normalizePage(input, registry)` | Fills defaults, converts `sections`/`component`/`props` |
| `validatePage(page, registry, { strictProps })` | `{ valid, errors, warnings }` |
| `ConfigValidator` | `{ normalizePage, normalizeNode, validatePage, validateTemplate, assertValidPage }` |

## Layout and responsive

| Export | |
|---|---|
| `LayoutEngine` | `{ PAGE_LAYOUTS, LAYOUT_STRUCTURES, getStructure(id), registerStructure(s), pageLayoutStyle(settings) }` |
| `ResponsiveEngine` | `DEVICES`, `BREAKPOINTS`, `DEVICE_WIDTHS`, `isResponsiveValue`, `resolveValue(v, device)`, `hasOwnValue`, `setDeviceValue(v, device, next)`, `listOverrides`, `deviceForWidth(px)`, `queryPrelude(range, mode)` |

## Utilities

| Export | |
|---|---|
| `tree` | `walk`, `findNode`, `findParent`, `getAncestors`, `isDescendant`, `updateNode`, `removeNode`, `insertNode`, `moveNode`, `cloneWithNewIds`, `duplicateNode`, `countNodes`, `collectIds` (all immutable) |
| `COMMON_GROUPS` | Shared control groups |
| `Icon`, `ICON_NAMES` | Curated lucide icon set used by widgets |

## Builder internals (`src/editor`)

Not part of the engine API, but useful for integrations:

- `useSiteStore` (`src/editor/store/siteStore.js`): pages, revisions, published snapshots, templates,
  reusables, media, site settings, and their actions (`createPage`, `savePage`, `publishPage`, …).
- `useEditorStore` (`src/editor/store/editorStore.js`): the open document with history and all editing
  actions (`addWidget`, `moveNode`, `setField`, `undo`, …).
- `setStorageAdapter`, `onStorageError` (`src/editor/store/storage.js`).
