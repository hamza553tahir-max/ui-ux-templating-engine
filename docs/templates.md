# Templates

A template is a page blueprint: metadata, a theme, default data and a tree of elements. Templates
are plain JSON (or JS objects) and never contain rendering logic.

```jsonc
{
  "id": "event-launch",          // unique id
  "name": "Event Launch",
  "category": "landing",         // used for grouping in the template library
  "description": "…",
  "version": 1,                  // numeric; see "Versions"
  "theme": "dark",               // any registered theme id
  "tokens": { "colors": { "primary": "#ff4f9a" } },   // template-level token overrides
  "layout": "full-width",        // full-width | boxed | narrow
  "tags": ["event"],
  "data": { "event": "Frontend Summit", "speakers": [] },
  "settings": { "seo": { "title": "{{ data.event }}" } },
  "sections": [ /* or "elements", or "page": { "elements", "data", "settings" } */ ]
}
```

The six built-in templates live in `src/templates/`. A complete example is
[`examples/custom-template.json`](../examples/custom-template.json).

## Registering

```js
import { TemplateEngine } from './src/index.js';
import eventTemplate from './event-template.json';

TemplateEngine.registerTemplate(eventTemplate); // validates; throws with a list of problems if invalid
TemplateEngine.render({ template: 'event-launch' });
```

Registered templates appear in the builder's template library automatically. Users can also save any
page as a template (**Menu → Save page as template**) and import/export template JSON from the
dashboard.

| API | |
|---|---|
| `TemplateRegistry.register(t)` / `unregister(id)` | Add or remove |
| `get(id, version?)`, `has(id)`, `list()`, `ids()` | Read |
| `listVersions(id)`, `createVersion(id, changes)` | Versioning: `createVersion` registers version + 1 and makes it current |
| `duplicate(id, { id, name })` | Copy under a new id |
| `categories()`, `byCategory(category)` | Grouping |
| `createPage(id, { name })` | A new page from the template, with fresh element ids |
| `exportTemplate(id)` / `importTemplate(json)` | JSON round trip (`{ kind: 'te-template', schema, template }`) |

## Elements

Each entry in `sections`/`elements` is a node. Use the widget id in `type` (or an alias such as
`HeroSection` in `component`). Values go in `content` / `styles` / `advanced`, or all together in `props`
and the engine sorts them by control:

```json
{ "component": "Hero", "props": { "title": "Hi", "layout": "centered", "padding": "120px 24px" } }
```

Run `TemplateEngine.validate(page)` or open `/docs/widgets/<id>` to see every control a widget accepts.

## Dynamic content

### Data binding

Any string value can contain `{{ path }}` placeholders. `data` comes from the template, the page, and
the `data` option of `render()` (later wins):

```json
{ "type": "heading", "content": { "text": "Welcome to {{ data.companyName }}" } }
```

SEO title and description support the same placeholders.

### Conditional sections

`advanced.condition` hides a node unless the expression is true. The expression language is small and
safe (no code execution): paths, `!`, `==`, `!=`, `>`, `>=`, `<`, `<=`, `&&` and `||` (`&&` binds tighter; no parentheses), and
string/number/boolean literals.

```json
{ "type": "pricing", "advanced": { "condition": "data.showPricing && data.plan != 'enterprise'" } }
```

Conditions are not applied inside the editor, so hidden sections stay editable.

### Repeating components

`repeat` renders a node once per item of an array. The item is available under `as` (default `item`),
and `index` holds its position:

```json
{
  "type": "card",
  "repeat": { "source": "data.speakers", "as": "speaker" },
  "children": [{ "type": "heading", "content": { "text": "{{ speaker.name }}" } }]
}
```

### Visibility

- `hidden: true` removes a node from the output (the navigator's eye icon).
- `advanced.hideOnDesktop` / `hideOnTablet` / `hideOnMobile` hide it per device with CSS.

## Validation and errors

`register`, `render` and the builder's save action validate the document. Errors (these block):

- duplicate or missing ids, missing `type`, non-object buckets, non-array `children`
- a widget placed where its nesting rules forbid (for example a footer inside a form)
- children on a widget that is not a container

Warnings (these render): unknown widget types (skipped in production, placeholder in the editor) and
prop values that do not match their control type. Pass `{ strictProps: true }` to `validatePage` to
turn prop warnings into errors.
