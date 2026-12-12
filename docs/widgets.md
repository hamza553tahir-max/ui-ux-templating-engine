# Widgets and controls

A **widget** is a React component plus a definition that tells the engine and the builder everything
about it: name, category, icon, controls, defaults, nesting rules, validation and docs. The builder's
Elements panel, Properties panel, navigator, validator and the `/docs/widgets` reference are all
generated from these definitions; nothing is hard-coded per widget.

## A complete widget

```jsx
import { WidgetRegistry, Editable } from './src/index.js';

function Countdown({ node, content, values, scope, mode }) {
  const days = Math.max(0, Math.ceil((new Date(content.date) - Date.now()) / 86_400_000));
  return (
    <div className="countdown">
      <Editable node={node} field="label" value={content.label} as="p" />
      <p className="countdown__value"><strong>{days}</strong> days</p>
    </div>
  );
}

WidgetRegistry.register({
  id: 'countdown',                 // unique id, used as node.type
  name: 'Countdown',
  category: 'interactive',         // one of the 11 categories below
  icon: 'Timer',                   // lucide icon name from src/widgets/Icon.jsx
  description: 'Days left until a date.',
  aliases: ['Timer'],              // other names accepted in JSON
  version: '1.0.0',
  component: Countdown,
  inline: ['label'],               // content fields editable inline on the canvas
  allowedParents: ['container', 'card', 'grid'],   // default ['*']; include 'root' to allow at page level
  // allowedChildren: ['*'],       // makes it a container; list widget ids to restrict
  controls: {
    content: {
      label: { type: 'text', label: 'Label', defaultValue: 'Doors open in' },
      date: { type: 'text', label: 'Date', defaultValue: '2027-06-12', required: true,
              validate: (v) => (Number.isNaN(Date.parse(v)) ? 'Use a valid date' : null) },
    },
    style: {
      numberColor: { type: 'color', label: 'Number color',
                     css: { selector: '& .countdown__value strong', property: 'color' } },
      numberSize: { type: 'dimension', label: 'Number size', responsive: true, units: ['px', 'rem'],
                    defaultValue: 56, css: { selector: '& .countdown__value strong', property: 'font-size', unit: 'px' } },
    },
    advanced: {},
  },
  defaults: { advanced: { padding: '24px' } },     // defaults for shared controls
  docs: 'Shown on /docs/widgets/countdown.',
});
```

The full, tested version is [`examples/custom-widget.jsx`](../examples/custom-widget.jsx).

### Component props

| Prop | |
|---|---|
| `content` | Content-tab values with defaults applied and `{{ }}` placeholders resolved |
| `values` | All values (content, style, advanced) with defaults, unresolved; responsive values stay `{ desktop, tablet, mobile }` |
| `node` | The raw node (use `node.id`, and pass it to `Editable`) |
| `scope` | Data scope: `{ data, page, item, index, … }` |
| `mode` | `'editor'` on the builder canvas, otherwise the `mode` given to `PageRenderer` (default `'production'`) |
| `children` | Rendered children, for containers |

Use `useIsEditor()` if a widget must behave differently while editing (for example to keep a modal
open). Editor-only code paths never run in exports.

### Definition reference

| Field | |
|---|---|
| `id`, `name`, `component` | Required |
| `category`, `icon`, `description`, `aliases`, `version`, `docs` | Library and docs metadata |
| `controls.content/style/advanced/responsive` | Control definitions per tab |
| `defaultProps` | Plain default values; matched to controls by key, or added as simple content controls |
| `defaults` | `{ content, styles, advanced }` default values, including for shared controls |
| `commonGroups` | Shared control groups to include (default: all — typography, background, border, effects, dimensions, position, attributes, responsive). Pass `[]` to opt out |
| `allowedParents`, `allowedChildren` | Nesting rules; a widget is a container when `allowedChildren` is an array |
| `defaultChildren(create)` | Children created when the widget is added (e.g. a form's default fields) |
| `inline` | Content fields editable on the canvas through `Editable` |
| `tag`, `wrapperClass` | Wrapper element (string or `content => string`) and extra wrapper classes |
| `validate(node)` | Returns error message(s) for the whole node |
| `hidden` | Keep out of the Elements panel |

### Categories

`basic`, `layout`, `typography`, `media`, `buttons`, `forms`, `navigation`, `content`, `interactive`,
`data`, `advanced`.

## Controls

A control describes one setting: how the builder edits it, its default, and optionally how it becomes
CSS.

| Field | |
|---|---|
| `type` | Control type (below). `responsive-<type>` is shorthand for `responsive: true` |
| `label`, `help`, `placeholder`, `group` | Display |
| `defaultValue` (or `default`) | Default |
| `responsive` | Allows `{ desktop, tablet, mobile, large }` values, edited per device |
| `options` | For `select`/`font`/`icon`: strings or `{ label, value }` |
| `min`, `max`, `step`, `units` | For number, slider and dimension |
| `showIf` | `{ otherKey: value }` or `{ otherKey: [values] }` — show only when it matches |
| `required`, `validate(value, node)` | Validation |
| `css` | `{ selector = '&', property, unit, format(value, values), when(values), state: 'hover', always }` |

`selector` is relative to the widget wrapper: `&` is the wrapper, `& .title` a descendant, and a
selector without `&` is treated as a descendant. `property` may be an array. Generated rules are scoped
to the node (`.te-page .te-n-<id>`), so they can never affect other elements.

### Built-in control types

`text`, `textarea`, `number`, `slider`, `select`, `toggle`, `color`, `dimension`, `box` (margin,
padding, radius), `media`, `url`, `icon`, `repeater` (with `fields`), `font`, `code`, `shadow`.

### Shared style groups

Every widget gets these unless it opts out with `commonGroups`:

| Group | Tab | Controls |
|---|---|---|
| Typography | Style | color, font family, size, weight, line height, letter spacing, alignment, transform, decoration |
| Background | Style | color, gradient (from, to, angle) or image (position, size, repeat), overlay color |
| Border | Style | width, style, color, radius |
| Effects | Style | shadow, opacity, rotate, scale, transition duration, hover color/background/scale/shadow, entrance animation and duration |
| Dimensions | Advanced | margin, padding, width, min/max width, height, min/max height, grid column span, align self, flex grow, order |
| Position | Advanced | position (static, relative, absolute, sticky, fixed), top/right/bottom/left, z-index |
| Attributes | Advanced | CSS id, CSS classes, aria-label, condition, element token overrides, custom CSS |
| Responsive | Responsive | hide on desktop / tablet / mobile |

### Custom control types

Register an input component for a new `type`; every widget can then use it.

```jsx
import { ControlRegistry } from './src/index.js';

function StarRating({ id, value = 0, onChange, control, disabled }) {
  return (
    <div role="radiogroup" aria-labelledby={id}>
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" role="radio" aria-checked={value === n} disabled={disabled}
                onClick={() => onChange(n)}>{n <= value ? '★' : '☆'}</button>
      ))}
    </div>
  );
}

ControlRegistry.register('star-rating', { component: StarRating });

// in a widget definition
controls: { content: { rating: { type: 'star-rating', label: 'Rating', defaultValue: 4 } } }
```

`onChange(undefined)` clears the value so it inherits again. The Properties panel adds the label,
device switcher, reset and inheritance indicators around your input.

## Nesting rules

`ComponentRegistry.canAccept(parentType, childType)` decides every drop in the builder and every
structural check in the validator. `parentType` `null` means the page root. Built-in examples:

- form fields (`text-input`, `checkbox`, …) only inside a `form`
- `footer` only at the page root
- leaf widgets (heading, button, …) never accept children

When a user drops a loose widget on the page root, the builder wraps it in a container automatically;
sections from the *content* category and widgets that allow `root` are placed directly.
