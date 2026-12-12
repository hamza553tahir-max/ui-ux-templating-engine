import { useInsertionEffect } from 'react';
import engineCss from '../styles/engine.css?raw';

/**
 * The widget base stylesheet is authored with `@container te-page` queries. The editor
 * canvas (and template thumbnails) use it as-is so device previews follow the canvas
 * width; production pages convert it to `@media` queries.
 */
export const toMediaQueries = (css) => css.replace(/@container te-page /g, '@media ');

export function getBaseCss(mode = 'media') {
  return mode === 'container' ? engineCss : toMediaQueries(engineCss);
}

export function useBaseStyles(mode = 'media') {
  useInsertionEffect(() => {
    if (typeof document === 'undefined') return;
    const id = `te-base-${mode}`;
    const other = document.getElementById(mode === 'container' ? 'te-base-media' : 'te-base-container');
    if (other) other.remove();
    if (document.getElementById(id)) return;
    const style = document.createElement('style');
    style.id = id;
    style.textContent = getBaseCss(mode);
    document.head.prepend(style);
  }, [mode]);
}
