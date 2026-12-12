/**
 * Layout engine: page-level layout modes and insertable layout structures.
 *
 * Page layouts wrap the whole page; structures are pre-built container trees that the
 * editor inserts (1–4 columns, splits, sidebar, dashboard, split-screen, grid).
 */

export const PAGE_LAYOUTS = {
  'full-width': { label: 'Full width', description: 'Sections span the whole viewport.', maxWidth: 'none' },
  boxed: { label: 'Boxed', description: 'The whole page sits in a centered box.', maxWidth: 'var(--te-container-boxed)' },
  narrow: { label: 'Narrow', description: 'Reading-width column for articles.', maxWidth: 'var(--te-container-narrow)' },
};

/** Style object for the page wrapper. */
export function pageLayoutStyle(settings = {}) {
  const layout = PAGE_LAYOUTS[settings.layout] || PAGE_LAYOUTS['full-width'];
  const maxWidth = settings.maxWidth || layout.maxWidth;
  return maxWidth && maxWidth !== 'none' ? { maxWidth, marginInline: 'auto' } : {};
}

const col = (basis, extra = {}) => ({
  type: 'container',
  content: { layout: 'flex', direction: 'column', contentWidth: 'full', ...extra.content },
  styles: { gap: '16px', ...extra.styles },
  advanced: { width: basis, ...extra.advanced },
});

const row = (children, content = {}, styles = {}) => ({
  type: 'container',
  content: { layout: 'flex', direction: { desktop: 'row', mobile: 'column' }, contentWidth: 'boxed', htmlTag: 'section', ...content },
  styles: { gap: '24px', padding: '48px 24px 48px 24px', ...styles },
  children,
});

const split = (a, b) => row([col({ desktop: `calc(${a}% - 12px)`, mobile: '100%' }), col({ desktop: `calc(${b}% - 12px)`, mobile: '100%' })]);
const columns = (n) =>
  row(
    Array.from({ length: n }, () => col({ desktop: `calc(${100 / n}% - ${(24 * (n - 1)) / n}px)`, tablet: n > 2 ? 'calc(50% - 12px)' : undefined, mobile: '100%' })),
    { wrap: 'wrap' },
  );

export const LAYOUT_STRUCTURES = [
  { id: '1-col', label: '1 column', ratios: [100], build: () => columns(1) },
  { id: '2-col', label: '2 columns', ratios: [50, 50], build: () => columns(2) },
  { id: '3-col', label: '3 columns', ratios: [33, 33, 33], build: () => columns(3) },
  { id: '4-col', label: '4 columns', ratios: [25, 25, 25, 25], build: () => columns(4) },
  { id: '30-70', label: '30 / 70', ratios: [30, 70], build: () => split(30, 70) },
  { id: '50-50', label: '50 / 50', ratios: [50, 50], build: () => split(50, 50) },
  { id: '70-30', label: '70 / 30', ratios: [70, 30], build: () => split(70, 30) },
  {
    id: 'grid-2x2',
    label: 'Grid 2×2',
    ratios: [50, 50, 50, 50],
    build: () => ({
      type: 'container',
      content: { layout: 'grid', columns: { desktop: 2, mobile: 1 }, contentWidth: 'boxed', htmlTag: 'section' },
      styles: { gap: '24px', padding: '48px 24px 48px 24px' },
      children: [col('auto'), col('auto'), col('auto'), col('auto')],
    }),
  },
  {
    id: 'sidebar',
    label: 'Sidebar + content',
    ratios: [25, 75],
    build: () =>
      row(
        [
          col({ desktop: '260px', mobile: '100%' }, { content: { htmlTag: 'aside' }, advanced: { flexGrow: 0 } }),
          col({ desktop: 'auto', mobile: '100%' }, { content: { htmlTag: 'main' }, advanced: { flexGrow: 1 } }),
        ],
        { contentWidth: 'full' },
        { padding: '0 0 0 0', gap: '0' },
      ),
  },
  {
    id: 'split-screen',
    label: 'Split screen',
    ratios: [50, 50],
    build: () =>
      row([col({ desktop: '50%', mobile: '100%' }, { styles: { padding: '64px 48px 64px 48px' } }), col({ desktop: '50%', mobile: '100%' }, { styles: { padding: '64px 48px 64px 48px' } })], { contentWidth: 'full' }, {
        padding: '0 0 0 0',
        gap: '0',
        minHeight: '80vh',
      }),
  },
  {
    id: 'dashboard',
    label: 'Dashboard',
    ratios: [20, 80],
    build: () =>
      row(
        [
          col({ desktop: '240px', mobile: '100%' }, { content: { htmlTag: 'aside' }, styles: { padding: '24px 16px 24px 16px' } }),
          {
            type: 'container',
            content: { layout: 'grid', columns: { desktop: 3, tablet: 2, mobile: 1 }, contentWidth: 'full', htmlTag: 'main' },
            styles: { gap: '20px', padding: '24px 24px 24px 24px' },
            advanced: { flexGrow: 1 },
            children: [col('auto'), col('auto'), col('auto')],
          },
        ],
        { contentWidth: 'full' },
        { padding: '0 0 0 0', gap: '0' },
      ),
  },
];

export function getStructure(id) {
  return LAYOUT_STRUCTURES.find((s) => s.id === id);
}

/**
 * Adds (or replaces) an insertable layout structure shown in the builder.
 * `build()` returns a loose node spec: `{ type, content, styles, advanced, children }`.
 * `ratios` drive the little preview in the Elements panel.
 */
export function registerStructure({ id, label, ratios = [100], build }) {
  if (!id || typeof build !== 'function') throw new Error('registerStructure needs an id and a build() function');
  const entry = { id, label: label || id, ratios, build };
  const index = LAYOUT_STRUCTURES.findIndex((s) => s.id === id);
  if (index >= 0) LAYOUT_STRUCTURES[index] = entry;
  else LAYOUT_STRUCTURES.push(entry);
  return entry;
}

export const LayoutEngine = { PAGE_LAYOUTS, LAYOUT_STRUCTURES, getStructure, registerStructure, pageLayoutStyle };
