import { useEffect } from 'react';
import { useEditorStore } from '../store/editorStore.js';

const isTyping = (el) => el && (el.isContentEditable || /^(input|textarea|select)$/i.test(el.tagName));

/**
 * Editor keyboard shortcuts.
 *   Ctrl/Cmd+Z undo · Ctrl+Shift+Z / Ctrl+Y redo · Ctrl+S save · Ctrl+D duplicate
 *   Ctrl+C / Ctrl+V copy & paste elements · Delete remove · Esc deselect
 *   Alt+↑ / Alt+↓ move element · Ctrl+Shift+P preview
 */
export function useShortcuts({ onSave, onPreview }) {
  useEffect(() => {
    const onKey = (e) => {
      const s = useEditorStore.getState();
      const mod = e.metaKey || e.ctrlKey;
      const key = e.key.toLowerCase();
      if (mod && key === 's') {
        e.preventDefault();
        onSave?.();
        return;
      }
      if (document.querySelector('.ed-modal-backdrop')) return;
      if (isTyping(document.activeElement)) return;
      if (mod && key === 'z' && !e.shiftKey) {
        e.preventDefault();
        s.undo();
      } else if ((mod && key === 'z' && e.shiftKey) || (mod && key === 'y')) {
        e.preventDefault();
        s.redo();
      } else if (mod && e.shiftKey && key === 'p') {
        e.preventDefault();
        onPreview?.();
      } else if (s.preview) {
        if (key === 'escape') s.setPreview(false);
      } else if (mod && key === 'd' && s.selectedId) {
        e.preventDefault();
        s.duplicateNode(s.selectedId);
      } else if (mod && key === 'c' && s.selectedId) {
        if (window.getSelection()?.toString()) return;
        e.preventDefault();
        s.copyNode(s.selectedId);
      } else if (mod && key === 'v' && s.clipboard) {
        e.preventDefault();
        s.pasteNode();
      } else if ((key === 'delete' || key === 'backspace') && s.selectedId) {
        e.preventDefault();
        s.removeNode(s.selectedId);
      } else if (key === 'escape') {
        s.select(null);
      } else if (e.altKey && (key === 'arrowup' || key === 'arrowdown') && s.selectedId) {
        e.preventDefault();
        s.nudge(s.selectedId, key === 'arrowup' ? -1 : 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onSave, onPreview]);
}

export const SHORTCUTS = [
  ['Ctrl / ⌘ + S', 'Save'],
  ['Ctrl / ⌘ + Z', 'Undo'],
  ['Ctrl / ⌘ + Shift + Z', 'Redo (also Ctrl + Y)'],
  ['Ctrl / ⌘ + D', 'Duplicate selected element'],
  ['Ctrl / ⌘ + C / V', 'Copy / paste element'],
  ['Delete', 'Delete selected element'],
  ['Alt + ↑ / ↓', 'Move element up / down'],
  ['Esc', 'Deselect / exit preview'],
  ['Ctrl / ⌘ + Shift + P', 'Toggle preview'],
  ['Double-click text', 'Edit text inline on the canvas'],
];
