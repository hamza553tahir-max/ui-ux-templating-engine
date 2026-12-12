import { Editable } from '../engine/Editable.jsx';
import { Icon, Img, ButtonLink, SectionHeading, Stars, lines, parseLinks, columnsControl, gapControl, mediaUrl } from './shared.jsx';
import { ICON_NAMES } from './Icon.jsx';

const px = (v) => (typeof v === 'number' ? `${v}px` : v);
const headingControls = (title, subtitle, eyebrow = '') => ({
  eyebrow: { type: 'text', label: 'Eyebrow', defaultValue: eyebrow, group: 'Heading' },
  title: { type: 'text', label: 'Title', defaultValue: title, group: 'Heading' },
  subtitle: { type: 'textarea', label: 'Subtitle', defaultValue: subtitle, group: 'Heading' },
});
const section = (def) => ({ category: 'content', tag: () => 'section', ...def });
const Head = (props) => <SectionHeading {...props} Editable={Editable} />;

/* ------------------------------------ Hero ----------------------------------- */
function Hero({ node, content }) {
  const hasImage = content.layout !== 'centered' && content.layout !== 'background' && mediaUrl(content.image);
  return (
    <div className={`te-hero te-hero--${content.layout} te-hero--align-${content.alignment}`}>
      <div className="te-hero__body">
        {content.badge && <Editable node={node} field="badge" value={content.badge} as="span" className="te-hero__badge" />}
        <Editable node={node} field="title" value={content.title} as={content.titleTag || 'h1'} className="te-hero__title" />
        {content.subtitle && <Editable node={node} field="subtitle" value={content.subtitle} as="p" className="te-hero__subtitle" multiline />}
        <div className="te-hero__actions">
          <ButtonLink text={content.primaryText} url={content.primaryUrl} size="lg" icon={content.primaryIcon} />
          <ButtonLink text={content.secondaryText} url={content.secondaryUrl} size="lg" variant="outline" />
        </div>
        {content.note && <p className="te-hero__note">{content.note}</p>}
      </div>
      {hasImage && (
        <div className="te-hero__media">
          <Img src={content.image} alt={content.imageAlt} eager />
        </div>
      )}
      {content.layout === 'centered' && mediaUrl(content.image) && (
        <div className="te-hero__showcase">
          <Img src={content.image} alt={content.imageAlt} eager />
        </div>
      )}
    </div>
  );
}

export const hero = section({
  id: 'hero',
  name: 'Hero Section',
  icon: 'Sparkles',
  description: 'Large intro with headline, text, buttons and image.',
  aliases: ['HeroSection', 'Hero'],
  component: Hero,
  inline: ['title', 'subtitle', 'badge'],
  controls: {
    content: {
      badge: { type: 'text', label: 'Badge', defaultValue: 'New release' },
      title: { type: 'textarea', label: 'Title', rows: 2, defaultValue: 'Build Something Amazing' },
      titleTag: { type: 'select', label: 'Title tag', options: ['h1', 'h2'], defaultValue: 'h1' },
      subtitle: { type: 'textarea', label: 'Subtitle', defaultValue: 'Modern solutions for modern businesses. Launch faster with reusable templates and a visual builder.' },
      primaryText: { type: 'text', label: 'Primary button', defaultValue: 'Get started', group: 'Buttons' },
      primaryUrl: { type: 'url', label: 'Primary URL', defaultValue: '#', group: 'Buttons' },
      primaryIcon: { type: 'icon', label: 'Primary icon', options: ['', ...ICON_NAMES], defaultValue: 'ArrowRight', group: 'Buttons' },
      secondaryText: { type: 'text', label: 'Secondary button', defaultValue: 'Learn more', group: 'Buttons' },
      secondaryUrl: { type: 'url', label: 'Secondary URL', defaultValue: '#', group: 'Buttons' },
      note: { type: 'text', label: 'Note under buttons', defaultValue: '' },
      image: { type: 'media', label: 'Image', defaultValue: { url: '/media/dashboard-mockup.svg' }, group: 'Media' },
      imageAlt: { type: 'text', label: 'Image alt text', defaultValue: 'Product screenshot', group: 'Media' },
      layout: { type: 'select', label: 'Layout', options: ['split', 'split-reverse', 'centered', 'background'], defaultValue: 'split' },
      alignment: { type: 'select', label: 'Text alignment', options: ['left', 'center'], defaultValue: 'left' },
    },
    style: {
      minHeight: { type: 'dimension', label: 'Min height', responsive: true, units: ['px', 'vh'], css: { selector: '& .te-hero', property: 'min-height', format: px } },
      titleSize: { type: 'dimension', label: 'Title size', responsive: true, units: ['px', 'rem'], css: { selector: '& .te-hero__title', property: 'font-size', format: px } },
      titleColor: { type: 'color', label: 'Title color', css: { selector: '& .te-hero__title', property: 'color' } },
      subtitleColor: { type: 'color', label: 'Subtitle color', css: { selector: '& .te-hero__subtitle', property: 'color' } },
      contentWidth: { type: 'dimension', label: 'Content max width', units: ['px'], defaultValue: '1200px', css: { selector: '& .te-hero', property: 'max-width', format: px } },
    },
  },
  defaults: { advanced: { padding: { desktop: '96px 24px 96px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* --------------------------------- Feature grid ------------------------------ */
function FeatureGrid({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className={`te-grid te-features te-features--${content.cardStyle}`}>
        {(content.items || []).map((item, i) => (
          <article key={i} className="te-feature">
            <span className="te-feature__icon">
              <Icon name={item.icon || 'Sparkles'} size={22} />
            </span>
            <div>
              <Editable node={node} field={`items.${i}.title`} value={item.title} as="h3" className="te-feature__title" />
              <Editable node={node} field={`items.${i}.text`} value={item.text} as="p" className="te-feature__text" multiline />
              {item.link && (
                <a className="te-link" href={item.link}>
                  Learn more <Icon name="ArrowRight" size={14} />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export const featureGrid = section({
  id: 'feature-grid',
  name: 'Feature Grid',
  icon: 'LayoutGrid',
  description: 'Grid of features with icons.',
  aliases: ['FeatureGrid', 'Features'],
  component: FeatureGrid,
  controls: {
    content: {
      ...headingControls('Everything you need', 'Powerful building blocks that work together, so you can focus on what matters.', 'Features'),
      items: {
        type: 'repeater',
        label: 'Features',
        itemLabel: 'title',
        fields: { icon: { type: 'icon', label: 'Icon', options: ICON_NAMES }, title: { type: 'text', label: 'Title' }, text: { type: 'textarea', label: 'Text' }, link: { type: 'url', label: 'Link' } },
        defaultValue: [
          { icon: 'Zap', title: 'Lightning fast', text: 'Optimized output and lazy-loaded media keep every page quick.' },
          { icon: 'ShieldCheck', title: 'Secure by default', text: 'Static, script-free pages with accessible, semantic markup.' },
          { icon: 'Paintbrush', title: 'Fully themeable', text: 'Design tokens and themes keep every page on brand.' },
          { icon: 'Smartphone', title: 'Responsive', text: 'Per-device settings for layout, spacing and typography.' },
          { icon: 'Layers', title: 'Reusable blocks', text: 'Save sections once and reuse them across pages.' },
          { icon: 'Rocket', title: 'One-click publish', text: 'Preview drafts and publish when you are ready.' },
        ],
      },
      cardStyle: { type: 'select', label: 'Card style', options: ['card', 'plain', 'bordered', 'icon-left'], defaultValue: 'card' },
    },
    style: {
      columns: columnsControl(3, 2, 1),
      gap: gapControl('24px'),
      iconColor: { type: 'color', label: 'Icon color', css: { selector: '& .te-feature__icon', property: 'color' } },
      iconBg: { type: 'color', label: 'Icon background', css: { selector: '& .te-feature__icon', property: 'background-color' } },
      cardBg: { type: 'color', label: 'Card background', css: { selector: '& .te-feature', property: 'background-color' } },
    },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* --------------------------------- Testimonials ------------------------------ */
function Testimonials({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className={`te-grid te-testimonials te-testimonials--${content.style}`}>
        {(content.items || []).map((t, i) => (
          <figure key={i} className="te-testimonial">
            {content.showRating && <Stars rating={t.rating ?? 5} />}
            <blockquote>
              <Editable node={node} field={`items.${i}.quote`} value={t.quote} as="p" multiline />
            </blockquote>
            <figcaption>
              {mediaUrl(t.avatar) ? <Img src={t.avatar} alt="" className="te-avatar" /> : <span className="te-avatar te-avatar--initials" aria-hidden="true">{(t.name || '?').slice(0, 1)}</span>}
              <span>
                <strong>{t.name}</strong>
                <small>{t.role}</small>
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}

export const testimonials = section({
  id: 'testimonials',
  name: 'Testimonials',
  icon: 'MessageSquare',
  description: 'Customer quotes with names and ratings.',
  aliases: ['Testimonials'],
  component: Testimonials,
  controls: {
    content: {
      ...headingControls('Loved by teams everywhere', '', 'Testimonials'),
      items: {
        type: 'repeater',
        label: 'Testimonials',
        itemLabel: 'name',
        fields: { quote: { type: 'textarea', label: 'Quote' }, name: { type: 'text', label: 'Name' }, role: { type: 'text', label: 'Role' }, avatar: { type: 'media', label: 'Avatar' }, rating: { type: 'number', label: 'Rating (1–5)', min: 1, max: 5 } },
        defaultValue: [
          { quote: 'We rebuilt our marketing site in a week. The visual builder made it painless for the whole team.', name: 'Maya Chen', role: 'VP Marketing, Northwind', rating: 5 },
          { quote: 'Design tokens and themes mean every page stays on brand without us policing it.', name: 'Daniel Ortiz', role: 'Design Lead, Globex', rating: 5 },
          { quote: 'Publishing is instant and the output is clean, fast HTML. Our Lighthouse scores went up.', name: 'Priya Patel', role: 'Engineering Manager, Initech', rating: 5 },
        ],
      },
      style: { type: 'select', label: 'Style', options: ['cards', 'minimal', 'large'], defaultValue: 'cards' },
      showRating: { type: 'toggle', label: 'Show rating', defaultValue: true },
    },
    style: { columns: columnsControl(3, 1, 1), gap: gapControl('24px') },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* ------------------------------------ Stats ---------------------------------- */
function Stats({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <dl className={`te-grid te-stats ${content.dividers ? 'te-stats--dividers' : ''}`}>
        {(content.items || []).map((s, i) => (
          <div key={i} className="te-stat">
            <dt className="te-stat__label">{s.label}</dt>
            <dd className="te-stat__value">
              {s.prefix}
              {s.value}
              {s.suffix}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export const stats = section({
  id: 'stats',
  name: 'Statistics',
  icon: 'TrendingUp',
  description: 'Key numbers in a row.',
  aliases: ['Stats', 'Statistics'],
  component: Stats,
  controls: {
    content: {
      ...headingControls('', ''),
      items: {
        type: 'repeater',
        label: 'Stats',
        itemLabel: 'label',
        fields: { value: { type: 'text', label: 'Value' }, prefix: { type: 'text', label: 'Prefix' }, suffix: { type: 'text', label: 'Suffix' }, label: { type: 'text', label: 'Label' } },
        defaultValue: [
          { value: '12', suffix: 'k+', label: 'Customers' },
          { value: '99.9', suffix: '%', label: 'Uptime' },
          { value: '4.9', suffix: '/5', label: 'Average rating' },
          { value: '35', suffix: '+', label: 'Countries' },
        ],
      },
      dividers: { type: 'toggle', label: 'Dividers', defaultValue: true },
    },
    style: {
      columns: columnsControl(4, 2, 2),
      gap: gapControl('24px'),
      valueColor: { type: 'color', label: 'Value color', css: { selector: '& .te-stat__value', property: 'color' } },
      valueSize: { type: 'dimension', label: 'Value size', responsive: true, units: ['px', 'rem'], css: { selector: '& .te-stat__value', property: 'font-size', format: px } },
    },
  },
  defaults: { advanced: { padding: '56px 24px 56px 24px' } },
});

/* ----------------------------------- Pricing --------------------------------- */
function Pricing({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className="te-grid te-pricing">
        {(content.plans || []).map((plan, i) => (
          <article key={i} className={`te-plan ${plan.highlighted ? 'te-plan--featured' : ''}`}>
            {plan.badge && <span className="te-plan__badge">{plan.badge}</span>}
            <h3 className="te-plan__name">{plan.name}</h3>
            <p className="te-plan__desc">{plan.description}</p>
            <p className="te-plan__price">
              <span className="te-plan__amount">
                {content.currency}
                {plan.price}
              </span>
              {plan.period && <span className="te-plan__period">/{plan.period}</span>}
            </p>
            <ButtonLink text={plan.ctaText} url={plan.ctaUrl} variant={plan.highlighted ? 'primary' : 'outline'} className="te-btn--block" />
            <ul className="te-plan__features">
              {lines(plan.features).map((f) => (
                <li key={f}>
                  <Icon name="Check" size={16} /> {f}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </div>
  );
}

export const pricing = section({
  id: 'pricing',
  name: 'Pricing Table',
  icon: 'CreditCard',
  description: 'Plans with prices and features.',
  aliases: ['Pricing', 'PricingTable'],
  component: Pricing,
  controls: {
    content: {
      ...headingControls('Simple, transparent pricing', 'Start free. Upgrade when you grow.', 'Pricing'),
      currency: { type: 'text', label: 'Currency symbol', defaultValue: '$' },
      plans: {
        type: 'repeater',
        label: 'Plans',
        itemLabel: 'name',
        fields: {
          name: { type: 'text', label: 'Name' },
          price: { type: 'text', label: 'Price' },
          period: { type: 'text', label: 'Period' },
          description: { type: 'text', label: 'Description' },
          features: { type: 'textarea', label: 'Features (one per line)' },
          ctaText: { type: 'text', label: 'Button text' },
          ctaUrl: { type: 'url', label: 'Button URL' },
          badge: { type: 'text', label: 'Badge' },
          highlighted: { type: 'toggle', label: 'Highlight' },
        },
        defaultValue: [
          { name: 'Starter', price: '0', period: 'mo', description: 'For personal projects.', features: '3 pages\nCommunity templates\nBasic analytics', ctaText: 'Start free', ctaUrl: '#' },
          { name: 'Pro', price: '29', period: 'mo', description: 'For growing teams.', features: 'Unlimited pages\nAll templates\nGlobal styles\nPriority support', ctaText: 'Start trial', ctaUrl: '#', highlighted: true, badge: 'Most popular' },
          { name: 'Enterprise', price: '99', period: 'mo', description: 'For large organizations.', features: 'Everything in Pro\nSSO and roles\nDedicated success manager\nSLA', ctaText: 'Contact sales', ctaUrl: '#' },
        ],
      },
    },
    style: {
      columns: columnsControl(3, 1, 1),
      gap: gapControl('24px'),
      featuredColor: { type: 'color', label: 'Featured accent', css: { selector: '& .te-plan--featured', property: '--te-plan-accent' } },
    },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* ------------------------------------- FAQ ----------------------------------- */
function Faq({ node, content }) {
  return (
    <div className="te-section te-section--narrow">
      <Head node={node} content={content} />
      <div className={`te-accordion te-accordion--${content.style}`}>
        {(content.items || []).map((item, i) => (
          <details key={i} open={content.openFirst && i === 0} name={content.exclusive ? `faq-${node.id}` : undefined}>
            <summary>
              <span>{item.question}</span>
              <Icon name="Plus" size={18} className="te-accordion__icon" />
            </summary>
            <div className="te-accordion__body">
              <Editable node={node} field={`items.${i}.answer`} value={item.answer} as="p" multiline />
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

export const faq = section({
  id: 'faq',
  name: 'FAQ',
  icon: 'Help',
  description: 'Questions and answers that expand.',
  aliases: ['FAQ', 'Faq'],
  component: Faq,
  controls: {
    content: {
      ...headingControls('Frequently asked questions', 'Everything you need to know before you start.'),
      items: {
        type: 'repeater',
        label: 'Questions',
        itemLabel: 'question',
        fields: { question: { type: 'text', label: 'Question' }, answer: { type: 'textarea', label: 'Answer' } },
        defaultValue: [
          { question: 'Can I use my own domain?', answer: 'Yes. Export the published HTML or connect a custom domain on paid plans.' },
          { question: 'Do I need to know how to code?', answer: 'No. Everything is visual, but developers can register custom widgets and themes.' },
          { question: 'Is there a free plan?', answer: 'Yes, the Starter plan is free forever for personal projects.' },
          { question: 'Can I cancel anytime?', answer: 'Of course. There are no long-term contracts.' },
        ],
      },
      style: { type: 'select', label: 'Style', options: ['bordered', 'separated', 'plain'], defaultValue: 'bordered' },
      openFirst: { type: 'toggle', label: 'Open first item', defaultValue: true },
      exclusive: { type: 'toggle', label: 'Only one open at a time', defaultValue: true },
    },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* ---------------------------------- Blog cards ------------------------------- */
function BlogCards({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className="te-grid te-posts">
        {(content.posts || []).map((post, i) => (
          <article key={i} className="te-post">
            <a href={post.url || '#'} className="te-post__media" tabIndex={-1} aria-hidden="true">
              <Img src={post.image} alt="" />
            </a>
            <div className="te-post__body">
              <p className="te-post__meta">
                {post.category && <span className="te-badge te-badge--primary">{post.category}</span>}
                <time>{post.date}</time>
              </p>
              <h3 className="te-post__title">
                <a href={post.url || '#'}>{post.title}</a>
              </h3>
              <p className="te-post__excerpt">{post.excerpt}</p>
              {post.author && <p className="te-post__author">By {post.author}</p>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export const blogCards = section({
  id: 'blog-cards',
  name: 'Blog Cards',
  icon: 'Newspaper',
  description: 'Article previews with images.',
  aliases: ['BlogCards', 'Posts'],
  component: BlogCards,
  controls: {
    content: {
      ...headingControls('From the blog', 'Ideas, guides and product news.'),
      posts: {
        type: 'repeater',
        label: 'Posts',
        itemLabel: 'title',
        fields: {
          image: { type: 'media', label: 'Image' },
          category: { type: 'text', label: 'Category' },
          title: { type: 'text', label: 'Title' },
          excerpt: { type: 'textarea', label: 'Excerpt' },
          date: { type: 'text', label: 'Date' },
          author: { type: 'text', label: 'Author' },
          url: { type: 'url', label: 'URL' },
        },
        defaultValue: [
          { image: '/media/abstract-2.svg', category: 'Guides', title: 'Designing with tokens', excerpt: 'How a small set of tokens keeps a large site consistent.', date: 'Nov 12, 2026', author: 'Alex Kim', url: '#' },
          { image: '/media/abstract-3.svg', category: 'Product', title: 'Responsive editing, explained', excerpt: 'Set layouts per device without duplicating content.', date: 'Oct 28, 2026', author: 'Sam Lee', url: '#' },
          { image: '/media/abstract-4.svg', category: 'Engineering', title: 'Shipping static HTML', excerpt: 'Why our published pages need zero JavaScript.', date: 'Oct 3, 2026', author: 'Rae Fox', url: '#' },
        ],
      },
    },
    style: { columns: columnsControl(3, 2, 1), gap: gapControl('24px') },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* ------------------------------------ Team ----------------------------------- */
function Team({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className={`te-grid te-team te-team--${content.shape}`}>
        {(content.members || []).map((m, i) => (
          <article key={i} className="te-member">
            <Img src={m.photo} alt={m.name} className="te-member__photo" />
            <h3 className="te-member__name">{m.name}</h3>
            <p className="te-member__role">{m.role}</p>
            {m.bio && <p className="te-member__bio">{m.bio}</p>}
          </article>
        ))}
      </div>
    </div>
  );
}

export const team = section({
  id: 'team',
  name: 'Team',
  icon: 'Users',
  description: 'People with photos and roles.',
  aliases: ['Team', 'TeamSection'],
  component: Team,
  controls: {
    content: {
      ...headingControls('Meet the team', 'The people behind the product.'),
      members: {
        type: 'repeater',
        label: 'Members',
        itemLabel: 'name',
        fields: { photo: { type: 'media', label: 'Photo' }, name: { type: 'text', label: 'Name' }, role: { type: 'text', label: 'Role' }, bio: { type: 'textarea', label: 'Bio' } },
        defaultValue: [
          { photo: '/media/avatar-1.svg', name: 'Ava Thompson', role: 'Founder & CEO' },
          { photo: '/media/avatar-2.svg', name: 'Leo Martins', role: 'Head of Design' },
          { photo: '/media/avatar-3.svg', name: 'Nora Ali', role: 'Lead Engineer' },
          { photo: '/media/avatar-4.svg', name: 'Sam Rivera', role: 'Customer Success' },
        ],
      },
      shape: { type: 'select', label: 'Photo shape', options: ['rounded', 'circle', 'square'], defaultValue: 'rounded' },
    },
    style: { columns: columnsControl(4, 2, 1), gap: gapControl('24px') },
  },
  defaults: { advanced: { padding: { desktop: '88px 24px 88px 24px', mobile: '56px 20px 56px 20px' } } },
});

/* ---------------------------------- CTA banner ------------------------------- */
function CtaBanner({ node, content }) {
  return (
    <div className={`te-cta te-cta--${content.layout}`}>
      <div>
        <Editable node={node} field="title" value={content.title} as="h2" className="te-cta__title" />
        {content.text && <Editable node={node} field="text" value={content.text} as="p" className="te-cta__text" multiline />}
      </div>
      <div className="te-cta__actions">
        <ButtonLink text={content.buttonText} url={content.buttonUrl} size="lg" variant={content.buttonVariant} />
        <ButtonLink text={content.secondaryText} url={content.secondaryUrl} size="lg" variant="ghost" />
      </div>
    </div>
  );
}

export const ctaBanner = section({
  id: 'cta-banner',
  name: 'Call to Action',
  icon: 'Megaphone',
  description: 'Banner with headline and buttons.',
  aliases: ['CTA', 'CtaBanner'],
  component: CtaBanner,
  controls: {
    content: {
      title: { type: 'text', label: 'Title', defaultValue: 'Ready to get started?' },
      text: { type: 'textarea', label: 'Text', defaultValue: 'Create your first page in minutes. No credit card required.' },
      buttonText: { type: 'text', label: 'Button text', defaultValue: 'Start building' },
      buttonUrl: { type: 'url', label: 'Button URL', defaultValue: '#' },
      buttonVariant: { type: 'select', label: 'Button variant', options: ['primary', 'secondary', 'outline'], defaultValue: 'secondary' },
      secondaryText: { type: 'text', label: 'Secondary text', defaultValue: 'Talk to sales' },
      secondaryUrl: { type: 'url', label: 'Secondary URL', defaultValue: '#' },
      layout: { type: 'select', label: 'Layout', options: ['inline', 'stacked'], defaultValue: 'inline' },
    },
    style: {
      boxedWidth: { type: 'dimension', label: 'Max width', units: ['px'], defaultValue: '1200px', css: { selector: '& .te-cta', property: 'max-width', format: px } },
    },
  },
  defaults: {
    styles: { bgType: 'gradient', gradientFrom: 'var(--te-color-primary)', gradientTo: 'var(--te-color-accent)', gradientAngle: 120, color: '#ffffff' },
    advanced: { padding: { desktop: '72px 24px 72px 24px', mobile: '48px 20px 48px 20px' } },
  },
});

/* ---------------------------------- Product grid ----------------------------- */
function ProductGrid({ node, content }) {
  return (
    <div className="te-section">
      <Head node={node} content={content} />
      <div className="te-grid te-products">
        {(content.products || []).map((p, i) => (
          <article key={i} className="te-product">
            <a href={p.url || '#'} className="te-product__media">
              <Img src={p.image} alt={p.name} />
              {p.badge && <span className="te-product__badge">{p.badge}</span>}
            </a>
            <div className="te-product__body">
              <h3 className="te-product__name">
                <a href={p.url || '#'}>{p.name}</a>
              </h3>
              {p.rating ? <Stars rating={p.rating} /> : null}
              <p className="te-product__price">
                <span>
                  {content.currency}
                  {p.price}
                </span>
                {p.oldPrice && (
                  <s>
                    {content.currency}
                    {p.oldPrice}
                  </s>
                )}
              </p>
            </div>
            {content.buttonText && (
              <a href={p.url || '#'} className="te-btn te-btn--outline te-btn--sm te-btn--block">
                <Icon name="ShoppingBag" size={16} /> {content.buttonText}
              </a>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}

export const productGrid = section({
  id: 'product-grid',
  name: 'Product Grid',
  icon: 'ShoppingBag',
  description: 'Products with prices, badges and ratings.',
  aliases: ['ProductGrid', 'Products'],
  component: ProductGrid,
  controls: {
    content: {
      ...headingControls('Best sellers', ''),
      currency: { type: 'text', label: 'Currency symbol', defaultValue: '$' },
      buttonText: { type: 'text', label: 'Button text', defaultValue: 'Add to cart' },
      products: {
        type: 'repeater',
        label: 'Products',
        itemLabel: 'name',
        fields: {
          image: { type: 'media', label: 'Image' },
          name: { type: 'text', label: 'Name' },
          price: { type: 'text', label: 'Price' },
          oldPrice: { type: 'text', label: 'Old price' },
          badge: { type: 'text', label: 'Badge' },
          rating: { type: 'number', label: 'Rating', min: 0, max: 5 },
          url: { type: 'url', label: 'URL' },
        },
        defaultValue: [
          { image: '/media/product-1.svg', name: 'Everyday Tote', price: '89', badge: 'New', rating: 5, url: '#' },
          { image: '/media/product-2.svg', name: 'Ceramic Pour-Over', price: '42', oldPrice: '56', badge: 'Sale', rating: 4, url: '#' },
          { image: '/media/product-3.svg', name: 'Wool Throw Blanket', price: '120', rating: 5, url: '#' },
          { image: '/media/product-4.svg', name: 'Desk Lamp No. 2', price: '149', rating: 4, url: '#' },
        ],
      },
    },
    style: { columns: columnsControl(4, 2, 2), gap: gapControl('24px') },
  },
  defaults: { advanced: { padding: { desktop: '72px 24px 72px 24px', mobile: '48px 16px 48px 16px' } } },
});

/* ----------------------------------- Image box ------------------------------- */
function ImageBox({ node, content }) {
  return (
    <a href={content.url || '#'} className={`te-imagebox te-imagebox--${content.style}`} style={{ aspectRatio: content.style === 'overlay' ? content.aspectRatio : undefined }}>
      <Img src={content.image} alt="" />
      <span className="te-imagebox__body">
        <Editable node={node} field="title" value={content.title} as="strong" className="te-imagebox__title" />
        {content.text && <span className="te-imagebox__text">{content.text}</span>}
      </span>
    </a>
  );
}

export const imageBox = {
  id: 'image-box',
  name: 'Image Box',
  category: 'content',
  icon: 'Image',
  description: 'Image with a title, as a link card.',
  component: ImageBox,
  controls: {
    content: {
      image: { type: 'media', label: 'Image', defaultValue: { url: '/media/abstract-5.svg' } },
      title: { type: 'text', label: 'Title', defaultValue: 'Collection' },
      text: { type: 'text', label: 'Text', defaultValue: 'Shop now' },
      url: { type: 'url', label: 'Link', defaultValue: '#' },
      style: { type: 'select', label: 'Style', options: ['overlay', 'below'], defaultValue: 'overlay' },
      aspectRatio: { type: 'select', label: 'Aspect ratio', options: ['4 / 5', '1 / 1', '4 / 3', '16 / 9'], defaultValue: '4 / 5' },
    },
  },
};

function IconBox({ node, content }) {
  return (
    <div className={`te-iconbox te-iconbox--${content.layout}`}>
      <span className="te-feature__icon">
        <Icon name={content.icon} size={24} />
      </span>
      <div>
        <Editable node={node} field="title" value={content.title} as="h3" className="te-feature__title" />
        <Editable node={node} field="text" value={content.text} as="p" className="te-feature__text" multiline />
      </div>
    </div>
  );
}

export const iconBox = {
  id: 'icon-box',
  name: 'Icon Box',
  category: 'content',
  icon: 'Box',
  description: 'Icon with a title and text.',
  component: IconBox,
  controls: {
    content: {
      icon: { type: 'icon', label: 'Icon', options: ICON_NAMES, defaultValue: 'Zap' },
      title: { type: 'text', label: 'Title', defaultValue: 'Feature title' },
      text: { type: 'textarea', label: 'Text', defaultValue: 'Describe the feature in one or two short sentences.' },
      layout: { type: 'select', label: 'Layout', options: ['top', 'left'], defaultValue: 'top' },
    },
    style: {
      iconColor: { type: 'color', label: 'Icon color', css: { selector: '& .te-feature__icon', property: 'color' } },
      iconBg: { type: 'color', label: 'Icon background', css: { selector: '& .te-feature__icon', property: 'background-color' } },
    },
  },
};

function Announcement({ node, content }) {
  return (
    <p className="te-announce">
      <Editable node={node} field="text" value={content.text} />
      {content.linkText && (
        <a href={content.url || '#'}>
          {content.linkText} <Icon name="ArrowRight" size={14} />
        </a>
      )}
    </p>
  );
}

export const announcementBar = {
  id: 'announcement-bar',
  name: 'Announcement Bar',
  category: 'content',
  icon: 'Megaphone',
  description: 'Thin bar for news or promotions.',
  component: Announcement,
  allowedParents: ['root', 'container'],
  controls: {
    content: {
      text: { type: 'text', label: 'Text', defaultValue: 'Free shipping on orders over $75' },
      linkText: { type: 'text', label: 'Link text', defaultValue: 'Shop now' },
      url: { type: 'url', label: 'URL', defaultValue: '#' },
    },
  },
  defaults: { styles: { bgType: 'color', bgColor: 'var(--te-color-heading)', color: 'var(--te-color-background)' } },
};

/* ------------------------------------ Footer --------------------------------- */
function Footer({ node, content }) {
  return (
    <div className="te-footer">
      <div className="te-footer__top">
        <div className="te-footer__brand">
          <span className="te-footer__logo">
            <span className="te-navbar__mark" aria-hidden="true" />
            <Editable node={node} field="logoText" value={content.logoText} />
          </span>
          {content.description && <p>{content.description}</p>}
        </div>
        <div className="te-grid te-footer__cols">
          {(content.columns || []).map((col, i) => (
            <nav key={i} aria-label={col.title}>
              <p className="te-footer__title">{col.title}</p>
              <ul>
                {parseLinks(col.links).map((l, j) => (
                  <li key={j}>
                    <a href={l.url}>{l.label}</a>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
      </div>
      <div className="te-footer__bottom">
        <small>{content.copyright}</small>
        {content.bottomLinks && (
          <ul>
            {parseLinks(content.bottomLinks).map((l, j) => (
              <li key={j}>
                <a href={l.url}>{l.label}</a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export const footer = {
  id: 'footer',
  name: 'Footer',
  category: 'navigation',
  icon: 'PanelBottom',
  description: 'Site footer with link columns.',
  aliases: ['Footer'],
  component: Footer,
  tag: () => 'footer',
  allowedParents: ['root'],
  controls: {
    content: {
      logoText: { type: 'text', label: 'Logo text', defaultValue: 'Brand' },
      description: { type: 'textarea', label: 'Description', defaultValue: 'Modern websites from reusable templates, components and design tokens.' },
      columns: {
        type: 'repeater',
        label: 'Columns',
        itemLabel: 'title',
        fields: { title: { type: 'text', label: 'Title' }, links: { type: 'textarea', label: 'Links ("Label | url" per line)' } },
        defaultValue: [
          { title: 'Product', links: 'Features | #\nPricing | #\nTemplates | #' },
          { title: 'Company', links: 'About | #\nCareers | #\nContact | #' },
          { title: 'Resources', links: 'Docs | #\nBlog | #\nSupport | #' },
        ],
      },
      copyright: { type: 'text', label: 'Copyright', defaultValue: '© 2026 Brand Inc. All rights reserved.' },
      bottomLinks: { type: 'textarea', label: 'Bottom links', defaultValue: 'Privacy | #\nTerms | #' },
    },
    style: { columns: columnsControl(3, 3, 2, '& .te-footer__cols') },
  },
  defaults: {
    styles: { bgType: 'color', bgColor: 'var(--te-color-surface)' },
    advanced: { padding: { desktop: '64px 24px 32px 24px', mobile: '48px 20px 24px 20px' } },
  },
  docs: 'Footers can only be placed at the page root.',
};

export default [hero, featureGrid, testimonials, stats, pricing, faq, blogCards, team, ctaBanner, productGrid, imageBox, iconBox, announcementBar, footer];
