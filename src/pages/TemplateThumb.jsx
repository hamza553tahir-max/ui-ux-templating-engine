import { useEffect, useMemo, useRef, useState } from 'react';
import { PageRenderer } from '../engine/TemplateRenderer.jsx';
import { normalizePage } from '../engine/ConfigValidator.js';
import { ComponentRegistry } from '../engine/ComponentRegistry.js';

export function templateToPage(template) {
  return normalizePage(
    {
      id: `thumb-${template.id}`,
      name: template.name,
      theme: template.theme,
      data: template.page.data || template.data,
      settings: { ...template.page.settings, tokens: { ...(template.tokens || {}), ...(template.page.settings?.tokens || {}) } },
      elements: template.page.elements,
    },
    ComponentRegistry,
  );
}

/** Live, scaled-down render of a template or page (lazy: renders once visible). */
export function TemplateThumb({ template, page, library, width = 1280, height = 820 }) {
  const ref = useRef(null);
  const [scale, setScale] = useState(0.25);
  const [visible, setVisible] = useState(false);
  const doc = useMemo(() => page || (template ? templateToPage(template) : null), [page, template]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const update = () => setScale(el.clientWidth / width || 0.25);
    update();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(update) : null;
    ro?.observe(el);
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && setVisible(true), { rootMargin: '200px' })
        : null;
    if (io) io.observe(el);
    else setVisible(true);
    return () => {
      ro?.disconnect();
      io?.disconnect();
    };
  }, [width]);

  return (
    <div ref={ref} className="ed-thumb" style={{ aspectRatio: `${width} / ${height}` }} aria-hidden="true" inert>
      {visible && doc && (
        <div className="ed-thumb__inner" style={{ width, transform: `scale(${scale})` }}>
          <PageRenderer page={doc} library={library} cssMode="container" />
        </div>
      )}
    </div>
  );
}
