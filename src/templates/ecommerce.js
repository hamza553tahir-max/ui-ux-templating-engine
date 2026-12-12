import { el, box, R, pad } from './helpers.js';

const category = (title, image) => el('image-box', { title, text: 'Shop now →', image: { url: image }, aspectRatio: '4 / 5' });
const perk = (icon, title, text) => el('icon-box', { icon, title, text, layout: 'left' }, { styles: { iconBg: 'transparent', iconColor: 'var(--te-color-heading)' } });

export default {
  id: 'ecommerce-store',
  name: 'E-commerce Website',
  category: 'ecommerce',
  description: 'Storefront with announcement bar, full-bleed hero, categories, products, promo and newsletter.',
  version: 1,
  theme: 'minimal',
  tokens: { colors: { accent: '#c2410c' } },
  tags: ['shop', 'store', 'retail'],
  page: {
    data: { storeName: 'MAISON' },
    settings: { seo: { title: 'MAISON · Considered goods for everyday living', description: 'Home goods and accessories, designed to last.' } },
    elements: [
      el('announcement-bar', { text: 'Free shipping on orders over $75 · 30-day returns', linkText: 'Learn more' }),
      el('navbar', {
        logoText: '{{data.storeName}}',
        links: [
          { label: 'New in', url: '#' },
          { label: 'Living', url: '#' },
          { label: 'Kitchen', url: '#' },
          { label: 'Accessories', url: '#' },
          { label: 'Sale', url: '#' },
        ],
        secondaryText: 'Account',
        ctaText: 'Cart (2)',
      }),
      el(
        'hero',
        {
          badge: '',
          title: 'The Winter Edit',
          subtitle: 'Warm textures, quiet colors and pieces made to be used every day.',
          primaryText: 'Shop the collection',
          primaryIcon: '',
          secondaryText: 'View lookbook',
          layout: 'background',
          image: '',
        },
        {
          styles: {
            bgType: 'image',
            bgImage: { url: '/media/abstract-6.svg' },
            bgOverlay: 'rgba(0,0,0,0.35)',
            bgSize: 'cover',
            bgPosition: 'center center',
            color: '#ffffff',
            titleColor: '#ffffff',
            subtitleColor: 'rgba(255,255,255,0.88)',
            titleSize: R('80px', '60px', '44px'),
            minHeight: R('620px', '520px', '460px'),
          },
          advanced: { tokenOverrides: { colors: { heading: '#ffffff' } } },
        },
      ),
      box(
        { layout: 'grid', columns: R(4, 2, 2), htmlTag: 'section' },
        [category('Living', '/media/abstract-3.svg'), category('Kitchen', '/media/abstract-5.svg'), category('Textiles', '/media/abstract-2.svg'), category('Lighting', '/media/abstract-8.svg')],
        { styles: { gap: R('20px', undefined, '12px') }, advanced: { padding: pad('64px 24px 24px 24px', '40px 16px 16px 16px') } },
      ),
      el('product-grid', { title: 'Best sellers' }, { styles: { columns: R(4, 2, 2) } }),
      box(
        { direction: R('row', undefined, 'column'), align: 'center', contentWidth: 'full', htmlTag: 'section' },
        [
          el('image', { image: { url: '/media/product-3.svg' }, alt: 'Folded wool throw blanket', aspectRatio: '1 / 1' }, { advanced: { width: R('50%', undefined, '100%') } }),
          box(
            { contentWidth: 'full', align: 'flex-start' },
            [
              el('text', { text: 'LIMITED RELEASE' }, { styles: { letterSpacing: '0.18em', fontSize: '12px', fontWeight: '600', color: 'var(--te-color-accent)' } }),
              el('heading', { text: 'Merino throws, woven in Portugal', htmlTag: 'h2' }),
              el('text', { text: 'Each throw is woven on vintage looms from responsibly sourced merino. Soft from the first use, and better with every wash.' }, { styles: { color: 'var(--te-color-text-muted)' } }),
              el('button', { text: 'Shop throws', url: '#', size: 'lg' }),
            ],
            { advanced: { width: R('50%', undefined, '100%'), padding: pad('48px 64px 48px 64px', '32px 20px 32px 20px') }, styles: { gap: '20px' } },
          ),
        ],
        { styles: { gap: '0', bgType: 'color', bgColor: 'var(--te-color-surface)' }, advanced: { padding: '0 0 0 0', margin: pad('48px 0 0 0', '24px 0 0 0') } },
      ),
      box(
        { layout: 'grid', columns: R(4, 2, 1), htmlTag: 'section' },
        [perk('Truck', 'Free shipping', 'On every order over $75.'), perk('RefreshCw', '30-day returns', 'Easy, free returns.'), perk('ShieldCheck', 'Secure checkout', 'Encrypted payments.'), perk('Headphones', 'Real support', 'Humans, 7 days a week.')],
        { styles: { gap: '24px' }, advanced: { padding: pad('56px 24px 56px 24px', '40px 20px 40px 20px') } },
      ),
      box(
        { align: 'center', htmlTag: 'section', boxedWidth: '560px' },
        [
          el('heading', { text: 'Join the list', htmlTag: 'h2' }, { styles: { textAlign: 'center' } }),
          el('text', { text: 'New arrivals, restocks and 10% off your first order.' }, { styles: { textAlign: 'center', color: 'var(--te-color-text-muted)' } }),
          el(
            'form',
            { formName: 'Newsletter', submitText: 'Subscribe', submitFull: true },
            { styles: { columns: R(1) }, advanced: { width: '100%' }, children: [el('text-input', { label: 'Email address', name: 'email', inputType: 'email', required: true, placeholder: 'you@example.com', errorMessage: 'Enter a valid email address.' })] },
          ),
        ],
        { styles: { gap: '14px', bgType: 'color', bgColor: 'var(--te-color-surface-alt)' }, advanced: { padding: pad('80px 24px 80px 24px', '56px 20px 56px 20px') } },
      ),
      el('footer', {
        logoText: '{{data.storeName}}',
        description: 'Considered goods for everyday living. Designed in Lisbon.',
        copyright: '© 2026 Maison Goods',
        columns: [
          { title: 'Shop', links: 'New in | #\nBest sellers | #\nGift cards | #' },
          { title: 'Help', links: 'Shipping | #\nReturns | #\nContact | #' },
          { title: 'About', links: 'Our story | #\nMaterials | #\nJournal | #' },
        ],
      }),
    ],
  },
};
