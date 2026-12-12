import { useEffect, useMemo, useRef, useState } from 'react';
import { LayoutTemplate } from 'lucide-react';
import { PageRenderer } from '../../engine/TemplateRenderer.jsx';
import { useRenderContext } from '../../engine/RenderContext.js';
import { DEVICE_WIDTHS } from '../../engine/ResponsiveEngine.js';
import { LAYOUT_STRUCTURES } from '../../engine/LayoutEngine.js';
import { deepMerge } from '../../engine/utils.js';
import * as tree from '../../engine/tree.js';
import { useEditorStore } from '../store/editorStore.js';
import { computeRootTarget, performDrop } from '../dnd.js';
import { EditorNode } from './EditorNode.jsx';
import { StructurePreview } from './ElementsPanel.jsx';

const MIN_DESKTOP = 1200;

function BridgedNode(props) {
  const { editor } = useRenderContext();
  return <EditorNode {...props} bridge={editor} />;
}

function EmptyState() {
  const { editor } = useRenderContext();
  const dropActive = useEditorStore((s) => Boolean(s.dragging) && s.dropTarget?.parentId === null);
  return (
    <div className={`ed-empty ${dropActive ? 'is-active' : ''}`}>
      <p className="ed-empty__title">Drag an element here, or choose a structure</p>
      <div className="ed-empty__structures">
        {LAYOUT_STRUCTURES.slice(0, 7).map((s) => (
          <button key={s.id} type="button" className="ed-structure-btn" title={s.label} onClick={() => useEditorStore.getState().addStructure(s.id)}>
            <StructurePreview ratios={s.ratios} />
            <span>{s.label}</span>
          </button>
        ))}
      </div>
      {editor.onOpenTemplates && (
        <button type="button" className="ed-btn ed-btn--ghost" onClick={editor.onOpenTemplates}>
          <LayoutTemplate size={16} /> Start from a template
        </button>
      )}
    </div>
  );
}

export function Canvas({ library, header, footer, siteTokens, onSaveReusable, onEditGlobal, onOpenTemplates }) {
  const page = useEditorStore((s) => s.history.present);
  const device = useEditorStore((s) => s.device);
  const preview = useEditorStore((s) => s.preview);
  const frameRef = useRef(null);
  const canvasRef = useRef(null);
  const [available, setAvailable] = useState(1200);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver(() => setAvailable(el.clientWidth - 56));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Each device renders at its real width; when the canvas is narrower, the frame is
  // zoomed out so the layout for that device (not a smaller one) is what you see.
  const logical = device === 'desktop' ? Math.max(available, MIN_DESKTOP) : parseInt(DEVICE_WIDTHS[device], 10);
  const zoom = available > 0 && logical > available ? Math.max(0.4, available / logical) : 1;

  const displayPage = useMemo(
    () => ({ ...page, settings: { ...page.settings, tokens: deepMerge(siteTokens || {}, page.settings?.tokens || {}) } }),
    [page, siteTokens],
  );

  const bridge = useMemo(
    () => ({
      NodeWrapper: BridgedNode,
      EmptyState,
      subscribe: useEditorStore.subscribe,
      canInlineEdit: (id) => {
        const s = useEditorStore.getState();
        return s.selectedId === id && !s.preview && !tree.findNode(s.history.present.elements, id)?.locked;
      },
      updateContent: (id, path, value) => useEditorStore.getState().updateContent(id, path, value),
      library,
      onSaveReusable,
      onEditGlobal,
      onOpenTemplates,
    }),
    [library, onSaveReusable, onEditGlobal, onOpenTemplates],
  );

  const state = useEditorStore.getState;
  const onDragOver = (e) => {
    const { dragging, history } = state();
    if (!dragging) return;
    e.preventDefault();
    const root = frameRef.current?.querySelector('.te-page');
    if (!root) return;
    const target = computeRootTarget(e, root, history.present.elements, dragging);
    state().setDropTarget(target);
    e.dataTransfer.dropEffect = target.valid ? 'copy' : 'none';
  };
  const onDrop = (e) => {
    e.preventDefault();
    performDrop(state().dragging, state().dropTarget);
  };

  return (
    <div
      ref={canvasRef}
      className={`ed-canvas ${preview ? 'is-preview' : ''}`}
      onClick={() => state().select(null)}
      onMouseLeave={() => state().hover(null)}
      onClickCapture={(e) => {
        // never navigate away or submit from inside the canvas
        const link = e.target.closest?.('a[href]');
        if (link) e.preventDefault();
      }}
    >
      <div
        ref={frameRef}
        className={`ed-frame ed-frame--${device}`}
        style={{ width: `${logical}px`, zoom: zoom === 1 ? undefined : zoom }}
        data-zoom={zoom.toFixed(2)}
        onDragOver={preview ? undefined : onDragOver}
        onDrop={preview ? undefined : onDrop}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) state().setDropTarget(null);
        }}
        data-device={device}
      >
        <PageRenderer page={displayPage} library={library} header={header} footer={footer} editor={preview ? null : bridge} cssMode="container" />
      </div>
    </div>
  );
}
