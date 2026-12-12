# Themes and design tokens

## Tokens

All visual decisions come from tokens defined in [`src/design-tokens/base.json`](../src/design-tokens/base.json).
They are flattened into CSS custom properties on the page root (`.te-page`), and widget CSS uses only
these variables.

| Token group | CSS variable | Keys |
|---|---|---|
| `colors` | `--te-color-*` | primary, primary-contrast, secondary, accent, background, surface, surface-alt, text, text-muted, heading, border, success, warning, error, info |
| `typography.fontFamily` | `--te-font-*` | body, heading, mono |
| `typography.fontSize` | `--te-text-*` | xs, sm, md, lg, xl, 2xl … 6xl |
| `typography.fontWeight` | `--te-weight-*` | regular, medium, semibold, bold, heading |
| `typography.lineHeight` | `--te-leading-*` | tight, snug, normal, relaxed |
| `typography.letterSpacing` | `--te-tracking-*` | tight, normal, wide |
| `spacing` | `--te-space-*` | xs, sm, md, lg, xl, 2xl, 3xl, section, component, gap |
| `radius` | `--te-radius-*` | none, sm, md, lg, xl, full, button, card |
| `shadow` | `--te-shadow-*` | sm, md, lg, xl |
| `breakpoints` | `--te-bp-*` | tablet, desktop, large |
| `container` | `--te-container-*` | narrow, boxed, wide |
| `zIndex` | `--te-z-*` | base, dropdown, sticky, overlay, modal, toast |
| `transition` | `--te-duration-*` | fast, normal, slow, easing |

camelCase keys become kebab-case (`textMuted` → `--te-color-text-muted`). Any value field in the builder
accepts a variable, e.g. `var(--te-color-accent)`, and the colour picker offers the theme palette.

```js
TemplateEngine.getTokens('dark');                 // resolved token object
TemplateEngine.getCssVars('dark', overrides);     // { '--te-color-primary': '#818cf8', … }
ThemeRegistry.getToken('luxury', 'colors.primary');
```

## Themes

Built in: `light`, `dark`, `corporate`, `minimal`, `luxury` (in `src/themes/*.json`). A theme is JSON:

```json
{
  "id": "event-night",
  "name": "Event Night",
  "extends": "dark",
  "mode": "dark",
  "tokens": {
    "colors": { "primary": "#ff4f9a", "accent": "#ffd166" },
    "typography": { "fontFamily": { "heading": "\"Space Grotesk\", Inter, sans-serif" } },
    "radius": { "md": "14px" }
  }
}
```

Only the tokens that differ are needed: values resolve as `base.json` → the `extends` chain → the
theme. `mode` sets the browser `color-scheme` (form controls, scrollbars).

```js
TemplateEngine.registerTheme(themeJson);
ThemeRegistry.createTheme({ id: 'brand', name: 'Brand', extends: 'light', tokens: { colors: { primary: '#0a7' } } });
TemplateEngine.render({ template: 'saas-landing', theme: 'brand' });
```

Switching theme is a single field (`page.theme`): in the builder it is in **Page settings**, and
`/templates/:id` has a live theme switcher. In **Site settings** users can create custom themes from
an existing one without code.

## Overrides, from widest to narrowest

Each level only overrides what it sets; everything else still comes from the theme.

1. **Site** (Site settings → global colours, fonts, radius): applies to every page.
2. **Template**: `tokens` on the template definition.
3. **Page**: `settings.tokens` (Page settings → style overrides).
4. **Element**: `advanced.tokenOverrides` (Advanced → Attributes), e.g.
   `{ "colors": { "primary": "#e11d48" } }`. The variables are set on that element only, so it and its
   children pick them up.
5. **Single property**: any Style control on an element.

Because overrides are variables, a widget restyled by an element override still follows the design
system (hover states, contrast pairs, spacing scale) instead of being hard-coded.
