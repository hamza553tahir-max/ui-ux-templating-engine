# Visual builder guide

## Layout of the editor

| Area | |
|---|---|
| **Toolbar** | Main menu, page selector, add element, undo/redo, device switcher (desktop / tablet / mobile), navigator toggle, save status, preview, open live page, save, publish (with unpublish in its menu) |
| **Left panel** | *Elements* (search, category filter, layout structures, saved reusable elements, all widgets), *Properties* (Content / Style / Advanced / Responsive tabs for the selected element, or page settings when nothing is selected) and *Site* (global colours, fonts, radius, global header/footer, custom themes). Collapsible |
| **Canvas** | The real page, rendered by the production renderer at the selected device width |
| **Navigator** | The element tree: expand/collapse, select, drag to reorder or nest, rename (double-click), hide, lock, duplicate, delete |

The editor has dark and light themes (main menu).

## Adding and arranging

- **Drag** a widget, structure or saved element from the left panel onto the canvas or the navigator.
  A line shows the insertion point; a highlighted box means "inside this container". A red indicator
  means the drop is not allowed (for example a footer inside a form, or a form field outside a form).
- **Click** a tile to insert it after the selected element (or inside it, if it is a container).
- **Move** an element by dragging it on the canvas (grip handle on the selected element) or in the
  navigator, or with Alt + ↑/↓.
- **Resize** the selected element with the handles on its edges: the side handle sets width as a
  percentage of its parent, the bottom handle sets a container's minimum height (or a spacer's size).
  Resizing affects the current device only. Double-click a handle to reset.
- Loose widgets dropped on the page are wrapped in a container automatically.

## The element toolbar

Shown on the selected element: move (drag), select parent, duplicate, copy, paste after, save as
reusable, delete. For global (linked) elements: edit globally and unlink (make an independent copy).

## Editing

- **Inline**: double-click headings, text, buttons and other text fields to edit them on the canvas;
  Enter or clicking away commits.
- **Properties**: controls are generated from the widget definition. Every control has a reset
  button; responsive controls show which device they are editing.
- **Responsive**: switch the device in the toolbar, then change values; they apply to that device only
  and smaller devices inherit. Use *apply to all devices* to make a value global again. The Responsive
  tab shows every override on the element and has per-device visibility toggles.
- **Page settings** (nothing selected, or main menu): name, slug, theme, layout, background, page token
  overrides, SEO title/description/image, page data (JSON) used by `{{ data.* }}` bindings, global
  header/footer visibility, and a validation report.

## Reusable and global elements

- **Save as reusable** on any element or section. Choose whether to replace it with a *linked* (global)
  copy.
- Reusable elements appear under *Elements → Saved*. Dragging one in inserts a linked instance; editing
  the reusable element (dashboard → Reusable, or *edit globally* on an instance) updates every page that
  uses it. *Unlink* turns an instance into an independent copy.
- In *Site settings*, pick a reusable element as the **global header** or **global footer** to show it
  on every page (each page can opt out in its settings).
- Global colours, fonts and radius in *Site settings* apply to every page through design tokens.

## Pages, templates and revisions

From the dashboard: create (blank or from any template), rename, duplicate, delete, import page JSON,
open, preview, and see each page's status. Templates can be previewed live with any theme, duplicated,
imported, exported and deleted (your own).

In the editor's main menu:

- **Apply template** replaces the page content with a template (undoable).
- **Save page as template** adds it to your template library.
- **Revision history** lists every save (last 30) with restore; restoring is undoable.
- **Import / Export page JSON** and **Export static HTML**.

## Media library

Upload images (large images are downscaled in the browser), organise them in folders, set alt text,
add images by URL, preview, replace and delete. Every image or background control opens the library to
pick from.

## Save, preview, publish

| State | Meaning |
|---|---|
| Unsaved changes | Edits not saved yet |
| Draft saved | Saved, never published |
| Saved · not published | Saved changes that differ from the live version |
| Published | The live page matches the saved version |

**Save** validates the page against its schema, persists it and records a revision. **Preview** opens
the saved version. **Publish** snapshots the saved version (with global elements inlined) to
`/site/<slug>`; it does not change until you publish again. Leaving the editor with unsaved changes
asks for confirmation.

## Keyboard shortcuts

| Keys | Action |
|---|---|
| Ctrl/⌘ + S | Save |
| Ctrl/⌘ + Z | Undo |
| Ctrl/⌘ + Shift + Z (or Ctrl + Y) | Redo |
| Ctrl/⌘ + D | Duplicate selected element |
| Ctrl/⌘ + C / V | Copy / paste element |
| Delete | Delete selected element |
| Alt + ↑ / ↓ | Move element up / down |
| Esc | Deselect / exit preview |
| Ctrl/⌘ + Shift + P | Toggle preview |
| Double-click text | Edit inline |

The full list is also in the main menu under *Keyboard shortcuts*.
