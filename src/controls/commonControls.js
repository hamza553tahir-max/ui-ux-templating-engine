/**
 * Style controls shared by every widget (Elementor-style "Style" and "Advanced" tabs).
 * They use the same control format as widget controls, so the StyleEngine and the
 * properties panel handle them exactly like widget-specific controls.
 *
 * `css.selector` uses `&` for the element wrapper; omitted means the wrapper itself.
 */
const px = (v) => (typeof v === 'number' ? `${v}px` : v);

export const FONT_FAMILIES = [
  { label: 'Theme body', value: 'var(--te-font-body)' },
  { label: 'Theme heading', value: 'var(--te-font-heading)' },
  { label: 'System sans', value: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif' },
  { label: 'Inter / Helvetica', value: 'Inter, "Helvetica Neue", Arial, sans-serif' },
  { label: 'Georgia serif', value: 'Georgia, "Times New Roman", serif' },
  { label: 'Playfair-style serif', value: '"Playfair Display", "Didot", Georgia, serif' },
  { label: 'Monospace', value: 'ui-monospace, SFMono-Regular, Menlo, monospace' },
];

const SHADOWS = [
  { label: 'None', value: 'none' },
  { label: 'Small', value: 'var(--te-shadow-sm)' },
  { label: 'Medium', value: 'var(--te-shadow-md)' },
  { label: 'Large', value: 'var(--te-shadow-lg)' },
  { label: 'Extra large', value: 'var(--te-shadow-xl)' },
];

export const COMMON_GROUPS = {
  typography: {
    label: 'Typography',
    tab: 'style',
    controls: {
      color: { type: 'color', label: 'Text color', css: { property: 'color' } },
      fontFamily: { type: 'font', label: 'Font family', options: FONT_FAMILIES, css: { property: 'font-family' } },
      fontSize: { type: 'dimension', label: 'Font size', responsive: true, units: ['px', 'rem', 'em', 'vw'], css: { property: 'font-size', format: px } },
      fontWeight: {
        type: 'select',
        label: 'Weight',
        options: ['', '300', '400', '500', '600', '700', '800', '900'],
        css: { property: 'font-weight' },
      },
      lineHeight: { type: 'number', label: 'Line height', step: 0.05, responsive: true, css: { property: 'line-height' } },
      letterSpacing: { type: 'dimension', label: 'Letter spacing', units: ['px', 'em'], css: { property: 'letter-spacing', format: px } },
      textAlign: { type: 'select', label: 'Alignment', responsive: true, options: ['', 'left', 'center', 'right', 'justify'], css: { property: 'text-align' } },
      textTransform: { type: 'select', label: 'Transform', options: ['', 'none', 'uppercase', 'lowercase', 'capitalize'], css: { property: 'text-transform' } },
      textDecoration: { type: 'select', label: 'Decoration', options: ['', 'none', 'underline', 'line-through'], css: { property: 'text-decoration' } },
    },
  },
  background: {
    label: 'Background',
    tab: 'style',
    controls: {
      bgType: { type: 'select', label: 'Type', options: ['', 'color', 'gradient', 'image'] },
      bgColor: { type: 'color', label: 'Color', showIf: { bgType: 'color' }, css: { property: 'background-color' } },
      gradientFrom: { type: 'color', label: 'Gradient start', showIf: { bgType: 'gradient' } },
      gradientTo: { type: 'color', label: 'Gradient end', showIf: { bgType: 'gradient' } },
      gradientAngle: {
        type: 'slider',
        label: 'Angle',
        min: 0,
        max: 360,
        showIf: { bgType: 'gradient' },
        css: {
          property: 'background-image',
          format: (angle, v) => `linear-gradient(${angle ?? 135}deg, ${v.gradientFrom || 'var(--te-color-primary)'}, ${v.gradientTo || 'var(--te-color-accent)'})`,
          when: (v) => v.bgType === 'gradient',
          always: true,
        },
      },
      bgImage: {
        type: 'media',
        label: 'Image',
        showIf: { bgType: 'image' },
        css: {
          property: 'background-image',
          format: (img, v) => {
            const url = typeof img === 'string' ? img : img?.url;
            if (!url) return undefined;
            const overlay = v.bgOverlay ? `linear-gradient(${v.bgOverlay}, ${v.bgOverlay}), ` : '';
            return `${overlay}url("${url}")`;
          },
          when: (v) => v.bgType === 'image',
        },
      },
      bgOverlay: { type: 'color', label: 'Overlay', showIf: { bgType: 'image' } },
      bgPosition: {
        type: 'select',
        label: 'Position',
        responsive: true,
        showIf: { bgType: 'image' },
        options: ['', 'center center', 'top center', 'bottom center', 'center left', 'center right'],
        css: { property: 'background-position' },
      },
      bgSize: { type: 'select', label: 'Size', responsive: true, showIf: { bgType: 'image' }, options: ['', 'cover', 'contain', 'auto'], css: { property: 'background-size' } },
      bgRepeat: { type: 'select', label: 'Repeat', showIf: { bgType: 'image' }, options: ['', 'no-repeat', 'repeat', 'repeat-x', 'repeat-y'], css: { property: 'background-repeat' } },
    },
  },
  border: {
    label: 'Border',
    tab: 'style',
    controls: {
      borderStyle: { type: 'select', label: 'Style', options: ['', 'none', 'solid', 'dashed', 'dotted', 'double'], css: { property: 'border-style' } },
      borderWidth: { type: 'box', label: 'Width', css: { property: 'border-width' } },
      borderColor: { type: 'color', label: 'Color', css: { property: 'border-color' } },
      borderRadius: { type: 'box', label: 'Radius', responsive: true, css: { property: 'border-radius' } },
    },
  },
  effects: {
    label: 'Effects',
    tab: 'style',
    controls: {
      boxShadow: { type: 'shadow', label: 'Box shadow', options: SHADOWS, css: { property: 'box-shadow' } },
      opacity: { type: 'slider', label: 'Opacity', min: 0, max: 1, step: 0.05, css: { property: 'opacity' } },
      rotate: { type: 'slider', label: 'Rotate (deg)', min: -180, max: 180, css: { property: 'rotate', format: (v) => `${v}deg` } },
      scale: { type: 'slider', label: 'Scale', min: 0.5, max: 2, step: 0.05, css: { property: 'scale' } },
      transitionDuration: { type: 'slider', label: 'Transition (ms)', min: 0, max: 2000, step: 50, css: { property: 'transition', format: (v) => `all ${v}ms ease` } },
      hoverColor: { type: 'color', label: 'Hover text color', css: { property: 'color', state: 'hover' } },
      hoverBg: { type: 'color', label: 'Hover background', css: { property: 'background-color', state: 'hover' } },
      hoverScale: { type: 'slider', label: 'Hover scale', min: 0.8, max: 1.3, step: 0.01, css: { property: 'scale', state: 'hover' } },
      hoverShadow: { type: 'shadow', label: 'Hover shadow', options: SHADOWS, css: { property: 'box-shadow', state: 'hover' } },
      animation: {
        type: 'select',
        label: 'Entrance animation',
        options: ['', 'fade-in', 'slide-up', 'slide-left', 'zoom-in'],
        css: { property: 'animation', format: (v, all) => `te-${v} ${all.animationDuration || 600}ms ease both` },
      },
      animationDuration: { type: 'number', label: 'Animation (ms)', min: 100, step: 50 },
    },
  },
  dimensions: {
    label: 'Size and spacing',
    tab: 'advanced',
    controls: {
      margin: { type: 'box', label: 'Margin', responsive: true, allowAuto: true, css: { property: 'margin' } },
      padding: { type: 'box', label: 'Padding', responsive: true, css: { property: 'padding' } },
      width: { type: 'dimension', label: 'Width', responsive: true, units: ['%', 'px', 'vw', 'auto'], css: { property: 'width', format: px } },
      maxWidth: { type: 'dimension', label: 'Max width', responsive: true, units: ['px', '%', 'vw'], css: { property: 'max-width', format: px } },
      minWidth: { type: 'dimension', label: 'Min width', responsive: true, units: ['px', '%'], css: { property: 'min-width', format: px } },
      height: { type: 'dimension', label: 'Height', responsive: true, units: ['px', 'vh', '%', 'auto'], css: { property: 'height', format: px } },
      minHeight: { type: 'dimension', label: 'Min height', responsive: true, units: ['px', 'vh'], css: { property: 'min-height', format: px } },
      maxHeight: { type: 'dimension', label: 'Max height', responsive: true, units: ['px', 'vh'], css: { property: 'max-height', format: px } },
      gridColumn: { type: 'select', label: 'Grid column span', responsive: true, options: ['', 1, 2, 3, 4, 'full'], css: { property: 'grid-column', format: (v) => (v === 'full' ? '1 / -1' : `span ${v}`) } },
      alignSelf: { type: 'select', label: 'Align self', responsive: true, options: ['', 'auto', 'flex-start', 'center', 'flex-end', 'stretch'], css: { property: 'align-self' } },
      flexGrow: { type: 'number', label: 'Flex grow', responsive: true, min: 0, css: { property: 'flex-grow' } },
      order: { type: 'number', label: 'Order', responsive: true, css: { property: 'order' } },
    },
  },
  position: {
    label: 'Position',
    tab: 'advanced',
    controls: {
      position: { type: 'select', label: 'Position', responsive: true, options: ['', 'static', 'relative', 'absolute', 'sticky', 'fixed'], css: { property: 'position' } },
      top: { type: 'dimension', label: 'Top', responsive: true, units: ['px', '%'], css: { property: 'top', format: px } },
      right: { type: 'dimension', label: 'Right', responsive: true, units: ['px', '%'], css: { property: 'right', format: px } },
      bottom: { type: 'dimension', label: 'Bottom', responsive: true, units: ['px', '%'], css: { property: 'bottom', format: px } },
      left: { type: 'dimension', label: 'Left', responsive: true, units: ['px', '%'], css: { property: 'left', format: px } },
      zIndex: { type: 'number', label: 'Z-index', css: { property: 'z-index' } },
    },
  },
  attributes: {
    label: 'Attributes',
    tab: 'advanced',
    controls: {
      cssId: { type: 'text', label: 'CSS ID', help: 'Used for anchor links (#id)' },
      cssClass: { type: 'text', label: 'CSS classes' },
      ariaLabel: { type: 'text', label: 'ARIA label' },
      condition: { type: 'text', label: 'Show when (condition)', help: "e.g. data.showPricing or data.plan == 'pro'" },
      tokenOverrides: { type: 'code', label: 'Design token overrides (JSON)', help: 'Scoped to this element, e.g. {"colors":{"heading":"#fff"}}' },
      customCss: { type: 'code', label: 'Custom CSS', help: 'Use "selector" to target this element, e.g. selector { outline: 1px solid red }' },
    },
  },
  responsive: {
    label: 'Visibility',
    tab: 'responsive',
    controls: {
      hideOnDesktop: { type: 'toggle', label: 'Hide on desktop' },
      hideOnTablet: { type: 'toggle', label: 'Hide on tablet' },
      hideOnMobile: { type: 'toggle', label: 'Hide on mobile' },
    },
  },
};

export const DEFAULT_COMMON_GROUPS = Object.keys(COMMON_GROUPS);
