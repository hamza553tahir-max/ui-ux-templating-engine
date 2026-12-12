import { el, box, R, pad } from './helpers.js';

const sectionPad = pad('120px 24px 120px 24px', '72px 20px 72px 20px');
const project = (title, text, image, offset) =>
  el('image-box', { title, text, image: { url: image }, aspectRatio: '4 / 5' }, { advanced: offset ? { margin: R('96px 0 0 0', undefined, '0 0 0 0') } : undefined, styles: { borderRadius: '2px' } });

export default {
  id: 'portfolio-agency',
  name: 'Portfolio / Agency Website',
  category: 'portfolio',
  description: 'Editorial dark design with oversized type, staggered project grid, services and contact.',
  version: 1,
  theme: 'luxury',
  tags: ['portfolio', 'agency', 'studio'],
  page: {
    data: { studio: 'Atelier Nord' },
    settings: { seo: { title: 'Atelier Nord · Brand & digital studio', description: 'Independent design studio crafting brands and digital products.' } },
    elements: [
      el(
        'navbar',
        {
          logoText: '{{data.studio}}',
          transparent: true,
          links: [
            { label: 'Work', url: '#work' },
            { label: 'Services', url: '#services' },
            { label: 'Studio', url: '#studio' },
            { label: 'Contact', url: '#contact' },
          ],
          ctaText: 'Start a project',
          ctaUrl: '#contact',
        },
        { advanced: { tokenOverrides: { colors: { background: 'transparent' } } } },
      ),
      box(
        { htmlTag: 'section', boxedWidth: '1280px' },
        [
          el('text', { text: 'INDEPENDENT DESIGN STUDIO — EST. 2014' }, { styles: { letterSpacing: '0.22em', fontSize: '12px', color: 'var(--te-color-primary)' } }),
          el('heading', { text: 'We craft brands\nwith quiet confidence.', htmlTag: 'h1' }, { styles: { fontSize: R('104px', '72px', '46px'), lineHeight: R(1, undefined, 1.05), fontWeight: '400', letterSpacing: '-0.03em' }, advanced: { maxWidth: '1100px' } }),
          box(
            { direction: R('row', undefined, 'column'), justify: 'space-between', align: R('flex-end', undefined, 'flex-start'), contentWidth: 'full' },
            [
              el('text', { text: 'Identity, packaging and digital experiences for companies who value craft over noise. Based in Copenhagen, working worldwide.', lead: true }, { advanced: { maxWidth: '520px' } }),
              el('button', { text: 'View selected work', url: '#work', variant: 'outline', icon: 'ArrowRight', size: 'lg' }),
            ],
            { advanced: { padding: '32px 0 0 0' }, styles: { gap: '24px' } },
          ),
        ],
        { styles: { gap: '28px' }, advanced: { padding: pad('120px 24px 96px 24px', '64px 20px 56px 20px') } },
      ),
      box(
        { direction: R('row', undefined, 'column'), justify: 'space-between', align: R('flex-end', undefined, 'flex-start'), htmlTag: 'section', boxedWidth: '1280px' },
        [el('heading', { text: 'Selected work', htmlTag: 'h2' }, { styles: { fontWeight: '400' } }), el('link', { text: 'All projects', url: '#' })],
        { advanced: { cssId: 'work', padding: pad('48px 24px 0 24px', '32px 20px 0 20px') }, styles: { gap: '12px', borderStyle: 'solid', borderWidth: '1px 0 0 0', borderColor: 'var(--te-color-border)' } },
      ),
      box(
        { layout: 'grid', columns: R(2, 2, 1), boxedWidth: '1280px' },
        [
          project('Halden Coffee', 'Identity · Packaging', '/media/project-1.svg'),
          project('Fjord Hotels', 'Brand · Website', '/media/project-2.svg', true),
          project('Lumen Audio', 'Product · Campaign', '/media/project-3.svg'),
          project('Saga Ceramics', 'E-commerce · Art direction', '/media/project-6.svg', true),
        ],
        { styles: { gap: R('48px', '24px', '20px') }, advanced: { padding: pad('48px 24px 120px 24px', '32px 20px 72px 20px') } },
      ),
      box(
        { direction: R('row', undefined, 'column'), htmlTag: 'section', boxedWidth: '1280px' },
        [
          box(
            { contentWidth: 'full' },
            [el('text', { text: '(01) SERVICES' }, { styles: { letterSpacing: '0.22em', fontSize: '12px', color: 'var(--te-color-primary)' } }), el('heading', { text: 'What we do', htmlTag: 'h2' }, { styles: { fontWeight: '400' } })],
            { advanced: { width: R('35%', undefined, '100%'), padding: '0 0 0 0' } },
          ),
          el(
            'accordion',
            {
              style: 'plain',
              openFirst: true,
              items: [
                { title: 'Brand strategy & identity', content: 'Positioning, naming, visual identity systems and guidelines that scale with you.' },
                { title: 'Packaging & print', content: 'Structural and graphic packaging, editorial design and production management.' },
                { title: 'Websites & digital products', content: 'Design and development of fast, accessible sites and product interfaces.' },
                { title: 'Art direction & campaigns', content: 'Photography, motion and campaign concepts that tell your story.' },
              ],
            },
            { advanced: { width: R('65%', undefined, '100%') }, styles: { fontSize: R('22px', undefined, '18px'), fontFamily: 'var(--te-font-heading)' } },
          ),
        ],
        { styles: { gap: '48px' }, advanced: { cssId: 'services', padding: sectionPad } },
      ),
      el(
        'stats',
        { items: [{ value: '12', label: 'Years' }, { value: '140', suffix: '+', label: 'Projects' }, { value: '28', label: 'Awards' }, { value: '9', label: 'Countries' }], dividers: true },
        { styles: { valueColor: 'var(--te-color-primary)', bgType: 'color', bgColor: 'var(--te-color-surface)' }, advanced: { padding: '72px 24px 72px 24px' } },
      ),
      box(
        { htmlTag: 'section', boxedWidth: '960px', align: 'center' },
        [el('blockquote', { quote: 'Atelier Nord understood our brand better than we did. The result feels inevitable, as if it had always been there.', cite: 'Ingrid Halden — Founder, Halden Coffee', style: 'large' }, { styles: { textAlign: 'center' } })],
        { advanced: { cssId: 'studio', padding: sectionPad } },
      ),
      el('team', { title: 'The studio', subtitle: 'A small team of designers, writers and developers.', shape: 'circle' }, { advanced: { padding: pad('0 24px 120px 24px', '0 20px 72px 20px') } }),
      box(
        { direction: R('row', undefined, 'column'), htmlTag: 'section', boxedWidth: '1280px' },
        [
          box(
            { contentWidth: 'full' },
            [
              el('heading', { text: 'Let’s create something remarkable.', htmlTag: 'h2' }, { styles: { fontSize: R('56px', '44px', '34px'), fontWeight: '400' } }),
              el('text', { text: 'Tell us about your project. We reply within two days.' }, { styles: { color: 'var(--te-color-text-muted)' } }),
              el('link', { text: 'studio@ateliernord.example', url: 'mailto:studio@ateliernord.example' }),
            ],
            { advanced: { width: R('50%', undefined, '100%'), padding: '0 0 0 0' }, styles: { gap: '20px' } },
          ),
          el(
            'form',
            { formName: 'Project enquiry', submitText: 'Send enquiry' },
            {
              advanced: { width: R('50%', undefined, '100%') },
              children: [
                el('text-input', { label: 'Name', name: 'name', required: true }),
                el('text-input', { label: 'Email', name: 'email', inputType: 'email', required: true }),
                el('radio-group', { label: 'Budget', name: 'budget', options: '< $25k\n$25–75k\n$75k+', inline: true }, { styles: { span: R(2, undefined, 1) } }),
                el('textarea', { label: 'Project details', name: 'details' }, { styles: { span: R(2, undefined, 1) } }),
              ],
            },
          ),
        ],
        { styles: { gap: '64px' }, advanced: { cssId: 'contact', padding: sectionPad } },
      ),
      el('footer', {
        logoText: '{{data.studio}}',
        description: 'Brand & digital studio. Copenhagen.',
        copyright: '© 2026 Atelier Nord ApS',
        columns: [
          { title: 'Studio', links: 'Work | #work\nServices | #services\nContact | #contact' },
          { title: 'Follow', links: 'Instagram | #\nBehance | #\nLinkedIn | #' },
        ],
      }, { styles: { columns: R(2, 2, 2) } }),
    ],
  },
};
