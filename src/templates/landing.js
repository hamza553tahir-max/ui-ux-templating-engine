import { el, box, R, pad } from './helpers.js';

export default {
  id: 'product-landing',
  name: 'Product Landing Page',
  category: 'landing',
  description: 'Short single-product page: split hero, benefits, video, testimonial and CTA.',
  version: 1,
  theme: 'light',
  tokens: { colors: { primary: '#0b6158', accent: '#f59e0b', surfaceAlt: '#ecfdf5' } },
  tags: ['landing', 'product', 'launch'],
  page: {
    data: { product: 'Lumi' },
    settings: { seo: { title: 'Lumi · The smart desk lamp', description: 'Circadian lighting that adapts to your day.' } },
    elements: [
      el('navbar', { logoText: '{{data.product}}', links: [{ label: 'Benefits', url: '#benefits' }, { label: 'Reviews', url: '#reviews' }], ctaText: 'Pre-order' }),
      el('hero', { badge: 'Ships in March', title: 'Light that follows your day', subtitle: '{{data.product}} shifts color temperature with the sun so you focus better by day and sleep better at night.', primaryText: 'Pre-order · $149', secondaryText: 'Watch the film', image: { url: '/media/product-4.svg' }, imageAlt: 'Lumi desk lamp', layout: 'split-reverse' }, { styles: { bgType: 'color', bgColor: 'var(--te-color-surface-alt)' } }),
      box(
        { htmlTag: 'section' },
        [
          el('heading', { text: 'Why {{data.product}}', htmlTag: 'h2' }, { styles: { textAlign: 'center' } }),
          box(
            { layout: 'grid', columns: R(3, 3, 1), contentWidth: 'full' },
            [
              el('icon-box', { icon: 'Sun', title: 'Circadian mode', text: 'Cool light in the morning, warm amber at night.' }),
              el('icon-box', { icon: 'Smartphone', title: 'App or touch', text: 'Dim and schedule from your phone or the lamp itself.' }),
              el('icon-box', { icon: 'Leaf', title: '5 W, 50,000 h', text: 'Efficient LEDs that last for decades.' }),
            ],
            { styles: { gap: '32px' }, advanced: { padding: '0' } },
          ),
        ],
        { styles: { gap: '40px' }, advanced: { cssId: 'benefits', padding: pad('88px 24px 88px 24px', '56px 20px 56px 20px') } },
      ),
      box({ htmlTag: 'section', boxedWidth: '960px' }, [el('video', { url: '', title: 'Lumi product film' })], { advanced: { padding: pad('0 24px 88px 24px', '0 20px 56px 20px') } }),
      el('testimonials', { title: 'People sleep better with Lumi', style: 'large', items: [{ quote: 'I did not expect a lamp to change my evenings. It genuinely did.', name: 'Rita Okafor', role: 'Early backer', rating: 5 }] }, { styles: { columns: R(1) }, advanced: { cssId: 'reviews' } }),
      el('cta-banner', { title: 'Reserve yours today', text: 'Free shipping and a 60-night trial.', buttonText: 'Pre-order now', secondaryText: '' }),
      el('footer', { logoText: '{{data.product}}', columns: [{ title: 'Product', links: 'Specs | #\nSupport | #' }, { title: 'Company', links: 'About | #\nPress | #' }], copyright: '© 2026 Lumi Labs' }, { styles: { columns: R(2, 2, 2) } }),
    ],
  },
};
