import { el, box, R, pad } from './helpers.js';

const sectionPad = pad('96px 24px 96px 24px', '64px 20px 64px 20px');
const featureRow = (reverse, eyebrow, title, text, bullets, image) =>
  box(
    { direction: R(reverse ? 'row-reverse' : 'row', undefined, 'column'), align: 'center', htmlTag: 'section' },
    [
      box(
        { contentWidth: 'full' },
        [
          el('text', { text: eyebrow }, { styles: { color: 'var(--te-color-primary)', fontWeight: '700', fontSize: '14px', letterSpacing: '0.08em', textTransform: 'uppercase' } }),
          el('heading', { text: title, htmlTag: 'h2' }, { styles: { fontSize: R('40px', undefined, '30px') } }),
          el('text', { text, lead: true }),
          el('icon-list', { items: bullets.map((t) => ({ text: t, icon: 'Check' })) }),
        ],
        { advanced: { width: R('calc(50% - 32px)', undefined, '100%'), padding: '0 0 0 0' }, styles: { gap: '18px' } },
      ),
      el('image', { image: { url: image }, alt: `${title} illustration`, aspectRatio: '4 / 3' }, { advanced: { width: R('calc(50% - 32px)', undefined, '100%') }, styles: { imageRadius: '20px', boxShadow: 'var(--te-shadow-lg)' } }),
    ],
    { styles: { gap: '64px' }, advanced: { padding: sectionPad } },
  );

export default {
  id: 'saas-landing',
  name: 'Modern SaaS Landing Page',
  category: 'saas',
  description: 'Gradient centered hero with product shot, alternating feature rows, pricing and FAQ.',
  version: 1,
  theme: 'light',
  tokens: { colors: { primary: '#7c3aed', accent: '#ec4899', surfaceAlt: '#f5f3ff' }, radius: { button: '999px', card: '18px' } },
  tags: ['saas', 'startup', 'landing'],
  page: {
    data: { siteName: 'Flowbase', title: 'Ship workflows your team will actually love' },
    settings: { seo: { title: 'Flowbase · Workflow automation for modern teams', description: 'Automate busywork, connect your tools and ship faster.' } },
    elements: [
      el('navbar', {
        logoText: '{{data.siteName}}',
        links: [
          { label: 'Product', url: '#features' },
          { label: 'Pricing', url: '#pricing' },
          { label: 'Customers', url: '#customers' },
          { label: 'FAQ', url: '#faq' },
        ],
        secondaryText: 'Sign in',
        ctaText: 'Start free trial',
      }),
      el(
        'hero',
        {
          badge: '✨ Introducing Flowbase 2.0',
          title: '{{data.title}}',
          subtitle: 'Automate the busywork, connect every tool you use and give your team hours back each week. No code required.',
          primaryText: 'Start free trial',
          secondaryText: 'Book a demo',
          note: 'Free for 14 days · No credit card required',
          image: { url: '/media/dashboard-mockup.svg', alt: 'Flowbase dashboard' },
          imageAlt: 'Flowbase analytics dashboard',
          layout: 'centered',
          alignment: 'center',
        },
        {
          styles: { bgType: 'gradient', gradientFrom: '#f5f3ff', gradientTo: '#ffffff', gradientAngle: 180, titleSize: R('68px', '52px', '38px') },
          advanced: { padding: pad('88px 24px 72px 24px', '56px 20px 48px 20px') },
        },
      ),
      el('logo-cloud', { title: 'Powering 8,000+ fast-moving teams' }, { advanced: { padding: '24px 24px 56px 24px' } }),
      el(
        'feature-grid',
        {
          eyebrow: 'Why Flowbase',
          title: 'Automation without the complexity',
          subtitle: 'Everything you need to design, run and monitor workflows across your stack.',
          cardStyle: 'card',
          items: [
            { icon: 'Zap', title: 'Instant triggers', text: 'React to events from 300+ apps in real time.' },
            { icon: 'Puzzle', title: 'Visual builder', text: 'Drag, drop and branch. Anyone on the team can build.' },
            { icon: 'ShieldCheck', title: 'Enterprise security', text: 'SOC 2 Type II, SSO and granular permissions.' },
            { icon: 'BarChart', title: 'Live analytics', text: 'See every run, its duration and its impact.' },
            { icon: 'RefreshCw', title: 'Smart retries', text: 'Automatic retries and alerts when something fails.' },
            { icon: 'Code', title: 'Developer API', text: 'Extend anything with webhooks and a typed SDK.' },
          ],
        },
        { advanced: { cssId: 'features', padding: sectionPad } },
      ),
      featureRow(false, 'Build', 'Design flows visually', 'Map every step of a process on a canvas, add conditions and loops, and test with real data before you go live.', ['Branching and loops', 'Version history for every flow', 'Test runs with sample data'], '/media/abstract-4.svg'),
      featureRow(true, 'Monitor', 'Know what happened, instantly', 'A live timeline shows each run, the data it touched and how long it took, so problems surface before customers notice.', ['Real-time run timeline', 'Slack and email alerts', 'Audit logs exported to your SIEM'], '/media/abstract-1.svg'),
      el('stats', { items: [ { value: '8,000', suffix: '+', label: 'Teams' }, { value: '1.2', suffix: 'B', label: 'Tasks automated' }, { value: '99.99', suffix: '%', label: 'Uptime SLA' }, { value: '4.8', suffix: '/5', label: 'G2 rating' } ] }, { styles: { valueColor: 'var(--te-color-primary)' } }),
      el('pricing', {}, { advanced: { cssId: 'pricing', padding: sectionPad }, styles: { bgType: 'color', bgColor: 'var(--te-color-surface-alt)' } }),
      el('testimonials', { eyebrow: 'Customers', title: 'Teams ship faster with Flowbase' }, { advanced: { cssId: 'customers', padding: sectionPad } }),
      el('faq', {}, { advanced: { cssId: 'faq', padding: sectionPad }, styles: { bgType: 'color', bgColor: 'var(--te-color-surface)' } }),
      el('cta-banner', { title: 'Start automating in minutes', text: 'Join 8,000+ teams who reclaimed their week.', buttonText: 'Start free trial', secondaryText: 'Talk to sales', layout: 'stacked' }),
      el('footer', { logoText: '{{data.siteName}}', copyright: '© 2026 Flowbase, Inc.' }),
    ],
  },
};
