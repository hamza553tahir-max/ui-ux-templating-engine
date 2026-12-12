import { useMemo, useState } from 'react';
import { CardButton } from './CardButton.jsx';
import { History, RotateCcw, FileUp } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { TemplateThumb } from '../../pages/TemplateThumb.jsx';
import { listAllTemplates, useSiteStore } from '../store/siteStore.js';
import { SHORTCUTS } from '../hooks/useShortcuts.js';

export function TemplatesModal({ onApply, onClose }) {
  const userTemplates = useSiteStore((s) => s.templates);
  const templates = useMemo(() => listAllTemplates(userTemplates), [userTemplates]);
  const [selected, setSelected] = useState(null);
  return (
    <Modal
      title="Apply a template"
      size="lg"
      onClose={onClose}
      footer={
        <>
          <span className="ed-muted ed-small">Applying replaces the page content. You can undo it.</span>
          <button type="button" className="ed-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-btn ed-btn--primary" disabled={!selected} onClick={() => onApply(templates.find((t) => t.id === selected))}>
            Apply template
          </button>
        </>
      }
    >
      <div className="ed-template-grid">
        {templates.map((t) => (
          <CardButton key={t.id}  className={`ed-template-card ${selected === t.id ? 'is-selected' : ''}`} onClick={() => setSelected(t.id)} onDoubleClick={() => onApply(t)} aria-pressed={selected === t.id}>
            <TemplateThumb template={t} />
            <strong>{t.name}</strong>
            <span className="ed-muted ed-small">{t.category}</span>
          </CardButton>
        ))}
      </div>
    </Modal>
  );
}

export function SaveTemplateModal({ defaultName, onSave, onClose }) {
  const [name, setName] = useState(defaultName);
  const [category, setCategory] = useState('custom');
  const [description, setDescription] = useState('');
  return (
    <Modal
      title="Save page as template"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ed-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-btn ed-btn--primary" disabled={!name.trim()} onClick={() => onSave({ name: name.trim(), category, description })}>
            Save template
          </button>
        </>
      }
    >
      <label className="ed-field">
        <span className="ed-field__label">Template name</span>
        <input className="ed-input" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Category</span>
        <select className="ed-input" value={category} onChange={(e) => setCategory(e.target.value)}>
          {['custom', 'landing', 'business', 'saas', 'ecommerce', 'portfolio', 'dashboard'].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Description</span>
        <textarea className="ed-input" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} />
      </label>
    </Modal>
  );
}

export function SaveReusableModal({ node, defaultName, onSave, onClose }) {
  const guess = node?.type === 'navbar' ? 'header' : node?.type === 'footer' ? 'footer' : node?.type === 'container' ? 'section' : 'widget';
  const [name, setName] = useState(defaultName);
  const [kind, setKind] = useState(guess);
  const [replace, setReplace] = useState(true);
  return (
    <Modal
      title="Save as reusable element"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ed-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-btn ed-btn--primary" disabled={!name.trim()} onClick={() => onSave({ name: name.trim(), kind, replace })}>
            Save
          </button>
        </>
      }
    >
      <label className="ed-field">
        <span className="ed-field__label">Name</span>
        <input className="ed-input" value={name} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className="ed-field">
        <span className="ed-field__label">Type</span>
        <select className="ed-input" value={kind} onChange={(e) => setKind(e.target.value)}>
          <option value="widget">Widget</option>
          <option value="section">Section</option>
          <option value="header">Global header</option>
          <option value="footer">Global footer</option>
        </select>
      </label>
      <label className="ed-field ed-field--inline">
        <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
        <span>Link this element to the saved version (edit once, update everywhere)</span>
      </label>
    </Modal>
  );
}

export function RevisionsModal({ revisions, onRestore, onClose }) {
  return (
    <Modal title="Revision history" onClose={onClose}>
      {!revisions?.length ? (
        <p className="ed-muted">No revisions yet. Every save creates one (the last 30 are kept).</p>
      ) : (
        <ul className="ed-revisions">
          {revisions.map((r, i) => (
            <li key={r.id}>
              <History size={15} />
              <span>
                <strong>{new Date(r.savedAt).toLocaleString()}</strong>
                <small className="ed-muted">
                  {i === 0 ? 'Latest save · ' : ''}
                  {r.label} · {r.page.elements.length} sections
                </small>
              </span>
              <button type="button" className="ed-btn ed-btn--sm" onClick={() => onRestore(r)}>
                <RotateCcw size={13} /> Restore
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}

export function ShortcutsModal({ onClose }) {
  return (
    <Modal title="Keyboard shortcuts" onClose={onClose}>
      <dl className="ed-shortcuts">
        {SHORTCUTS.map(([k, v]) => (
          <div key={k}>
            <dt>
              <kbd>{k}</kbd>
            </dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>
    </Modal>
  );
}

export function ImportModal({ title = 'Import JSON', onImport, onClose }) {
  const [text, setText] = useState('');
  const [error, setError] = useState(null);
  const run = () => {
    try {
      onImport(text);
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <Modal
      title={title}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="ed-btn" onClick={onClose}>
            Cancel
          </button>
          <button type="button" className="ed-btn ed-btn--primary" disabled={!text.trim()} onClick={run}>
            Import
          </button>
        </>
      }
    >
      <label className="ed-btn ed-btn--ghost ed-btn--block">
        <FileUp size={15} /> Choose a .json file
        <input
          type="file"
          accept="application/json,.json"
          hidden
          onChange={async (e) => {
            const file = e.target.files?.[0];
            if (file) setText(await file.text());
          }}
        />
      </label>
      <textarea className="ed-input ed-input--code" rows={12} placeholder="…or paste exported JSON here" value={text} onChange={(e) => setText(e.target.value)} aria-label="JSON to import" />
      {error && <pre className="ed-error">{error}</pre>}
    </Modal>
  );
}
