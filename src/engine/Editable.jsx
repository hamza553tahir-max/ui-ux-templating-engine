import { createElement, useSyncExternalStore } from 'react';
import { useRenderContext } from './RenderContext.js';
import { getPath } from './utils.js';

const noopSubscribe = () => () => {};

function withBreaks(text) {
  const lines = String(text ?? '').split('\n');
  return lines.flatMap((line, i) => (i ? [createElement('br', { key: i }), line] : [line]));
}

/**
 * Text that can be edited in place on the canvas. In production it renders plain
 * text (newlines become <br>). In the editor it becomes contentEditable once its
 * element is selected; changes commit on blur or Enter.
 *
 *   <Editable node={node} field="title" value={content.title} as="h2" />
 *   <Editable node={node} field="items.0.title" value={item.title} />
 */
export function Editable({ node, field, value, as = 'span', className, multiline = false, ...rest }) {
  const { editor } = useRenderContext();
  const active = useSyncExternalStore(
    editor ? editor.subscribe : noopSubscribe,
    () => Boolean(editor && node && editor.canInlineEdit(node.id)),
    () => false,
  );
  if (!editor || !node || !active) {
    return createElement(as, { className, ...rest }, multiline ? withBreaks(value) : value);
  }
  const raw = getPath(node.content, field);
  const commit = (el) => {
    const text = multiline ? el.innerText.replace(/\n$/, '') : el.textContent;
    if (text !== String(raw ?? '')) editor.updateContent(node.id, field, text);
  };
  return createElement(
    as,
    {
      ...rest,
      key: `${node.id}:${field}:${raw}`,
      className: [className, 'te-editable'].filter(Boolean).join(' '),
      contentEditable: true,
      suppressContentEditableWarning: true,
      spellCheck: true,
      'data-editable-field': field,
      onFocus: (e) => {
        if (raw != null && e.currentTarget.textContent !== String(raw)) e.currentTarget.textContent = String(raw);
      },
      onBlur: (e) => commit(e.currentTarget),
      onKeyDown: (e) => {
        e.stopPropagation();
        if (e.key === 'Enter' && !multiline) {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === 'Escape') e.currentTarget.blur();
      },
      onClick: (e) => {
        if (e.currentTarget.closest('a,button')) e.preventDefault();
      },
    },
    multiline ? String(value ?? '') : value,
  );
}
