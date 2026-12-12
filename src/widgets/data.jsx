import { Editable } from '../engine/Editable.jsx';
import { Icon, csv, lines } from './shared.jsx';
import { ICON_NAMES } from './Icon.jsx';

const px = (v) => (typeof v === 'number' ? `${v}px` : v);
const PALETTE = ['var(--te-color-primary)', 'var(--te-color-accent)', 'var(--te-color-warning)', 'var(--te-color-success)', 'var(--te-color-error)', 'var(--te-color-secondary)'];

const STATUS = {
  success: ['active', 'paid', 'completed', 'delivered', 'success', 'online', 'approved', 'done'],
  warning: ['pending', 'processing', 'review', 'warning', 'trial', 'scheduled'],
  error: ['failed', 'cancelled', 'canceled', 'overdue', 'error', 'offline', 'refunded', 'blocked'],
};
export function statusVariant(value) {
  const v = String(value).toLowerCase();
  return Object.keys(STATUS).find((k) => STATUS[k].includes(v)) || 'neutral';
}

/* ------------------------------------ Table ---------------------------------- */
function TableWidget({ content }) {
  const header = csv(content.columns);
  const rows = lines(content.rows).map((r) => r.split(',').map((c) => c.trim()));
  const statusCol = Number(content.statusColumn) - 1;
  return (
    <div className="te-table-wrap" tabIndex={0} role="region" aria-label={content.caption || 'Table'}>
      <table className={`te-table ${content.striped ? 'te-table--striped' : ''} ${content.compact ? 'te-table--compact' : ''}`}>
        {content.caption && <caption>{content.caption}</caption>}
        <thead>
          <tr>
            {header.map((h) => (
              <th key={h} scope="col">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{j === statusCol ? <span className={`te-badge te-badge--${statusVariant(cell)}`}>{cell}</span> : cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const table = {
  id: 'table',
  name: 'Table',
  category: 'data',
  icon: 'Table',
  description: 'Data table from comma-separated rows.',
  aliases: ['Table', 'DataTable'],
  component: TableWidget,
  controls: {
    content: {
      caption: { type: 'text', label: 'Caption', defaultValue: 'Recent orders' },
      columns: { type: 'text', label: 'Columns (comma-separated)', defaultValue: 'Order, Customer, Date, Amount, Status' },
      rows: {
        type: 'textarea',
        label: 'Rows (one per line, comma-separated)',
        rows: 6,
        defaultValue: '#1042, Olivia Martin, Dec 9, $420.00, Paid\n#1041, Jackson Lee, Dec 9, $129.00, Pending\n#1040, Isabella Nguyen, Dec 8, $89.00, Paid\n#1039, William Kim, Dec 7, $310.00, Refunded',
      },
      statusColumn: { type: 'number', label: 'Status column # (0 = none)', min: 0, defaultValue: 5 },
      striped: { type: 'toggle', label: 'Striped rows', defaultValue: true },
      compact: { type: 'toggle', label: 'Compact', defaultValue: false },
    },
    style: { headerBg: { type: 'color', label: 'Header background', css: { selector: '& thead th', property: 'background-color' } } },
  },
};

/* ---------------------------------- Data grid -------------------------------- */
function DataGrid({ content }) {
  let rows = [];
  try {
    rows = typeof content.data === 'string' ? JSON.parse(content.data || '[]') : content.data || [];
  } catch {
    rows = [];
  }
  const cols = content.columns || [];
  const format = (col, value) => {
    if (col.type === 'badge') return <span className={`te-badge te-badge--${statusVariant(value)}`}>{value}</span>;
    if (col.type === 'progress')
      return (
        <span className="te-progress te-progress--inline" role="progressbar" aria-label={`${col.label || col.key || 'Progress'}: ${Number(value) || 0}%`} aria-valuenow={Number(value)} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.min(100, Number(value) || 0)}%` }} />
        </span>
      );
    if (col.type === 'currency') return Number(value).toLocaleString('en-US', { style: 'currency', currency: content.currency || 'USD' });
    return value;
  };
  return (
    <div className="te-datagrid">
      {content.title && (
        <div className="te-datagrid__head">
          {(() => {
            const Tag = content.titleTag || 'h3';
            return <Tag className="te-datagrid__title">{content.title}</Tag>;
          })()}
          <span className="te-badge">{rows.length} rows</span>
        </div>
      )}
      <div className="te-table-wrap" tabIndex={0} role="region" aria-label={content.title || 'Data grid'} style={{ maxHeight: content.maxHeight || undefined }}>
        <table className="te-table te-table--striped te-table--sticky">
          <thead>
            <tr>
              {cols.map((c) => (
                <th key={c.key} scope="col" style={{ textAlign: c.align }}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => (
              <tr key={i}>
                {cols.map((c) => (
                  <td key={c.key} style={{ textAlign: c.align }}>
                    {format(c, row[c.key])}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const dataGrid = {
  id: 'data-grid',
  name: 'Data Grid',
  category: 'data',
  icon: 'Table2',
  description: 'Typed columns (badge, currency, progress) from JSON rows.',
  aliases: ['DataGrid'],
  component: DataGrid,
  controls: {
    content: {
      title: { type: 'text', label: 'Title', defaultValue: 'Projects' },
      titleTag: { type: 'select', label: 'Title tag', options: ['h2', 'h3', 'h4', 'p'], defaultValue: 'h3' },
      currency: { type: 'text', label: 'Currency code', defaultValue: 'USD' },
      maxHeight: { type: 'text', label: 'Max height (scrolls)', defaultValue: '' },
      columns: {
        type: 'repeater',
        label: 'Columns',
        itemLabel: 'label',
        fields: {
          key: { type: 'text', label: 'Data key' },
          label: { type: 'text', label: 'Label' },
          type: { type: 'select', label: 'Type', options: ['text', 'badge', 'currency', 'progress'] },
          align: { type: 'select', label: 'Align', options: ['left', 'center', 'right'] },
        },
        defaultValue: [
          { key: 'name', label: 'Project', type: 'text', align: 'left' },
          { key: 'owner', label: 'Owner', type: 'text', align: 'left' },
          { key: 'budget', label: 'Budget', type: 'currency', align: 'right' },
          { key: 'progress', label: 'Progress', type: 'progress', align: 'left' },
          { key: 'status', label: 'Status', type: 'badge', align: 'left' },
        ],
      },
      data: {
        type: 'code',
        label: 'Rows (JSON)',
        defaultValue: JSON.stringify(
          [
            { name: 'Website redesign', owner: 'Ava T.', budget: 24000, progress: 72, status: 'Active' },
            { name: 'Mobile app', owner: 'Leo M.', budget: 56000, progress: 38, status: 'Review' },
            { name: 'Data platform', owner: 'Nora A.', budget: 81000, progress: 100, status: 'Completed' },
            { name: 'Brand refresh', owner: 'Sam R.', budget: 12000, progress: 12, status: 'Overdue' },
          ],
          null,
          2,
        ),
        validate: (v) => {
          try {
            if (typeof v === 'string') JSON.parse(v);
            return null;
          } catch {
            return 'Rows must be valid JSON';
          }
        },
      },
    },
  },
};

/* ------------------------------------ Chart ---------------------------------- */
function niceMax(v) {
  if (v <= 0) return 1;
  const p = 10 ** Math.floor(Math.log10(v));
  return Math.ceil(v / p) * p;
}

function ChartWidget({ node, content }) {
  const labels = csv(content.labels);
  const series = (content.series || []).map((s, i) => ({ ...s, values: csv(s.values).map(Number), color: s.color || PALETTE[i % PALETTE.length] }));
  const W = 600;
  const H = 300;
  const pad = { l: 40, r: 12, t: 12, b: 28 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const max = niceMax(Math.max(0, ...series.flatMap((s) => s.values)));
  const y = (v) => pad.t + ih - (v / max) * ih;
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => f * max);
  const summary = series.map((s) => `${s.name}: ${s.values.join(', ')}`).join('; ');
  let body;

  if (content.type === 'pie' || content.type === 'donut') {
    const values = series[0]?.values || [];
    const total = values.reduce((a, b) => a + b, 0) || 1;
    let angle = -Math.PI / 2;
    const r = 120;
    const cx = W / 2;
    const cy = H / 2;
    body = values.map((v, i) => {
      const a0 = angle;
      const a1 = angle + (v / total) * Math.PI * 2;
      angle = a1;
      const large = a1 - a0 > Math.PI ? 1 : 0;
      const d = `M ${cx} ${cy} L ${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)} A ${r} ${r} 0 ${large} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)} Z`;
      return <path key={i} d={d} fill={PALETTE[i % PALETTE.length]} stroke="var(--te-color-background)" strokeWidth="2" />;
    });
    if (content.type === 'donut') body.push(<circle key="hole" cx={cx} cy={cy} r={r * 0.58} fill="var(--te-color-background)" />);
  } else {
    const n = Math.max(1, labels.length);
    const step = iw / n;
    const grid = content.showGrid &&
      ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={W - pad.r} y1={y(t)} y2={y(t)} className="te-chart__grid" />
          <text x={pad.l - 6} y={y(t) + 4} textAnchor="end" className="te-chart__tick">
            {Math.round(t)}
          </text>
        </g>
      ));
    const xLabels = labels.map((l, i) => (
      <text key={l + i} x={pad.l + step * i + step / 2} y={H - 8} textAnchor="middle" className="te-chart__tick">
        {l}
      </text>
    ));
    let marks;
    if (content.type === 'bar') {
      const bw = (step * 0.7) / Math.max(1, series.length);
      marks = series.flatMap((s, si) =>
        s.values.map((v, i) => <rect key={`${si}-${i}`} x={pad.l + step * i + step * 0.15 + bw * si} y={y(v)} width={Math.max(1, bw - 2)} height={Math.max(0, pad.t + ih - y(v))} rx="3" fill={s.color} />),
      );
    } else {
      marks = series.map((s, si) => {
        const pts = s.values.map((v, i) => [pad.l + step * i + step / 2, y(v)]);
        const d = pts.map((p, i) => `${i ? 'L' : 'M'} ${p[0]} ${p[1]}`).join(' ');
        return (
          <g key={si}>
            {content.type === 'area' && pts.length > 1 && <path d={`${d} L ${pts[pts.length - 1][0]} ${pad.t + ih} L ${pts[0][0]} ${pad.t + ih} Z`} fill={s.color} opacity="0.15" />}
            <path d={d} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
            {pts.map((p, i) => (
              <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="var(--te-color-background)" stroke={s.color} strokeWidth="2" />
            ))}
          </g>
        );
      });
    }
    body = [grid, marks, xLabels];
  }

  const legendItems = content.type === 'pie' || content.type === 'donut' ? labels.map((l, i) => ({ name: l, color: PALETTE[i % PALETTE.length] })) : series;
  return (
    <figure className="te-chart">
      {content.title && <Editable node={node} field="title" value={content.title} as="figcaption" className="te-chart__title" />}
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`${content.title || 'Chart'}. ${summary}`} preserveAspectRatio="xMidYMid meet" style={{ height: content.height }}>
        {body}
      </svg>
      {content.showLegend && (
        <ul className="te-chart__legend">
          {legendItems.map((s) => (
            <li key={s.name}>
              <span style={{ background: s.color }} aria-hidden="true" />
              {s.name}
            </li>
          ))}
        </ul>
      )}
    </figure>
  );
}

export const chart = {
  id: 'chart',
  name: 'Chart',
  category: 'data',
  icon: 'BarChart',
  description: 'Bar, line, area, pie or donut chart (SVG).',
  aliases: ['Chart'],
  component: ChartWidget,
  controls: {
    content: {
      title: { type: 'text', label: 'Title', defaultValue: 'Monthly revenue' },
      type: { type: 'select', label: 'Type', options: ['bar', 'line', 'area', 'pie', 'donut'], defaultValue: 'bar' },
      labels: { type: 'text', label: 'Labels (comma-separated)', defaultValue: 'Jan, Feb, Mar, Apr, May, Jun' },
      series: {
        type: 'repeater',
        label: 'Series',
        itemLabel: 'name',
        fields: { name: { type: 'text', label: 'Name' }, values: { type: 'text', label: 'Values (comma-separated)' }, color: { type: 'color', label: 'Color' } },
        defaultValue: [
          { name: '2026', values: '32, 41, 38, 52, 61, 70' },
          { name: '2025', values: '24, 30, 29, 35, 42, 48' },
        ],
      },
      height: { type: 'text', label: 'Height', defaultValue: 'auto' },
      showGrid: { type: 'toggle', label: 'Grid lines', defaultValue: true },
      showLegend: { type: 'toggle', label: 'Legend', defaultValue: true },
    },
  },
};

/* ------------------------------ Badge / list / progress ----------------------- */
export const badge = {
  id: 'badge',
  name: 'Status Badge',
  category: 'data',
  icon: 'Tag',
  description: 'Small colored status label.',
  aliases: ['Badge'],
  component: ({ node, content }) => (
    <span className={`te-badge te-badge--${content.variant === 'auto' ? statusVariant(content.text) : content.variant} ${content.pill ? 'te-badge--pill' : ''}`}>
      {content.dot && <span className="te-badge__dot" aria-hidden="true" />}
      <Editable node={node} field="text" value={content.text} />
    </span>
  ),
  controls: {
    content: {
      text: { type: 'text', label: 'Text', defaultValue: 'Active' },
      variant: { type: 'select', label: 'Variant', options: ['auto', 'neutral', 'primary', 'success', 'warning', 'error', 'info'], defaultValue: 'auto' },
      pill: { type: 'toggle', label: 'Pill shape', defaultValue: true },
      dot: { type: 'toggle', label: 'Dot', defaultValue: true },
    },
  },
};

function ListWidget({ content }) {
  return (
    <ul className={`te-list te-list--${content.style}`}>
      {(content.items || []).map((item, i) => (
        <li key={i}>
          {content.style === 'icons' && (
            <span className="te-list__icon">
              <Icon name={item.icon || 'CircleDot'} size={16} />
            </span>
          )}
          <span className="te-list__main">
            <strong>{item.title}</strong>
            {item.meta && <small>{item.meta}</small>}
          </span>
          {item.value && <span className="te-list__value">{item.value}</span>}
        </li>
      ))}
    </ul>
  );
}

export const list = {
  id: 'list',
  name: 'List',
  category: 'data',
  icon: 'List',
  description: 'Rows with title, meta and value.',
  component: ListWidget,
  controls: {
    content: {
      style: { type: 'select', label: 'Style', options: ['divided', 'icons', 'plain'], defaultValue: 'divided' },
      items: {
        type: 'repeater',
        label: 'Items',
        itemLabel: 'title',
        fields: { title: { type: 'text', label: 'Title' }, meta: { type: 'text', label: 'Meta' }, value: { type: 'text', label: 'Value' }, icon: { type: 'icon', label: 'Icon', options: ICON_NAMES } },
        defaultValue: [
          { title: 'New signup', meta: '2 minutes ago', value: '+1', icon: 'User' },
          { title: 'Invoice #1042 paid', meta: '1 hour ago', value: '$420', icon: 'Receipt' },
          { title: 'Deployment finished', meta: 'Today, 9:12', value: 'v2.4', icon: 'Rocket' },
        ],
      },
    },
  },
};

function Progress({ content }) {
  const max = Number(content.max) || 100;
  return (
    <div className={`te-progress-list te-progress-list--${content.type}`}>
      {(content.items || []).map((item, i) => {
        const pct = Math.max(0, Math.min(100, (Number(item.value) / max) * 100));
        const color = item.color || PALETTE[i % PALETTE.length];
        if (content.type === 'circle') {
          const r = 34;
          const c = 2 * Math.PI * r;
          return (
            <div key={i} className="te-ring" role="progressbar" aria-label={item.label} aria-valuenow={Number(item.value)} aria-valuemin={0} aria-valuemax={max}>
              <svg viewBox="0 0 80 80" width="88" height="88">
                <circle cx="40" cy="40" r={r} className="te-ring__track" />
                <circle cx="40" cy="40" r={r} fill="none" stroke={color} strokeWidth="8" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} transform="rotate(-90 40 40)" />
                <text x="40" y="45" textAnchor="middle">
                  {Math.round(pct)}%
                </text>
              </svg>
              <span>{item.label}</span>
            </div>
          );
        }
        return (
          <div key={i} className="te-progress-row">
            <div className="te-progress-row__head">
              <span>{item.label}</span>
              {content.showValue && <span>{Math.round(pct)}%</span>}
            </div>
            <div className="te-progress" role="progressbar" aria-label={item.label} aria-valuenow={Number(item.value)} aria-valuemin={0} aria-valuemax={max}>
              <span style={{ width: `${pct}%`, background: color }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export const progress = {
  id: 'progress',
  name: 'Progress',
  category: 'data',
  icon: 'Gauge',
  description: 'Progress bars or rings.',
  aliases: ['ProgressBar', 'Progress'],
  component: Progress,
  controls: {
    content: {
      type: { type: 'select', label: 'Type', options: ['bar', 'circle'], defaultValue: 'bar' },
      max: { type: 'number', label: 'Maximum', min: 1, defaultValue: 100 },
      showValue: { type: 'toggle', label: 'Show value', defaultValue: true },
      items: {
        type: 'repeater',
        label: 'Items',
        itemLabel: 'label',
        fields: { label: { type: 'text', label: 'Label' }, value: { type: 'number', label: 'Value' }, color: { type: 'color', label: 'Color' } },
        defaultValue: [
          { label: 'Design', value: 90 },
          { label: 'Development', value: 72 },
          { label: 'Testing', value: 45 },
        ],
      },
    },
  },
};

function KpiCard({ node, content }) {
  const values = csv(content.sparkline).map(Number);
  const max = Math.max(...values, 1);
  const min = Math.min(...values, 0);
  const pts = values.map((v, i) => `${(i / Math.max(1, values.length - 1)) * 100},${30 - ((v - min) / (max - min || 1)) * 28}`).join(' ');
  const up = content.trend === 'up';
  return (
    <div className="te-kpi">
      <div className="te-kpi__head">
        <span className="te-kpi__label">{content.label}</span>
        <span className="te-kpi__icon">
          <Icon name={content.icon} size={18} />
        </span>
      </div>
      <Editable node={node} field="value" value={content.value} as="p" className="te-kpi__value" />
      <div className="te-kpi__foot">
        <span className={`te-kpi__delta te-kpi__delta--${up ? 'up' : 'down'}`}>
          {up ? '▲' : '▼'} {content.delta}
        </span>
        <span className="te-kpi__period">{content.period}</span>
      </div>
      {values.length > 1 && (
        <svg viewBox="0 0 100 32" preserveAspectRatio="none" className="te-kpi__spark" aria-hidden="true">
          <polyline points={pts} fill="none" stroke={up ? 'var(--te-color-success)' : 'var(--te-color-error)'} strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
}

export const kpiCard = {
  id: 'kpi-card',
  name: 'KPI Card',
  category: 'data',
  icon: 'Activity',
  description: 'Metric with trend and sparkline.',
  aliases: ['StatCard', 'KPI'],
  component: KpiCard,
  controls: {
    content: {
      label: { type: 'text', label: 'Label', defaultValue: 'Revenue' },
      value: { type: 'text', label: 'Value', defaultValue: '$48,290' },
      delta: { type: 'text', label: 'Change', defaultValue: '12.5%' },
      trend: { type: 'select', label: 'Trend', options: ['up', 'down'], defaultValue: 'up' },
      period: { type: 'text', label: 'Period', defaultValue: 'vs last month' },
      icon: { type: 'icon', label: 'Icon', options: ICON_NAMES, defaultValue: 'DollarSign' },
      sparkline: { type: 'text', label: 'Sparkline values', defaultValue: '12, 18, 14, 22, 26, 24, 31' },
    },
  },
  defaults: { styles: { bgType: 'color', bgColor: 'var(--te-color-surface)', borderStyle: 'solid', borderWidth: '1px', borderColor: 'var(--te-color-border)', borderRadius: 'var(--te-radius-card)' }, advanced: { padding: '20px 20px 20px 20px' } },
};

export default [table, dataGrid, chart, badge, list, progress, kpiCard];
