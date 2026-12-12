import { isPlainObject } from './utils.js';

/**
 * Responsive values are either a scalar (applies everywhere) or an object keyed by device:
 *   { desktop: '48px', tablet: '36px', mobile: '28px' }
 *
 * Editing inherits downwards like Elementor (mobile falls back to tablet, then desktop),
 * while the generated CSS is mobile-first (base rule = mobile, min-width layers above it).
 */
export const DEVICES = ['desktop', 'tablet', 'mobile'];
export const ALL_DEVICES = ['large', 'desktop', 'tablet', 'mobile'];

export const BREAKPOINTS = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
  large: 1440,
};

/** Canvas widths used by the editor's device switcher. */
export const DEVICE_WIDTHS = {
  desktop: '100%',
  tablet: '820px',
  mobile: '390px',
};

const DEVICE_KEYS = new Set(ALL_DEVICES);

export function isResponsiveValue(value) {
  if (!isPlainObject(value)) return false;
  const keys = Object.keys(value);
  return keys.length > 0 && keys.every((k) => DEVICE_KEYS.has(k));
}

const FALLBACK = {
  large: ['large', 'desktop'],
  desktop: ['desktop'],
  tablet: ['tablet', 'desktop'],
  mobile: ['mobile', 'tablet', 'desktop'],
};

const isSet = (v) => v !== undefined && v !== null && v !== '';

/** Resolves the effective value for a device. */
export function resolveValue(value, device = 'desktop') {
  if (!isResponsiveValue(value)) return value;
  for (const key of FALLBACK[device] || FALLBACK.desktop) {
    if (isSet(value[key])) return value[key];
  }
  return undefined;
}

/** True when the device has its own value rather than an inherited one. */
export function hasOwnValue(value, device) {
  if (!isResponsiveValue(value)) return device === 'desktop' && isSet(value);
  return isSet(value[device]);
}

/**
 * Sets the value for one device. Passing `undefined`/'' removes the override so the
 * device inherits again. Collapses back to a scalar when only desktop remains.
 */
export function setDeviceValue(current, device, next) {
  const base = isResponsiveValue(current) ? { ...current } : isSet(current) ? { desktop: current } : {};
  if (isSet(next)) base[device] = next;
  else delete base[device];
  const keys = Object.keys(base);
  if (keys.length === 0) return undefined;
  if (keys.length === 1 && keys[0] === 'desktop') return base.desktop;
  return base;
}

/** Overrides set for devices other than desktop. */
export function listOverrides(value) {
  if (!isResponsiveValue(value)) return [];
  return ALL_DEVICES.filter((d) => d !== 'desktop' && isSet(value[d]));
}

/** Layers in mobile-first order with their min-width. */
export const CSS_LAYERS = [
  { device: 'mobile', min: 0 },
  { device: 'tablet', min: BREAKPOINTS.tablet },
  { device: 'desktop', min: BREAKPOINTS.desktop },
  { device: 'large', min: BREAKPOINTS.large },
];

/** Exclusive ranges, used for "hide on device" rules. */
export const DEVICE_RANGES = {
  mobile: { max: BREAKPOINTS.tablet - 1 },
  tablet: { min: BREAKPOINTS.tablet, max: BREAKPOINTS.desktop - 1 },
  desktop: { min: BREAKPOINTS.desktop },
};

/**
 * Builds the at-rule prelude. `container` mode is used inside the editor canvas so
 * device previews react to the canvas width; `media` mode is used for production.
 */
export function queryPrelude({ min, max }, mode = 'media') {
  const parts = [];
  if (min) parts.push(`(min-width: ${min}px)`);
  if (max) parts.push(`(max-width: ${max}px)`);
  if (!parts.length) return null;
  return mode === 'container' ? `@container te-page ${parts.join(' and ')}` : `@media ${parts.join(' and ')}`;
}

/** Picks the device for a given viewport width. */
export function deviceForWidth(width) {
  if (width >= BREAKPOINTS.desktop) return 'desktop';
  if (width >= BREAKPOINTS.tablet) return 'tablet';
  return 'mobile';
}
