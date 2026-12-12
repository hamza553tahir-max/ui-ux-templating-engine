import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, Lock, Monitor, RotateCcw, Smartphone, Tablet, Copy as CopyAll, Info } from 'lucide-react';
import { ComponentRegistry, TABS } from '../../engine/ComponentRegistry.js';
import { ControlRegistry } from '../../engine/ControlRegistry.js';
import { ThemeRegistry } from '../../engine/ThemeEngine.js';
import { PAGE_LAYOUTS } from '../../engine/LayoutEngine.js';
import { resolveValue, hasOwnValue, isResponsiveValue, listOverrides } from '../../engine/ResponsiveEngine.js';
import { validatePage } from '../../engine/ConfigValidator.js';
import { getNodeValues } from '../../engine/StyleEngine.js';
import { Icon } from '../../widgets/Icon.jsx';
import * as tree from '../../engine/tree.js';
import { useEditorStore } from '../store/editorStore.js';
import { TextControl } from './controls/index.jsx';

const DEVICE_ICON = { desktop: Monitor, tablet: Tablet, mobile: Smartphone };
const NEXT_DEVICE = { desktop: 'tablet', tablet: 'mobile', mobile: 'desktop' };
const TAB_LABEL = { content: 'Content', style: 'Style', advanced: 'Advanced', responsive: 'Responsive' };

function matchesShowIf(showIf, values) {
  if (!showIf) return true;
  return Object.entries(showIf).every(([k, expected]) => {
    const v = values[k];
    const resolved = isResponsiveValue(v) ? resolveValue(v, 'desktop') : v;
    return Array.isArray(expected) ? expected.includes(resolved) : resolved === expected;
  });
}

export function ControlInput({ control, value, onChange, disabled, context, id }) {
  const Cmp = ControlRegistry.get(control.type)?.component || TextControl;
  return <Cmp id={id} control={control} value={value} onChange={onChange} disabled={disabled} context={context} />;
}

function ControlField({ node, control, device, disabled, context }) {
  const s = useEditorStore.getState;
  const raw = node[control.bucket]?.[control.key];
  const value = control.responsive ? resolveValue(raw, device) : raw;
  const own = control.responsive ? hasOwnValue(raw, device) : raw !== undefined;
  const inherited = control.responsive && device !== 'desktop' && !own && value !== undefined;
  const display = value === undefined ? (control.responsive ? resolveValue(control.defaultValue, device) : control.defaultValue) : value;
  const id = `ctl-${node.id}-${control.bucket}-${control.key}`;
  const DeviceIcon = DEVICE_ICON[device];
  const onChange = (v) => s().setField(node.id, control.bucket, control.key, v, { device, responsive: control.responsive });
  return (
    <div className={`ed-field ${control.type === 'toggle' ? 'ed-field--inline' : ''} ${inherited ? 'is-inherited' : ''}`} data-control={control.key}>
      <div className="ed-field__head">
        <label htmlFor={id} className="ed-field__label">
          {control.label}
        </label>
        {control.responsive && (
          <button type="button" className="ed-field__device" title={`Editing ${device} value. Click to switch device.`} aria-label={`Editing ${device}; switch device`} onClick={() => s().setDevice(NEXT_DEVICE[device])}>
            <DeviceIcon size={12} />
          </button>
        )}
        <span className="ed-field__spacer" />
        {control.responsive && isResponsiveValue(raw) && (
          <button type="button" className="ed-field__action" title="Use this value on all devices" aria-label="Apply to all devices" onClick={() => s().setField(node.id, control.bucket, control.key, value)} disabled={disabled}>
            <CopyAll size={12} />
          </button>
        )}
        {own && (
          <button type="button" className="ed-field__action" title={control.responsive && device !== 'desktop' ? `Reset ${device} (inherit)` : 'Reset to default'} aria-label="Reset" onClick={() => onChange(undefined)} disabled={disabled}>
            <RotateCcw size={12} />
          </button>
        )}
      </div>
      <ControlInput id={id} control={control} value={display} onChange={onChange} disabled={disabled} context={context} />
      {inherited && <small className="ed-field__help">Inherited from {device === 'mobile' && hasOwnValue(raw, 'tablet') ? 'tablet' : 'desktop'}</small>}
      {control.help && <small className="ed-field__help">{control.help}</small>}
    </div>
  );
}

function Group({ title, children, defaultOpen }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <section className={`ed-section ${open ? 'is-open' : ''}`}>
      <button type="button" className="ed-section__head" aria-expanded={open} onClick={() => setOpen(!open)}>
        {open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
        {title}
      </button>
      {open && <div className="ed-section__body">{children}</div>}
    </section>
  );
}

function ResponsiveOverview({ node, def }) {
  const s = useEditorStore.getState;
  const overrides = def.flatControls.map((c) => ({ c, devices: listOverrides(node[c.bucket]?.[c.key]) })).filter((x) => x.devices.length);
  return (
    <Group title="Per-device overrides" defaultOpen>
      {overrides.length === 0 ? (
        <p className="ed-muted">
          No device-specific values yet. Switch to tablet or mobile in the toolbar, then change any setting with a <Monitor size={11} /> icon. Changes apply only to that device.
        </p>
      ) : (
        <ul className="ed-overrides">
          {overrides.map(({ c, devices }) => (
            <li key={`${c.bucket}.${c.key}`}>
              <span>{c.label}</span>
              <span className="ed-overrides__devices">
                {devices.map((d) => (
                  <span key={d} className="ed-pill">
                    {d}
                  </span>
                ))}
              </span>
              <button type="button" className="ed-field__action" title="Clear device overrides" aria-label={`Clear overrides for ${c.label}`} onClick={() => s().setField(node.id, c.bucket, c.key, resolveValue(node[c.bucket][c.key], 'desktop'))}>
                <RotateCcw size={12} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Group>
  );
}

/** Left panel, mode B: properties generated from the widget definition. */
export function PropertiesPanel({ context, site, onSiteChange }) {
  const selectedId = useEditorStore((s) => s.selectedId);
  const page = useEditorStore((s) => s.history.present);
  const device = useEditorStore((s) => s.device);
  const tab = useEditorStore((s) => s.propTab);
  const s = useEditorStore.getState;
  const node = selectedId ? tree.findNode(page.elements, selectedId) : null;
  if (!node) return <PageSettings page={page} context={context} />;
  const def = ComponentRegistry.resolve(node.type);
  if (!def) return <p className="ed-pad ed-muted">Unknown element “{node.type}”.</p>;

  const values = getNodeValues(node, def);
  const ancestors = tree.getAncestors(page.elements, node.id);
  const tabs = TABS.filter((t) => t === 'responsive' || def.flatControls.some((c) => c.tab === t));
  const activeTab = tabs.includes(tab) ? tab : tabs[0];
  const controls = def.flatControls.filter((c) => c.tab === activeTab && matchesShowIf(c.showIf, values));
  const groups = [];
  for (const c of controls) {
    let g = groups.find((x) => x.title === c.group);
    if (!g) groups.push((g = { title: c.group, controls: [] }));
    g.controls.push(c);
  }

  return (
    <div className="ed-props">
      <div className="ed-props__head">
        <nav className="ed-crumbs" aria-label="Element path">
          <button type="button" onClick={() => s().select(null)}>
            Page
          </button>
          {ancestors.map((a) => (
            <span key={a.id}>
              <ChevronRight size={11} />
              <button type="button" onClick={() => s().select(a.id)}>
                {a.label || ComponentRegistry.resolve(a.type)?.name || a.type}
              </button>
            </span>
          ))}
        </nav>
        <div className="ed-props__title">
          <span className="ed-props__icon">
            <Icon name={def.icon} size={18} />
          </span>
          <input className="ed-props__name" aria-label="Element name" value={node.label ?? def.name} onChange={(e) => s().renameNode(node.id, e.target.value === def.name ? '' : e.target.value)} />
        </div>
        <small className="ed-muted">
          {def.name} · v{def.version} · <code>{node.id}</code>
        </small>
      </div>
      {node.locked && (
        <div className="ed-banner">
          <Lock size={14} /> This element is locked. Unlock it in the navigator to edit.
        </div>
      )}
      <div className="ed-tabs" role="tablist" aria-label="Property groups">
        {tabs.map((t) => (
          <button key={t} type="button" role="tab" aria-selected={activeTab === t} className={`ed-tab ${activeTab === t ? 'is-active' : ''}`} onClick={() => s().setPropTab(t)}>
            {TAB_LABEL[t]}
          </button>
        ))}
      </div>
      <div className="ed-props__body">
        {activeTab !== 'content' && activeTab !== 'responsive' && device !== 'desktop' && (
          <div className="ed-banner ed-banner--info">
            <Info size={14} /> Editing <strong>{device}</strong>. Settings with a device icon apply to {device} only.
          </div>
        )}
        {groups.map((g, i) => (
          <Group key={`${activeTab}-${g.title}`} title={g.title} defaultOpen={i === 0 || activeTab === 'content'}>
            {g.controls.map((c) => (
              <ControlField key={`${c.bucket}.${c.key}`} node={node} control={c} device={device} disabled={Boolean(node.locked)} context={context} />
            ))}
          </Group>
        ))}
        {activeTab === 'responsive' && <ResponsiveOverview node={node} def={def} />}
        {def.docs && activeTab === 'content' && <p className="ed-docs">{def.docs}</p>}
      </div>
    </div>
  );
}

/* ------------------------------ Page settings ------------------------------ */

const TOKEN_COLORS = ['primary', 'accent', 'background', 'surface', 'text', 'heading'];

function SimpleField({ label, children, id }) {
  return (
    <div className="ed-field">
      <label className="ed-field__label" htmlFor={id}>
        {label}
      </label>
      {children}
    </div>
  );
}

function PageSettings({ page, context }) {
  const s = useEditorStore.getState;
  const settings = page.settings || {};
  const themes = ThemeRegistry.list();
  const validation = useMemo(() => validatePage(page, ComponentRegistry), [page]);
  const [dataText, setDataText] = useState(() => JSON.stringify(page.data || {}, null, 2));
  const [dataError, setDataError] = useState(null);
  const tokens = settings.tokens || {};
  const setToken = (group, key, value) => {
    const next = { ...tokens, [group]: { ...(tokens[group] || {}) } };
    if (value === undefined) delete next[group][key];
    else next[group][key] = value;
    s().updateSettings({ tokens: next }, `tokens:${group}.${key}`);
  };
  const ctl = (type, extra = {}) => ({ type, label: '', key: 'x', ...extra });

  return (
    <div className="ed-props">
      <div className="ed-props__head">
        <div className="ed-props__title">
          <span className="ed-props__icon">
            <Icon name="LayoutTemplate" size={18} />
          </span>
          <strong>Page settings</strong>
        </div>
        <small className="ed-muted">Select an element on the canvas to edit it.</small>
      </div>
      <div className="ed-props__body">
        <Group title="General" defaultOpen>
          <SimpleField label="Page name" id="pg-name">
            <input id="pg-name" className="ed-input" value={page.name} onChange={(e) => s().updatePage({ name: e.target.value }, 'page:name')} />
          </SimpleField>
          <SimpleField label="URL slug" id="pg-slug">
            <input id="pg-slug" className="ed-input" value={page.slug || ''} onChange={(e) => s().updatePage({ slug: e.target.value }, 'page:slug')} />
          </SimpleField>
          <SimpleField label="Theme" id="pg-theme">
            <select id="pg-theme" className="ed-input" value={page.theme} onChange={(e) => s().updatePage({ theme: e.target.value })}>
              {themes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </SimpleField>
          <SimpleField label="Page layout" id="pg-layout">
            <select id="pg-layout" className="ed-input" value={settings.layout || 'full-width'} onChange={(e) => s().updateSettings({ layout: e.target.value })}>
              {Object.entries(PAGE_LAYOUTS).map(([id, l]) => (
                <option key={id} value={id}>
                  {l.label}
                </option>
              ))}
            </select>
          </SimpleField>
          <div className="ed-field ed-field--inline">
            <span className="ed-field__label">Show global header</span>
            <ControlInput control={ctl('toggle', { label: 'Show global header' })} value={settings.showGlobalHeader !== false} onChange={(v) => s().updateSettings({ showGlobalHeader: v })} />
          </div>
          <div className="ed-field ed-field--inline">
            <span className="ed-field__label">Show global footer</span>
            <ControlInput control={ctl('toggle', { label: 'Show global footer' })} value={settings.showGlobalFooter !== false} onChange={(v) => s().updateSettings({ showGlobalFooter: v })} />
          </div>
        </Group>
        <Group title="Page style overrides" defaultOpen={false}>
          <SimpleField label="Page background">
            <ControlInput control={ctl('color')} context={context} value={settings.background} onChange={(v) => s().updateSettings({ background: v }, 'page:bg')} />
          </SimpleField>
          {TOKEN_COLORS.map((k) => (
            <SimpleField key={k} label={`Token: ${k} color`}>
              <ControlInput control={ctl('color')} value={tokens.colors?.[k]} onChange={(v) => setToken('colors', k, v)} />
            </SimpleField>
          ))}
          <SimpleField label="Heading font">
            <input className="ed-input" placeholder="Theme default" value={tokens.typography?.fontFamily?.heading || ''} onChange={(e) => s().updateSettings({ tokens: { ...tokens, typography: { ...(tokens.typography || {}), fontFamily: { ...(tokens.typography?.fontFamily || {}), heading: e.target.value || undefined } } } }, 'tok:hf')} />
          </SimpleField>
        </Group>
        <Group title="SEO" defaultOpen={false}>
          <SimpleField label="Title tag" id="seo-title">
            <input id="seo-title" className="ed-input" value={settings.seo?.title || ''} placeholder={page.name} onChange={(e) => s().updateSettings({ seo: { ...settings.seo, title: e.target.value } }, 'seo:title')} />
          </SimpleField>
          <SimpleField label="Meta description" id="seo-desc">
            <textarea id="seo-desc" className="ed-input" rows={3} value={settings.seo?.description || ''} onChange={(e) => s().updateSettings({ seo: { ...settings.seo, description: e.target.value } }, 'seo:desc')} />
          </SimpleField>
          <SimpleField label="Social image">
            <ControlInput control={ctl('media')} context={context} value={settings.seo?.ogImage} onChange={(v) => s().updateSettings({ seo: { ...settings.seo, ogImage: v?.url || '' } })} />
          </SimpleField>
        </Group>
        <Group title="Page data (dynamic content)" defaultOpen={false}>
          <p className="ed-muted">Use values in any text with {'{{ data.key }}'}, and in conditions like data.showBanner.</p>
          <textarea
            className="ed-input ed-input--code"
            rows={6}
            aria-label="Page data JSON"
            value={dataText}
            onChange={(e) => {
              setDataText(e.target.value);
              try {
                const parsed = JSON.parse(e.target.value || '{}');
                setDataError(null);
                s().updatePage({ data: parsed }, 'page:data');
              } catch (err) {
                setDataError(err.message);
              }
            }}
          />
          {dataError && <small className="ed-error">{dataError}</small>}
        </Group>
        <Group title={`Validation ${validation.valid ? '✓' : '⚠'}`} defaultOpen={!validation.valid}>
          {validation.valid && !validation.warnings.length && <p className="ed-muted">The page configuration is valid.</p>}
          {[...validation.errors, ...validation.warnings].map((m) => (
            <p key={m} className="ed-muted ed-small">
              {m}
            </p>
          ))}
        </Group>
      </div>
    </div>
  );
}
