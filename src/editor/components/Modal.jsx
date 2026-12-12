import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/** Accessible modal dialog: Escape closes, focus moves inside, backdrop click closes. */
export function Modal({ title, onClose, children, footer, size = 'md', className = '' }) {
  const ref = useRef(null);
  useEffect(() => {
    const prev = document.activeElement;
    const focusable = ref.current?.querySelector('input, select, textarea, button:not(.ed-modal__close)');
    (focusable || ref.current)?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      prev?.focus?.();
    };
  }, [onClose]);
  return (
    <div className="ed-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} className={`ed-modal ed-modal--${size} ${className}`} role="dialog" aria-modal="true" aria-label={title} tabIndex={-1}>
        <header className="ed-modal__head">
          <h2>{title}</h2>
          <button type="button" className="ed-icon-btn ed-modal__close" onClick={onClose} aria-label="Close dialog">
            <X size={16} />
          </button>
        </header>
        <div className="ed-modal__body">{children}</div>
        {footer && <footer className="ed-modal__foot">{footer}</footer>}
      </div>
    </div>
  );
}
