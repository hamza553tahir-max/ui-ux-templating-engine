import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Copy, Image as ImageIcon, Link as LinkIcon, Link2, Plus, Trash2, Unlink, X } from 'lucide-react';
import { ControlRegistry } from '../../../engine/ControlRegistry.js';
import { Icon, ICON_NAMES } from '../../../widgets/Icon.jsx';
import { isPlainObject } from '../../../engine/utils.js';

/**
 * Built-in property controls. Every control receives:
 *   { value, onChange(next), control, id, disabled, context }
 * `onChange(undefined)` clears the value (falls back to the default / inherited value).
 */

const empty = (v) => v === undefined || v === null || v === '';

function TextControl({ value, onChange, control, id, disabled }) {
  return <input id={id} className="ed-input" type="text" value={value ?? ''} placeholder={control.placeholder} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)} />;
}

function TextareaControl({ value, onChange, control, id, disabled }) {
  return <textarea id={id} className="ed-input" rows={control.rows || 3} value={value ?? ''} disabled={disabled} onChange={(e) => onChange(e.target.value)} />;
}

function NumberControl({ value, onChange, control, id, disabled }) {
  return (
    <input
      id={id}
      className="ed-input"
      type="number"
      value={value ?? ''}
      min={control.min}
      max={control.max}
      step={control.step || 1}
      disabled={disabled}
      onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
    />
  );
}

function SliderControl({ value, onChange, control, id, disabled }) {
  const v = value ?? control.defaultValue ?? control.min ?? 0;
  return (
    <div className="ed-slider">
      <input type="range" aria-label={control.label} min={control.min ?? 0} max={control.max ?? 100} step={control.step || 1} value={v} disabled={disabled} onChange={(e) => onChange(Number(e.target.value))} />
      <input id={id} className="ed-input ed-input--sm" type="number" min={control.min} max={control.max} step={control.step || 1} value={value ?? ''} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />
    </div>
  );
}

function SelectControl({ value, onChange, control, id, disabled }) {
  const options = control.options || [];
  return (
    <select
      id={id}
      className="ed-input"
      value={value === undefined || value === null ? '' : String(value)}
      disabled={disabled}
      onChange={(e) => {
        const opt = options.find((o) => String(o.value) === e.target.value);
        onChange(opt ? (opt.value === '' ? undefined : opt.value) : e.target.value);
      }}
    >
      {!options.some((o) => o.value === '') && <option value="">Default</option>}
      {options.map((o) => (
        <option key={String(o.value)} value={String(o.value)}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

function ToggleControl({ value, onChange, id, disabled, control }) {
  const on = Boolean(value);
  return (
    <button id={id} type="button" role="switch" aria-checked={on} aria-label={control.label} className={`ed-switch ${on ? 'is-on' : ''}`} disabled={disabled} onClick={() => onChange(!on)}>
      <span />
    </button>
  );
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;
function ColorControl({ value, onChange, id, disabled, context }) {
  const palette = context?.palette || [];
  return (
    <div className="ed-color">
      <div className="ed-color__row">
        <label className="ed-color__swatch" style={{ background: value || 'transparent' }} title="Pick a color">
          <input type="color" value={HEX.test(value || '') ? value : '#000000'} disabled={disabled} onChange={(e) => onChange(e.target.value)} aria-label="Color picker" />
        </label>
        <input id={id} className="ed-input" type="text" value={value ?? ''} placeholder="#hex, rgba() or var()" disabled={disabled} onChange={(e) => onChange(e.target.value || undefined)} />
      </div>
      {palette.length > 0 && (
        <div className="ed-palette" aria-label="Theme colors">
          {palette.map((c) => (
            <button key={c.name} type="button" title={`Theme: ${c.name}`} aria-label={`Theme color ${c.name}`} className={`ed-palette__dot ${value === c.value ? 'is-active' : ''}`} style={{ background: c.hex }} disabled={disabled} onClick={() => onChange(c.value)} />
          ))}
        </div>
      )}
    </div>
  );
}

const NUM = /^(-?\d*\.?\d+)([a-z%]*)$/i;
function DimensionControl({ value, onChange, control, id, disabled }) {
  const units = control.units || ['px', '%', 'rem'];
  const raw = value == null ? '' : String(value);
  const m = raw.match(NUM);
  const [unit, setUnit] = useState((m && m[2]) || units[0]);
  const shownUnit = (m && m[2]) || (raw === 'auto' ? 'auto' : unit);
  const apply = (text, u = shownUnit) => {
    if (text === '') return onChange(undefined);
    if (u === 'auto') return onChange('auto');
    const n = text.match(/^-?\d*\.?\d+$/);
    onChange(n ? `${text}${u}` : text);
  };
  return (
    <div className="ed-dimension">
      <input id={id} className="ed-input" type="text" inputMode="decimal" value={m ? m[1] : raw} placeholder={control.placeholder || '—'} disabled={disabled || shownUnit === 'auto'} onChange={(e) => apply(e.target.value)} />
      <select
        className="ed-input ed-input--unit"
        aria-label="Unit"
        value={units.includes(shownUnit) ? shownUnit : ''}
        disabled={disabled}
        onChange={(e) => {
          setUnit(e.target.value);
          if (e.target.value === 'auto') onChange('auto');
          else if (m) onChange(`${m[1]}${e.target.value}`);
          else if (raw === 'auto') onChange(undefined);
        }}
      >
        {!units.includes(shownUnit) && <option value="">{raw ? 'css' : units[0]}</option>}
        {units.map((u) => (
          <option key={u} value={u}>
            {u}
          </option>
        ))}
      </select>
    </div>
  );
}

function expandBox(value) {
  const parts = String(value ?? '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return ['', '', '', ''];
  const [t, r = t, b = t, l = r] = parts;
  return [t, r, b, l];
}
function BoxControl({ value, onChange, control, id, disabled }) {
  const sides = expandBox(value);
  const [linked, setLinked] = useState(sides.every((s) => s === sides[0]));
  const unitOf = (s) => (s.match(NUM)?.[2] || '');
  const [unit, setUnit] = useState(unitOf(sides.find(Boolean) || '') || 'px');
  const normalize = (s) => (/^-?\d*\.?\d+$/.test(s) ? `${s}${unit}` : s);
  const update = (index, text) => {
    const next = linked ? [text, text, text, text] : sides.map((s, i) => (i === index ? text : s));
    if (next.every((s) => s === '')) return onChange(undefined);
    onChange(next.map((s) => (s === '' ? '0' : normalize(s))).join(' '));
  };
  const labels = ['Top', 'Right', 'Bottom', 'Left'];
  return (
    <div className="ed-box">
      {sides.map((s, i) => (
        <label key={i} className="ed-box__side">
          <input id={i === 0 ? id : undefined} className="ed-input ed-input--sm" type="text" value={s.match(NUM) && unitOf(s) === unit ? s.match(NUM)[1] : s} disabled={disabled} aria-label={`${control.label} ${labels[i]}`} onChange={(e) => update(i, e.target.value)} />
          <span>{labels[i][0]}</span>
        </label>
      ))}
      <button type="button" className={`ed-icon-btn ${linked ? 'is-active' : ''}`} title={linked ? 'Unlink sides' : 'Link sides'} aria-pressed={linked} onClick={() => setLinked(!linked)} disabled={disabled}>
        {linked ? <Link2 size={14} /> : <Unlink size={14} />}
      </button>
      <select className="ed-input ed-input--unit" aria-label="Unit" value={unit} disabled={disabled} onChange={(e) => setUnit(e.target.value)}>
        {['px', '%', 'rem', 'em', 'vw', 'vh'].map((u) => (
          <option key={u}>{u}</option>
        ))}
      </select>
    </div>
  );
}

function MediaControl({ value, onChange, id, disabled, context }) {
  const url = typeof value === 'string' ? value : value?.url || '';
  const alt = typeof value === 'object' && value ? value.alt || '' : '';
  return (
    <div className="ed-media-control">
      <button type="button" className="ed-media-control__preview" disabled={disabled} onClick={() => context?.openMedia?.((item) => onChange({ url: item.url, alt: item.alt || '' }))} aria-label="Choose image from media library">
        {url ? <img src={url} alt="" /> : <ImageIcon size={22} />}
        <span>{url ? 'Replace' : 'Choose image'}</span>
      </button>
      <input id={id} className="ed-input" type="text" placeholder="…or paste an image URL" value={url} disabled={disabled} onChange={(e) => onChange(e.target.value ? { url: e.target.value, alt } : undefined)} />
      {url && (
        <div className="ed-row">
          <input className="ed-input" type="text" placeholder="Alt text" aria-label="Alt text" value={alt} disabled={disabled} onChange={(e) => onChange({ url, alt: e.target.value })} />
          <button type="button" className="ed-icon-btn" title="Remove image" aria-label="Remove image" disabled={disabled} onClick={() => onChange(undefined)}>
            <X size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

function UrlControl({ value, onChange, id, disabled }) {
  return (
    <div className="ed-input-icon">
      <LinkIcon size={14} />
      <input id={id} className="ed-input" type="text" placeholder="https://… or #section" value={value ?? ''} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)} />
    </div>
  );
}

function IconControl({ value, onChange, control, id, disabled }) {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState('');
  const names = useMemo(() => {
    const all = control.options?.map((o) => o.value).filter(Boolean) || ICON_NAMES;
    return all.filter((n) => n.toLowerCase().includes(q.toLowerCase()));
  }, [control.options, q]);
  return (
    <div className="ed-iconpick">
      <button id={id} type="button" className="ed-input ed-iconpick__btn" disabled={disabled} onClick={() => setOpen(!open)} aria-expanded={open}>
        {value ? <Icon name={value} size={16} /> : null}
        <span>{value || 'None'}</span>
        <ChevronDown size={14} />
      </button>
      {open && (
        <div className="ed-iconpick__panel">
          <input className="ed-input" placeholder="Search icons" value={q} onChange={(e) => setQ(e.target.value)} autoFocus aria-label="Search icons" />
          <div className="ed-iconpick__grid">
            <button type="button" title="None" className={!value ? 'is-active' : ''} onClick={() => (onChange(undefined), setOpen(false))}>
              <X size={16} />
            </button>
            {names.map((n) => (
              <button key={n} type="button" title={n} aria-label={n} className={value === n ? 'is-active' : ''} onClick={() => (onChange(n), setOpen(false))}>
                <Icon name={n} size={16} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function FontControl({ value, onChange, control, id, disabled }) {
  const options = control.options || [];
  const known = options.some((o) => o.value === value);
  return (
    <div className="ed-stack">
      <select id={id} className="ed-input" value={empty(value) ? '' : known ? value : '__custom'} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value === '__custom' ? value || 'serif' : e.target.value)}>
        <option value="">Default</option>
        {options.map((o) => (
          <option key={o.value} value={o.value} style={{ fontFamily: o.value }}>
            {o.label}
          </option>
        ))}
        <option value="__custom">Custom…</option>
      </select>
      {!empty(value) && !known && <input className="ed-input" type="text" aria-label="Custom font stack" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value || undefined)} />}
    </div>
  );
}

function CodeControl({ value, onChange, control, id, disabled }) {
  const text = isPlainObject(value) || Array.isArray(value) ? JSON.stringify(value, null, 2) : value ?? '';
  return <textarea id={id} className="ed-input ed-input--code" rows={control.rows || 6} spellCheck={false} value={text} disabled={disabled} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value)} />;
}

function ShadowControl(props) {
  const { value, onChange, control, disabled } = props;
  const known = control.options?.some((o) => o.value === value);
  return (
    <div className="ed-stack">
      <SelectControl {...props} value={empty(value) ? '' : known ? value : 'custom'} control={{ ...control, options: [...(control.options || []), { label: 'Custom…', value: 'custom' }] }} onChange={(v) => onChange(v === 'custom' ? '0 10px 30px rgba(0,0,0,0.15)' : v)} />
      {!empty(value) && !known && <input className="ed-input" type="text" aria-label="Custom shadow" value={value} disabled={disabled} onChange={(e) => onChange(e.target.value || undefined)} />}
    </div>
  );
}

function RepeaterControl({ value, onChange, control, disabled, context }) {
  const items = Array.isArray(value) ? value : [];
  const [open, setOpen] = useState(null);
  const fields = Object.entries(control.fields || {});
  const set = (next) => onChange(next);
  const move = (i, d) => {
    const next = [...items];
    const [it] = next.splice(i, 1);
    next.splice(i + d, 0, it);
    set(next);
    setOpen(i + d);
  };
  const blank = () => Object.fromEntries(fields.map(([k, f]) => [k, f.defaultValue ?? (f.type === 'toggle' ? false : '')]));
  return (
    <div className="ed-repeater">
      {items.map((item, i) => (
        <div key={i} className={`ed-repeater__item ${open === i ? 'is-open' : ''}`}>
          <div className="ed-repeater__head">
            <button type="button" className="ed-repeater__label" onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i}>
              <ChevronDown size={14} className={open === i ? '' : 'is-rotated'} />
              <span>{String(item[control.itemLabel] || '') || `Item ${i + 1}`}</span>
            </button>
            <button type="button" className="ed-icon-btn" disabled={disabled || i === 0} title="Move up" aria-label="Move up" onClick={() => move(i, -1)}>
              <ChevronUp size={13} />
            </button>
            <button type="button" className="ed-icon-btn" disabled={disabled || i === items.length - 1} title="Move down" aria-label="Move down" onClick={() => move(i, 1)}>
              <ChevronDown size={13} />
            </button>
            <button type="button" className="ed-icon-btn" disabled={disabled} title="Duplicate" aria-label="Duplicate item" onClick={() => set([...items.slice(0, i + 1), { ...item }, ...items.slice(i + 1)])}>
              <Copy size={13} />
            </button>
            <button type="button" className="ed-icon-btn ed-icon-btn--danger" disabled={disabled} title="Remove" aria-label="Remove item" onClick={() => set(items.filter((_, j) => j !== i))}>
              <Trash2 size={13} />
            </button>
          </div>
          {open === i && (
            <div className="ed-repeater__body">
              {fields.map(([key, field]) => {
                const type = (field.type || 'text').replace('responsive-', '');
                const Cmp = ControlRegistry.get(type)?.component || TextControl;
                const options = field.options?.map((o) => (isPlainObject(o) ? o : { label: o === '' ? 'Default' : String(o), value: o }));
                const fid = `rep-${control.key}-${i}-${key}`;
                return (
                  <div key={key} className={`ed-field ${type === 'toggle' ? 'ed-field--inline' : ''}`}>
                    <label htmlFor={fid} className="ed-field__label">
                      {field.label || key}
                    </label>
                    <Cmp id={fid} value={item[key]} control={{ ...field, key, type, options, label: field.label || key }} disabled={disabled} context={context} onChange={(v) => set(items.map((it, j) => (j === i ? { ...it, [key]: v } : it)))} />
                    {field.help && <small className="ed-field__help">{field.help}</small>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ))}
      <button
        type="button"
        className="ed-btn ed-btn--ghost ed-btn--block"
        disabled={disabled}
        onClick={() => {
          set([...items, blank()]);
          setOpen(items.length);
        }}
      >
        <Plus size={14} /> Add item
      </button>
    </div>
  );
}

const BUILTINS = {
  text: TextControl,
  textarea: TextareaControl,
  number: NumberControl,
  slider: SliderControl,
  select: SelectControl,
  toggle: ToggleControl,
  color: ColorControl,
  dimension: DimensionControl,
  box: BoxControl,
  media: MediaControl,
  url: UrlControl,
  icon: IconControl,
  repeater: RepeaterControl,
  font: FontControl,
  code: CodeControl,
  shadow: ShadowControl,
};

export function registerBuiltInControls() {
  for (const [type, component] of Object.entries(BUILTINS)) if (!ControlRegistry.has(type)) ControlRegistry.register(type, { component });
}

export { TextControl };
