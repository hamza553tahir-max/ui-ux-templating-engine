import { useMemo, useRef, useState } from 'react';
import { Upload, Trash2, Search, Link as LinkIcon, Check, ImagePlus } from 'lucide-react';
import { useSiteStore, BUILTIN_MEDIA } from '../store/siteStore.js';

const MAX_DIMENSION = 1600;

/** Reads a file as a data URL, downscaling large raster images to keep storage small. */
export function readImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}`));
    reader.onload = () => {
      const dataUrl = reader.result;
      if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) return resolve({ url: dataUrl, width: null, height: null });
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, MAX_DIMENSION / Math.max(img.width, img.height));
        if (scale === 1 && file.size < 400_000) return resolve({ url: dataUrl, width: img.width, height: img.height });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve({ url: canvas.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.85), width: canvas.width, height: canvas.height });
      };
      img.onerror = () => resolve({ url: dataUrl });
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

/**
 * Media library: upload, organize by folder, edit alt text, delete, and pick
 * images for widgets and backgrounds.
 */
export function MediaLibrary({ onPick, compact = false }) {
  const userMedia = useSiteStore((s) => s.media);
  const { addMedia, updateMedia, deleteMedia } = useSiteStore.getState();
  const all = useMemo(() => [...userMedia, ...BUILTIN_MEDIA], [userMedia]);
  const [folder, setFolder] = useState('All');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [url, setUrl] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const folders = ['All', ...new Set(all.map((m) => m.folder || 'Uploads'))];
  const items = all.filter((m) => (folder === 'All' || m.folder === folder) && (!query || `${m.name} ${m.alt}`.toLowerCase().includes(query.toLowerCase())));
  const selected = all.find((m) => m.id === selectedId);

  const upload = async (files) => {
    setError(null);
    setBusy(true);
    try {
      for (const file of [...files]) {
        if (!file.type.startsWith('image/')) {
          setError(`${file.name} is not an image.`);
          continue;
        }
        const { url: dataUrl, width, height } = await readImageFile(file);
        const item = addMedia({ name: file.name.replace(/\.[^.]+$/, ''), url: dataUrl, type: file.type, size: file.size, width, height, folder: folder === 'All' ? 'Uploads' : folder });
        setSelectedId(item.id);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={`ed-media ${compact ? 'ed-media--compact' : ''}`}>
      <div className="ed-media__bar">
        <label className="ed-search">
          <Search size={15} />
          <input type="search" placeholder="Search media" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search media" />
        </label>
        <select className="ed-input" value={folder} onChange={(e) => setFolder(e.target.value)} aria-label="Folder">
          {folders.map((f) => (
            <option key={f}>{f}</option>
          ))}
        </select>
        <button type="button" className="ed-btn ed-btn--primary" onClick={() => fileRef.current?.click()} disabled={busy}>
          <Upload size={15} /> {busy ? 'Uploading…' : 'Upload'}
        </button>
        <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => upload(e.target.files)} data-testid="media-upload" />
      </div>
      <div className="ed-media__main">
        <div
          className="ed-media__grid"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) upload(e.dataTransfer.files);
          }}
        >
          {items.map((m) => (
            <button
              key={m.id}
              type="button"
              className={`ed-media__item ${selectedId === m.id ? 'is-selected' : ''}`}
              onClick={() => setSelectedId(m.id)}
              onDoubleClick={() => onPick?.(m)}
              aria-label={m.name}
              aria-pressed={selectedId === m.id}
            >
              <img src={m.url} alt={m.alt || ''} loading="lazy" />
              <span>{m.name}</span>
            </button>
          ))}
          {!items.length && (
            <div className="ed-media__empty">
              <ImagePlus size={28} />
              <p>No images here yet. Upload or drop files.</p>
            </div>
          )}
        </div>
        <aside className="ed-media__details">
          {selected ? (
            <>
              <img src={selected.url} alt={selected.alt || ''} className="ed-media__preview" />
              <label className="ed-field">
                <span className="ed-field__label">Name</span>
                <input className="ed-input" value={selected.name} disabled={selected.builtIn} onChange={(e) => updateMedia(selected.id, { name: e.target.value })} />
              </label>
              <label className="ed-field">
                <span className="ed-field__label">Alt text</span>
                <input className="ed-input" value={selected.alt || ''} disabled={selected.builtIn} placeholder="Describe the image" onChange={(e) => updateMedia(selected.id, { alt: e.target.value })} />
              </label>
              <label className="ed-field">
                <span className="ed-field__label">Folder</span>
                <input className="ed-input" value={selected.folder || ''} disabled={selected.builtIn} onChange={(e) => updateMedia(selected.id, { folder: e.target.value || 'Uploads' })} list="ed-media-folders" />
                <datalist id="ed-media-folders">
                  {folders.slice(1).map((f) => (
                    <option key={f} value={f} />
                  ))}
                </datalist>
              </label>
              <p className="ed-muted ed-small">{selected.url.startsWith('data:') ? `Uploaded image${selected.width ? ` · ${selected.width}×${selected.height}` : ''}` : selected.url}</p>
              <div className="ed-row">
                {onPick && (
                  <button type="button" className="ed-btn ed-btn--primary" onClick={() => onPick(selected)}>
                    <Check size={15} /> Use image
                  </button>
                )}
                {!selected.builtIn && (
                  <button
                    type="button"
                    className="ed-btn ed-btn--danger"
                    onClick={() => {
                      deleteMedia(selected.id);
                      setSelectedId(null);
                    }}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                )}
              </div>
            </>
          ) : (
            <p className="ed-muted">Select an image to see details{onPick ? ', then click “Use image”' : ''}.</p>
          )}
          <form
            className="ed-media__url"
            onSubmit={(e) => {
              e.preventDefault();
              if (!url.trim()) return;
              const item = addMedia({ name: url.split('/').pop() || 'Image', url: url.trim(), folder: 'Links' });
              setSelectedId(item.id);
              setUrl('');
            }}
          >
            <span className="ed-field__label">Add by URL</span>
            <div className="ed-row">
              <input className="ed-input" placeholder="https://…" value={url} onChange={(e) => setUrl(e.target.value)} aria-label="Image URL" />
              <button type="submit" className="ed-btn" aria-label="Add image URL">
                <LinkIcon size={14} />
              </button>
            </div>
          </form>
          {error && <p className="ed-error">{error}</p>}
        </aside>
      </div>
    </div>
  );
}
