# Responsive design

## Devices and breakpoints

| Device | Width | CSS layer |
|---|---|---|
| mobile | < 768px | base (no query) |
| tablet | ≥ 768px | `@media (min-width: 768px)` |
| desktop | ≥ 1024px | `@media (min-width: 1024px)` |
| large | ≥ 1440px | `@media (min-width: 1440px)` |

## Per-device values

Any control marked `responsive` accepts either a single value or an object per device:

```json
{
  "styles": { "fontSize": { "desktop": 48, "tablet": 36, "mobile": 28 } },
  "advanced": { "padding": { "desktop": "96px 24px", "mobile": "56px 20px" } },
  "content": { "columns": { "desktop": 3, "tablet": 2, "mobile": 1 } }
}
```

**Inheritance while editing is desktop-first**, which matches how people design: a value set on
desktop applies everywhere until a smaller device overrides it. Tablet inherits from desktop, mobile
from tablet, large from desktop.

**Generated CSS is mobile-first.** The mobile value is the base rule and larger devices are layered on
with `min-width` queries, so phones download and apply the fewest rules. Example output:

```css
.te-page .te-n-heading-1 { font-size: 28px }
@media (min-width: 768px)  { .te-page .te-n-heading-1 { font-size: 36px } }
@media (min-width: 1024px) { .te-page .te-n-heading-1 { font-size: 48px } }
```

Responsive controls include font size, line height, alignment, spacing (margin, padding, gap),
width and height, grid columns and spans, flex direction, wrapping and alignment, and position offsets.
Visibility per device is in the Responsive tab (`hideOnDesktop`, `hideOnTablet`, `hideOnMobile`).

## In the builder

- The toolbar switches the canvas between desktop, tablet (820px) and mobile (390px).
- Responsive controls show a device icon. Editing on tablet or mobile changes only that device; the
  value from the larger device is shown as inherited until you override it.
- Each control has *reset to inherited* and *apply to all devices*.
- The Responsive tab lists every override on the selected element.
- The canvas uses container queries on the page frame, and production uses the same rules as media
  queries, so the device preview is the actual rendered output.

## Layouts

- **Containers** are flexbox (direction, wrap, justify, align, gap — all per device) or grid (columns
  per device, gap). They can be boxed (inner max width) or full width, and nest freely.
- **Layout structures** insert pre-built containers: 1–4 columns, 30/70, 50/50, 70/30, 2×2 grid,
  sidebar, split screen and dashboard. Multi-column structures stack on mobile.
- **Page layouts**: full width, boxed and narrow (`settings.layout`).
- Widgets with columns (feature grid, pricing, team, product grid, gallery, …) default to 1 column on
  mobile. Pages have `overflow-x: clip` and media is fluid, which prevents horizontal scrolling.

`deviceForWidth(width)` and `resolveValue(value, device)` from `ResponsiveEngine` are available for
custom widgets that need the same logic in JavaScript.
