import { useState } from 'react';
import { Palette } from 'lucide-react';
import { ThemeRegistry } from '../../engine/ThemeEngine.js';
import { FONT_FAMILIES } from '../../controls/commonControls.js';
import { useSiteStore } from '../store/siteStore.js';
import { useEditorStore } from '../store/editorStore.js';
import { ControlInput } from './PropertiesPanel.jsx';

const COLORS = ['primary', 'secondary', 'accent', 'background', 'surface', 'text', 'heading', 'border'];

/** Global styles: site-wide token overrides, typography, global header/footer and custom themes. */
export function SiteSettings({ context }) {
  const site = useSiteStore((s) => s.site);
  const reusables = useSiteStore((s) => s.reusables);
  const { updateSite } = useSiteStore.getState();
  const page = useEditorStore((s) => s.history.present);
  const tokens = site.tokens || {};
  const [themeName, setThemeName] = useState('');
  const setToken = (group, key, value) => {
    const next = { ...tokens, [group]: { ...(tokens[group] || {}) } };
    if (value === undefined || value === '') delete next[group][key];
    else next[group][key] = value;
    updateSite({ tokens: next });
  };
  const fontOptions = FONT_FAMILIES.filter((f) => !f.value.startsWith('var('));
  const items = Object.values(reusables);

  return (
    <div className="ed-props">
      <div className="ed-props__head">
        <div className="ed-props__title">
          <span className="ed-props__icon">
            <Palette size={18} />
          </span>
          <strong>Site settings</strong>
        </div>
        <small className="ed-muted">Global styles apply to every page and its published version.</small>
      </div>
      <div className="ed-props__body">
        <section className="ed-section is-open">
          <div className="ed-section__head">Global colors</div>
          <div className="ed-section__body">
            {COLORS.map((k) => (
              <div className="ed-field" key={k}>
                <span className="ed-field__label">{k}</span>
                <ControlInput control={{ type: 'color', key: k, label: k }} value={tokens.colors?.[k]} onChange={(v) => setToken('colors', k, v)} />
              </div>
            ))}
          </div>
        </section>
        <section className="ed-section is-open">
          <div className="ed-section__head">Global typography</div>
          <div className="ed-section__body">
            {['body', 'heading'].map((k) => (
              <div className="ed-field" key={k}>
                <span className="ed-field__label">{k} font</span>
                <ControlInput
                  control={{ type: 'font', key: k, label: `${k} font`, options: fontOptions }}
                  value={tokens.typography?.fontFamily?.[k]}
                  onChange={(v) => updateSite({ tokens: { ...tokens, typography: { ...(tokens.typography || {}), fontFamily: { ...(tokens.typography?.fontFamily || {}), [k]: v } } } })}
                />
              </div>
            ))}
            <div className="ed-field">
              <span className="ed-field__label">Button radius</span>
              <ControlInput control={{ type: 'dimension', key: 'br', label: 'Button radius', units: ['px'] }} value={tokens.radius?.button} onChange={(v) => setToken('radius', 'button', v)} />
            </div>
            <div className="ed-field">
              <span className="ed-field__label">Card radius</span>
              <ControlInput control={{ type: 'dimension', key: 'cr', label: 'Card radius', units: ['px'] }} value={tokens.radius?.card} onChange={(v) => setToken('radius', 'card', v)} />
            </div>
            <button type="button" className="ed-btn ed-btn--ghost ed-btn--block" onClick={() => updateSite({ tokens: {} })}>
              Reset global styles
            </button>
          </div>
        </section>
        <section className="ed-section is-open">
          <div className="ed-section__head">Global header and footer</div>
          <div className="ed-section__body">
            {items.length === 0 && <p className="ed-muted ed-small">Save a navbar or footer as a reusable element (toolbar → bookmark icon) to use it on every page.</p>}
            {['Header', 'Footer'].map((label) => {
              const key = `global${label}Id`;
              return (
                <label className="ed-field" key={label}>
                  <span className="ed-field__label">Global {label.toLowerCase()}</span>
                  <select className="ed-input" value={site[key] || ''} onChange={(e) => updateSite({ [key]: e.target.value || null })}>
                    <option value="">None</option>
                    {items.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.kind})
                      </option>
                    ))}
                  </select>
                </label>
              );
            })}
          </div>
        </section>
        <section className="ed-section is-open">
          <div className="ed-section__head">Custom theme</div>
          <div className="ed-section__body">
            <p className="ed-muted ed-small">Save the current page theme plus the global styles above as a reusable theme.</p>
            <input className="ed-input" placeholder="Theme name" value={themeName} onChange={(e) => setThemeName(e.target.value)} aria-label="Theme name" />
            <button
              type="button"
              className="ed-btn ed-btn--primary ed-btn--block"
              disabled={!themeName.trim()}
              onClick={() => {
                const id = `custom-${Date.now().toString(36)}`;
                const theme = { id, name: themeName.trim(), extends: page.theme, tokens, mode: ThemeRegistry.get(page.theme)?.mode };
                ThemeRegistry.createTheme(theme);
                updateSite({ customThemes: [...(site.customThemes || []), theme] });
                useEditorStore.getState().updatePage({ theme: id });
                setThemeName('');
                useEditorStore.getState().notify(`Theme “${theme.name}” created and applied`, 'success');
              }}
            >
              Create theme from current styles
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
