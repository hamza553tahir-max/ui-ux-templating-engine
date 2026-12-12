import { el, box, R, pad } from './helpers.js';

export default {
  id: 'corporate-business',
  name: 'Corporate Business Website',
  category: 'business',
  description: 'Consultancy site with split hero, services, about, stats, insights and contact form.',
  version: 1,
  theme: 'corporate',
  tags: ['business', 'consulting', 'services'],
  page: {
    data: { companyName: 'Northwind Partners', title: 'Strategic advice for ambitious companies' },
    settings: { seo: { title: 'Northwind Partners · Strategy consultancy', description: 'Advisory, strategy and growth for mid-market companies.' } },
    elements: [
      el('navbar', {
        logoText: '{{data.companyName}}',
        links: [
          { label: 'Services', url: '#services' },
          { label: 'About', url: '#about' },
          { label: 'Insights', url: '#insights' },
          { label: 'Contact', url: '#contact' },
        ],
        ctaText: 'Book a consultation',
        ctaUrl: '#contact',
      }),
      el(
        'hero',
        {
          badge: 'Advisory · Strategy · Growth',
          title: '{{data.title}}',
          subtitle: 'For twenty years we have helped leadership teams make better decisions, enter new markets and build organizations that last.',
          primaryText: 'Book a consultation',
          primaryUrl: '#contact',
          secondaryText: 'Our services',
          secondaryUrl: '#services',
          image: { url: '/media/office.svg', alt: 'Illustration of a city office skyline' },
          imageAlt: 'Illustration of a city office skyline',
          layout: 'split',
        },
        { styles: { bgType: 'color', bgColor: 'var(--te-color-surface)' } },
      ),
      el('logo-cloud', { title: 'Trusted by industry leaders', logos: ['Contoso', 'Fabrikam', 'Litware', 'Tailspin', 'Woodgrove', 'Proseware'].map((name) => ({ name })) }, { advanced: { padding: '40px 24px 40px 24px' } }),
      el(
        'feature-grid',
        {
          eyebrow: 'Services',
          title: 'Expertise across the business',
          subtitle: 'Senior advisors who work alongside your team, from first diagnosis to measurable results.',
          cardStyle: 'bordered',
          items: [
            { icon: 'Briefcase', title: 'Corporate strategy', text: 'Portfolio choices, growth plans and the operating model to deliver them.', link: '#' },
            { icon: 'TrendingUp', title: 'Performance improvement', text: 'Margin, pricing and productivity programs with clear ownership.', link: '#' },
            { icon: 'Shield', title: 'Risk & compliance', text: 'Practical governance that protects value without slowing you down.', link: '#' },
            { icon: 'Users', title: 'Organization & talent', text: 'Structures, leadership development and culture change.', link: '#' },
            { icon: 'Globe', title: 'Market entry', text: 'Evidence-based expansion into new regions and segments.', link: '#' },
            { icon: 'Target', title: 'M&A advisory', text: 'Due diligence, integration planning and post-merger value capture.', link: '#' },
          ],
        },
        { advanced: { cssId: 'services', padding: pad('96px 24px 96px 24px', '64px 20px 64px 20px') } },
      ),
      box(
        { direction: R('row', undefined, 'column'), align: 'center', htmlTag: 'section' },
        [
          el('image', { image: { url: '/media/abstract-7.svg' }, alt: 'Abstract navy and teal pattern', aspectRatio: '4 / 3' }, { advanced: { width: R('calc(50% - 32px)', undefined, '100%') }, styles: { imageRadius: '6px' } }),
          box(
            { contentWidth: 'full' },
            [
              el('text', { text: 'ABOUT US' }, { styles: { color: 'var(--te-color-accent)', fontWeight: '700', letterSpacing: '0.12em', fontSize: '13px' } }),
              el('heading', { text: 'Two decades of trusted partnership', htmlTag: 'h2' }),
              el('text', { text: 'We are an independent firm of 120 advisors across six offices. Our clients stay with us because we stay with them: through planning, execution and the hard decisions in between.' }),
              el('icon-list', {
                items: [
                  { text: 'Senior partners on every engagement', icon: 'Check' },
                  { text: 'Independent, conflict-free advice', icon: 'Check' },
                  { text: 'Results tracked against agreed KPIs', icon: 'Check' },
                ],
              }, { styles: { iconColor: 'var(--te-color-accent)' } }),
              el('button', { text: 'Meet our partners', url: '#', variant: 'outline' }),
            ],
            { advanced: { width: R('calc(50% - 32px)', undefined, '100%'), padding: '0 0 0 0' }, styles: { gap: '18px' } },
          ),
        ],
        { styles: { gap: '64px' }, advanced: { cssId: 'about', padding: pad('96px 24px 96px 24px', '64px 20px 64px 20px') } },
      ),
      el(
        'stats',
        {
          items: [
            { value: '20', suffix: '+', label: 'Years of experience' },
            { value: '450', suffix: '+', label: 'Clients served' },
            { value: '$2.1', suffix: 'B', label: 'Value created' },
            { value: '6', label: 'Global offices' },
          ],
          dividers: true,
        },
        {
          styles: { bgType: 'color', bgColor: 'var(--te-color-primary)' },
          advanced: { padding: '64px 24px 64px 24px', tokenOverrides: { colors: { heading: '#ffffff', textMuted: '#bfdbfe', border: 'rgba(255,255,255,0.18)' } } },
        },
      ),
      el(
        'testimonials',
        {
          eyebrow: 'Client stories',
          title: 'What our clients say',
          style: 'cards',
          showRating: false,
          items: [
            { quote: 'Northwind helped us refocus the portfolio and double operating margin in three years.', name: 'Helen Carter', role: 'CEO, Fabrikam Industries' },
            { quote: 'The most practical advisors we have worked with. They stayed until the job was done.', name: 'Marcus Webb', role: 'COO, Tailspin Logistics' },
            { quote: 'Their market-entry work gave our board the confidence to expand into four new countries.', name: 'Sofia Lindqvist', role: 'CFO, Woodgrove Health' },
          ],
        },
        { styles: { bgType: 'color', bgColor: 'var(--te-color-surface)' } },
      ),
      el('blog-cards', { title: 'Latest insights', subtitle: 'Perspectives from our partners on strategy, operations and leadership.' }, { advanced: { cssId: 'insights', padding: pad('96px 24px 96px 24px', '64px 20px 64px 20px') } }),
      el('cta-banner', { title: 'Let’s talk about your next chapter', text: 'A 30-minute conversation with a partner, no obligation.', buttonText: 'Book a consultation', buttonUrl: '#contact', secondaryText: 'Download brochure' }),
      box(
        { direction: R('row', undefined, 'column'), htmlTag: 'section' },
        [
          box(
            { contentWidth: 'full' },
            [
              el('heading', { text: 'Get in touch', htmlTag: 'h2' }),
              el('text', { text: 'Tell us about your challenge and a partner will reply within one business day.' }, { styles: { color: 'var(--te-color-text-muted)' } }),
              el('icon-list', {
                items: [
                  { text: 'hello@northwind.example', icon: 'Mail' },
                  { text: '+1 (555) 010-2040', icon: 'Phone' },
                  { text: '200 Market Street, San Francisco', icon: 'MapPin' },
                ],
              }),
            ],
            { advanced: { width: R('calc(40% - 24px)', undefined, '100%'), padding: '0 0 0 0' } },
          ),
          el(
            'form',
            { formName: 'Consultation request', submitText: 'Request a call', note: 'We never share your details.' },
            {
              advanced: { width: R('calc(60% - 24px)', undefined, '100%'), padding: '32px 32px 32px 32px' },
              styles: { bgType: 'color', bgColor: 'var(--te-color-surface)', borderRadius: '6px' },
              children: [
                el('text-input', { label: 'Full name', name: 'name', required: true, placeholder: 'Jane Doe' }),
                el('text-input', { label: 'Work email', name: 'email', inputType: 'email', required: true, placeholder: 'jane@company.com' }),
                el('select-input', { label: 'Area of interest', name: 'topic', options: 'Strategy\nPerformance\nM&A\nOther' }),
                el('text-input', { label: 'Company', name: 'company' }),
                el('textarea', { label: 'How can we help?', name: 'message' }, { styles: { span: R(2, undefined, 1) } }),
              ],
            },
          ),
        ],
        { styles: { gap: '48px' }, advanced: { cssId: 'contact', padding: pad('96px 24px 96px 24px', '64px 20px 64px 20px') } },
      ),
      el('footer', {
        logoText: '{{data.companyName}}',
        description: 'Independent strategy advisors to mid-market and enterprise companies since 2006.',
        copyright: '© 2026 Northwind Partners LLP',
        columns: [
          { title: 'Services', links: 'Strategy | #\nPerformance | #\nM&A | #' },
          { title: 'Firm', links: 'About | #about\nCareers | #\nOffices | #' },
          { title: 'Insights', links: 'Articles | #insights\nReports | #\nEvents | #' },
        ],
      }),
    ],
  },
};
