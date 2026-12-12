import { el, box, R } from './helpers.js';

const card = (children, extra = {}) =>
  el('card', { contentWidth: 'full' }, { children, advanced: { padding: '20px 20px 20px 20px', ...(extra.advanced || {}) }, styles: { gap: '16px', ...(extra.styles || {}) } });

export default {
  id: 'admin-dashboard',
  name: 'Admin Dashboard',
  category: 'dashboard',
  description: 'Dark app shell with sidebar, KPI cards, charts, data grid and activity feed.',
  version: 1,
  theme: 'dark',
  tags: ['admin', 'dashboard', 'app'],
  page: {
    data: { appName: 'Orbit', user: 'Ava' },
    settings: { seo: { title: 'Orbit · Dashboard', description: 'Analytics dashboard template.' }, showGlobalHeader: false, showGlobalFooter: false },
    elements: [
      box(
        { direction: R('row', undefined, 'column'), contentWidth: 'full', htmlTag: 'div' },
        [
          box(
            { contentWidth: 'full', htmlTag: 'aside' },
            [
              el('sidebar-menu', {
                title: '{{data.appName}}',
                sectionLabel: 'Workspace',
                items: [
                  { label: 'Overview', icon: 'LayoutDashboard', url: '#', active: true },
                  { label: 'Analytics', icon: 'BarChart', url: '#' },
                  { label: 'Orders', icon: 'ShoppingCart', url: '#', badge: '8' },
                  { label: 'Customers', icon: 'Users', url: '#' },
                  { label: 'Products', icon: 'Package', url: '#' },
                  { label: 'Reports', icon: 'Newspaper', url: '#' },
                  { label: 'Settings', icon: 'Settings', url: '#' },
                ],
              }),
            ],
            {
              label: 'Sidebar',
              advanced: { width: R('260px', '220px', '100%'), padding: R('24px 16px 24px 16px', undefined, '16px 12px 8px 12px'), flexGrow: 0 },
              styles: { bgType: 'color', bgColor: 'var(--te-color-surface)', borderStyle: 'solid', borderWidth: '0 1px 0 0', borderColor: 'var(--te-color-border)' },
            },
          ),
          box(
            { contentWidth: 'full', htmlTag: 'main' },
            [
              box(
                { direction: R('row', undefined, 'column'), justify: 'space-between', align: R('center', undefined, 'stretch'), contentWidth: 'full' },
                [
                  box(
                    { contentWidth: 'full' },
                    [
                      el('heading', { text: 'Dashboard', htmlTag: 'h1' }, { styles: { fontSize: R('30px', undefined, '26px') } }),
                      el('text', { text: 'Welcome back, {{data.user}}. Here is what is happening today.' }, { styles: { color: 'var(--te-color-text-muted)', fontSize: '14px' } }),
                    ],
                    { advanced: { padding: '0 0 0 0', width: 'auto' }, styles: { gap: '4px' } },
                  ),
                  box(
                    { direction: 'row', align: 'center', contentWidth: 'full', wrap: 'wrap' },
                    [el('search', { placeholder: 'Search orders, customers…' }, { advanced: { width: R('280px', undefined, '100%'), flexGrow: R(0, undefined, 1) } }), el('button', { text: 'New report', icon: 'Plus', iconPosition: 'left', size: 'md' })],
                    { advanced: { padding: '0 0 0 0', width: 'auto' }, styles: { gap: '12px' } },
                  ),
                ],
                { label: 'Top bar', advanced: { padding: '0 0 0 0' }, styles: { gap: '16px' } },
              ),
              box(
                { layout: 'grid', columns: R(4, 2, 1), contentWidth: 'full' },
                [
                  el('kpi-card', { label: 'Revenue', value: '$48,290', delta: '12.5%', trend: 'up', icon: 'DollarSign', sparkline: '12, 18, 14, 22, 26, 24, 31' }),
                  el('kpi-card', { label: 'Orders', value: '1,284', delta: '8.1%', trend: 'up', icon: 'ShoppingCart', sparkline: '30, 28, 35, 33, 40, 42, 45' }),
                  el('kpi-card', { label: 'Active users', value: '9,402', delta: '3.2%', trend: 'up', icon: 'Users', sparkline: '50, 52, 51, 55, 54, 58, 60' }),
                  el('kpi-card', { label: 'Churn', value: '2.4%', delta: '0.6%', trend: 'down', icon: 'Activity', sparkline: '20, 18, 22, 19, 24, 23, 26' }),
                ],
                { label: 'KPIs', advanced: { padding: '0 0 0 0' }, styles: { gap: '20px' } },
              ),
              box(
                { layout: 'grid', columns: R(3, 1, 1), contentWidth: 'full' },
                [
                  card([el('chart', { title: 'Revenue vs last year', type: 'area', labels: 'Jan, Feb, Mar, Apr, May, Jun, Jul, Aug', series: [{ name: '2026', values: '32, 41, 38, 52, 61, 58, 70, 76' }, { name: '2025', values: '24, 30, 29, 35, 42, 40, 48, 51' }] })], { advanced: { gridColumn: R(2, 1, 1) } }),
                  card([el('chart', { title: 'Traffic sources', type: 'donut', labels: 'Search, Direct, Social, Email', series: [{ name: 'Visits', values: '46, 24, 18, 12' }] })]),
                ],
                { label: 'Charts', advanced: { padding: '0 0 0 0' }, styles: { gap: '20px' } },
              ),
              box(
                { layout: 'grid', columns: R(3, 1, 1), contentWidth: 'full' },
                [
                  card([el('data-grid', { title: 'Active projects', titleTag: 'h2' })], { advanced: { gridColumn: R(2, 1, 1) } }),
                  card([
                    el('heading', { text: 'Team capacity', htmlTag: 'h2' }, { styles: { fontSize: '17px' } }),
                    el('progress', { items: [{ label: 'Design', value: 86 }, { label: 'Engineering', value: 64 }, { label: 'Support', value: 41 }] }),
                    el('divider'),
                    el('heading', { text: 'Recent activity', htmlTag: 'h2' }, { styles: { fontSize: '17px' } }),
                    el('list', { style: 'icons' }),
                  ]),
                ],
                { label: 'Tables', advanced: { padding: '0 0 0 0' }, styles: { gap: '20px' } },
              ),
            ],
            { label: 'Main', advanced: { flexGrow: 1, width: R('auto', undefined, '100%'), padding: R('28px 32px 40px 32px', undefined, '20px 16px 32px 16px') }, styles: { gap: '24px' } },
          ),
        ],
        { label: 'App shell', advanced: { padding: '0 0 0 0', minHeight: '100vh' }, styles: { gap: '0' } },
      ),
    ],
  },
};
