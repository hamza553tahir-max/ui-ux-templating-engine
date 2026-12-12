import { Children } from 'react';
import { Editable } from '../engine/Editable.jsx';
import { Icon, Img, ButtonLink, mediaUrl, columnsControl, gapControl } from './shared.jsx';
import { ICON_NAMES } from './Icon.jsx';

const px = (v) => (typeof v === 'number' ? `${v}px` : v);
const iconOptions = ['', ...ICON_NAMES];

/* ---------------------------------- Layout ---------------------------------- */

function Container({ children, content }) {
  const empty = Children.count(children) === 0;
  return (
    <div className={`te-container__inner te-container--${content.contentWidth}`} data-empty={empty || undefined}>
      {children}
    </div>
  );
}

const containerControls = {
  content: {
    layout: { type: 'select', label: 'Layout', options: ['flex', 'grid'], defaultValue: 'flex', css: { selector: '& > .te-container__inner', property: 'display', always: true } },
    direction: {
      type: 'select',
      label: 'Direction',
      responsive: true,
      options: ['column', 'row', 'column-reverse', 'row-reverse'],
      defaultValue: 'column',
      showIf: { layout: 'flex' },
      css: { selector: '& > .te-container__inner', property: 'flex-direction', when: (v) => v.layout !== 'grid' },
    },
    columns: {
      ...columnsControl(3, 2, 1, '& > .te-container__inner'),
      showIf: { layout: 'grid' },
      css: { ...columnsControl(3, 2, 1, '& > .te-container__inner').css, when: (v) => v.layout === 'grid' },
    },
    wrap: { type: 'select', label: 'Wrap', responsive: true, options: ['', 'nowrap', 'wrap'], showIf: { layout: 'flex' }, css: { selector: '& > .te-container__inner', property: 'flex-wrap' } },
    justify: {
      type: 'select',
      label: 'Justify content',
      responsive: true,
      options: ['', 'flex-start', 'center', 'flex-end', 'space-between', 'space-around', 'space-evenly'],
      css: { selector: '& > .te-container__inner', property: 'justify-content' },
    },
    align: {
      type: 'select',
      label: 'Align items',
      responsive: true,
      options: ['', 'stretch', 'flex-start', 'center', 'flex-end', 'baseline'],
      css: { selector: '& > .te-container__inner', property: 'align-items' },
    },
    contentWidth: { type: 'select', label: 'Content width', options: ['boxed', 'full'], defaultValue: 'boxed' },
    boxedWidth: {
      type: 'dimension',
      label: 'Boxed width',
      units: ['px', '%'],
      defaultValue: '1200px',
      showIf: { contentWidth: 'boxed' },
      css: { selector: '& > .te-container__inner', property: 'max-width', format: px, when: (v) => v.contentWidth === 'boxed' },
    },
    htmlTag: { type: 'select', label: 'HTML tag', options: ['div', 'section', 'header', 'footer', 'main', 'aside', 'nav', 'article'], defaultValue: 'div' },
  },
  style: {
    gap: { ...gapControl('20px', '& > .te-container__inner'), label: 'Gap' },
  },
};

export const container = {
  id: 'container',
  name: 'Container',
  category: 'layout',
  icon: 'SquareDashed',
  description: 'Flexbox or grid box that holds other elements.',
  aliases: ['Section', 'Flex', 'Container', 'Box'],
  component: Container,
  tag: (c) => c.htmlTag || 'div',
  allowedChildren: ['*'],
  controls: containerControls,
  defaults: { advanced: { padding: '24px 24px 24px 24px' } },
  docs: 'The building block of every layout. Switch between flex and grid, set direction per device, and nest containers for complex layouts.',
};

export const grid = {
  ...container,
  id: 'grid',
  name: 'Grid',
  icon: 'LayoutGrid',
  description: 'CSS grid container with responsive columns.',
  aliases: ['GridLayout'],
  controls: {
    ...containerControls,
    content: { ...containerControls.content, layout: { ...containerControls.content.layout, defaultValue: 'grid' } },
  },
  docs: 'A container preset to grid layout. Children flow into the configured columns per device.',
};

export const card = {
  ...container,
  id: 'card',
  name: 'Card',
  icon: 'Square',
  description: 'Surface with padding, radius and shadow.',
  aliases: ['Card'],
  controls: {
    ...containerControls,
    content: { ...containerControls.content, contentWidth: { ...containerControls.content.contentWidth, defaultValue: 'full' } },
    style: { ...containerControls.style, gap: { ...containerControls.style.gap, defaultValue: '12px' } },
  },
  defaults: {
    styles: { bgType: 'color', bgColor: 'var(--te-color-surface)', borderStyle: 'solid', borderWidth: '1px', borderColor: 'var(--te-color-border)', borderRadius: 'var(--te-radius-card)' },
    advanced: { padding: '24px 24px 24px 24px' },
  },
  docs: 'A container styled as a card. Drop any elements inside.',
};

/* ----------------------------------- Basic ---------------------------------- */

function Heading({ node, content }) {
  const tag = content.htmlTag || 'h2';
  const text = <Editable node={node} field="text" value={content.text} as={tag} className={`te-heading te-heading--${tag}`} />;
  return content.link ? (
    <a href={content.link} className="te-heading-link">
      {text}
    </a>
  ) : (
    text
  );
}

export const heading = {
  id: 'heading',
  name: 'Heading',
  category: 'basic',
  icon: 'Heading',
  description: 'Title text, h1 to h6.',
  aliases: ['Title', 'Heading'],
  component: Heading,
  wrapperClass: (c) => `te-heading-wrap--${c.htmlTag || 'h2'}`,
  inline: ['text'],
  controls: {
    content: {
      text: { type: 'textarea', label: 'Text', defaultValue: 'Your Heading', rows: 2 },
      htmlTag: { type: 'select', label: 'HTML tag', options: ['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'div'], defaultValue: 'h2' },
      link: { type: 'url', label: 'Link' },
    },
  },
  docs: 'Semantic heading. Size defaults follow the theme scale for the chosen tag; override in Style → Typography.',
};

function Text({ node, content }) {
  return <Editable node={node} field="text" value={content.text} as="p" className={`te-text ${content.lead ? 'te-text--lead' : ''}`} multiline />;
}

export const text = {
  id: 'text',
  name: 'Text',
  category: 'basic',
  icon: 'AlignLeft',
  description: 'Paragraph of body text.',
  aliases: ['Paragraph', 'TextEditor'],
  component: Text,
  inline: ['text'],
  controls: {
    content: {
      text: {
        type: 'textarea',
        label: 'Text',
        rows: 5,
        defaultValue: 'Add your text here. Click to edit it directly on the canvas, or use the Content tab to change it.',
      },
      lead: { type: 'toggle', label: 'Lead paragraph (larger)', defaultValue: false },
    },
  },
};

function Button({ node, content }) {
  return (
    <ButtonLink url={content.url} variant={content.variant} size={content.size} icon={content.icon} iconPosition={content.iconPosition} newTab={content.newTab} className={content.fullWidth ? 'te-btn--block' : ''}>
      <Editable node={node} field="text" value={content.text} />
    </ButtonLink>
  );
}

export const button = {
  id: 'button',
  name: 'Button',
  category: 'buttons',
  icon: 'MousePointerClick',
  description: 'Call-to-action link styled as a button.',
  aliases: ['Button', 'CTA'],
  component: Button,
  inline: ['text'],
  controls: {
    content: {
      text: { type: 'text', label: 'Text', defaultValue: 'Click here' },
      url: { type: 'url', label: 'Link', defaultValue: '#' },
      newTab: { type: 'toggle', label: 'Open in new tab', defaultValue: false },
      variant: { type: 'select', label: 'Variant', options: ['primary', 'secondary', 'outline', 'ghost', 'link'], defaultValue: 'primary' },
      size: { type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], defaultValue: 'md' },
      icon: { type: 'icon', label: 'Icon', options: iconOptions, defaultValue: '' },
      iconPosition: { type: 'select', label: 'Icon position', options: ['right', 'left'], defaultValue: 'right' },
      fullWidth: { type: 'toggle', label: 'Full width', defaultValue: false },
    },
    style: {
      alignment: {
        type: 'select',
        label: 'Alignment',
        responsive: true,
        options: ['', 'flex-start', 'center', 'flex-end'],
        css: { property: 'justify-content' },
      },
      buttonColor: { type: 'color', label: 'Button color', css: { selector: '& .te-btn', property: '--te-btn-bg' } },
      buttonTextColor: { type: 'color', label: 'Button text color', css: { selector: '& .te-btn', property: '--te-btn-fg' } },
      buttonRadius: { type: 'dimension', label: 'Button radius', units: ['px'], css: { selector: '& .te-btn', property: 'border-radius', format: px } },
    },
  },
};

function ImageWidget({ content }) {
  const img = <Img src={content.image} alt={content.alt} className={`te-image te-image--${content.objectFit}`} style={content.aspectRatio ? { aspectRatio: content.aspectRatio } : undefined} />;
  const body = content.link ? <a href={content.link}>{img}</a> : img;
  return content.caption ? (
    <figure className="te-figure">
      {body}
      <figcaption>{content.caption}</figcaption>
    </figure>
  ) : (
    body
  );
}

export const image = {
  id: 'image',
  name: 'Image',
  category: 'media',
  icon: 'Image',
  description: 'Responsive image from the media library.',
  aliases: ['Image', 'Picture'],
  component: ImageWidget,
  controls: {
    content: {
      image: { type: 'media', label: 'Image', defaultValue: { url: '/media/abstract-1.svg', alt: '' } },
      alt: { type: 'text', label: 'Alt text', defaultValue: 'Decorative abstract illustration' },
      caption: { type: 'text', label: 'Caption' },
      link: { type: 'url', label: 'Link' },
      objectFit: { type: 'select', label: 'Fit', options: ['cover', 'contain'], defaultValue: 'cover' },
      aspectRatio: { type: 'select', label: 'Aspect ratio', options: ['', '1 / 1', '4 / 3', '3 / 2', '16 / 9', '21 / 9', '3 / 4'], defaultValue: '' },
    },
    style: {
      imageRadius: { type: 'dimension', label: 'Image radius', units: ['px', '%'], css: { selector: '& img', property: 'border-radius', format: px } },
    },
  },
  validate: (node) => (mediaUrl(node.content?.image) && !node.content?.alt ? 'Add alt text for accessibility (or leave a short description).' : null),
};

function IconWidget({ content }) {
  const icon = (
    <span className={`te-icon te-icon--${content.shape}`}>
      <Icon name={content.icon} size={content.size} label={content.label || undefined} />
    </span>
  );
  return content.link ? <a href={content.link}>{icon}</a> : icon;
}

export const icon = {
  id: 'icon',
  name: 'Icon',
  category: 'basic',
  icon: 'Star',
  description: 'Single icon, optionally in a shape.',
  component: IconWidget,
  controls: {
    content: {
      icon: { type: 'icon', label: 'Icon', options: ICON_NAMES, defaultValue: 'Star' },
      label: { type: 'text', label: 'Accessible label' },
      size: { type: 'slider', label: 'Size', min: 12, max: 120, defaultValue: 32 },
      shape: { type: 'select', label: 'Shape', options: ['none', 'circle', 'square'], defaultValue: 'none' },
      link: { type: 'url', label: 'Link' },
    },
    style: {
      iconColor: { type: 'color', label: 'Icon color', defaultValue: 'var(--te-color-primary)', css: { selector: '& .te-icon', property: 'color' } },
      shapeColor: { type: 'color', label: 'Shape color', css: { selector: '& .te-icon', property: 'background-color' } },
    },
  },
};

function Divider({ content }) {
  return <hr className="te-divider" style={{ borderTopStyle: content.style, borderTopWidth: `${content.weight}px`, width: content.width, marginInline: content.align === 'center' ? 'auto' : content.align === 'right' ? '0 0 0 auto' : undefined }} />;
}

export const divider = {
  id: 'divider',
  name: 'Divider',
  category: 'basic',
  icon: 'Minus',
  description: 'Horizontal rule between content.',
  aliases: ['Divider', 'Separator'],
  component: Divider,
  controls: {
    content: {
      style: { type: 'select', label: 'Style', options: ['solid', 'dashed', 'dotted', 'double'], defaultValue: 'solid' },
      weight: { type: 'slider', label: 'Weight', min: 1, max: 10, defaultValue: 1 },
      width: { type: 'select', label: 'Width', options: ['100%', '75%', '50%', '25%', '80px'], defaultValue: '100%' },
      align: { type: 'select', label: 'Alignment', options: ['left', 'center', 'right'], defaultValue: 'center' },
    },
    style: {
      lineColor: { type: 'color', label: 'Color', defaultValue: 'var(--te-color-border)', css: { selector: '& .te-divider', property: 'border-top-color' } },
    },
  },
};

export const spacer = {
  id: 'spacer',
  name: 'Spacer',
  category: 'basic',
  icon: 'MoveVertical',
  description: 'Vertical empty space.',
  component: () => <div className="te-spacer" aria-hidden="true" />,
  commonGroups: ['dimensions', 'attributes', 'responsive'],
  resize: { width: false, height: 'space' },
  controls: {
    content: {
      space: { type: 'dimension', label: 'Space', responsive: true, units: ['px', 'vh'], defaultValue: '48px', css: { property: 'height', format: px } },
    },
  },
};

/* -------------------------------- Typography -------------------------------- */

function Blockquote({ node, content }) {
  return (
    <figure className={`te-quote te-quote--${content.style}`}>
      <blockquote>
        <Editable node={node} field="quote" value={content.quote} as="p" multiline />
      </blockquote>
      {content.cite && (
        <figcaption>
          <Editable node={node} field="cite" value={content.cite} />
        </figcaption>
      )}
    </figure>
  );
}

export const blockquote = {
  id: 'blockquote',
  name: 'Blockquote',
  category: 'typography',
  icon: 'Quote',
  description: 'Pull quote with attribution.',
  component: Blockquote,
  controls: {
    content: {
      quote: { type: 'textarea', label: 'Quote', defaultValue: 'Design is not just what it looks like and feels like. Design is how it works.' },
      cite: { type: 'text', label: 'Attribution', defaultValue: 'Jane Doe, Head of Design' },
      style: { type: 'select', label: 'Style', options: ['bar', 'large', 'boxed'], defaultValue: 'bar' },
    },
  },
};

function IconList({ node, content }) {
  return (
    <ul className={`te-icon-list te-icon-list--${content.layout}`}>
      {(content.items || []).map((item, i) => (
        <li key={i}>
          <Icon name={item.icon || 'Check'} size={18} className="te-icon-list__icon" />
          <Editable node={node} field={`items.${i}.text`} value={item.text} />
        </li>
      ))}
    </ul>
  );
}

export const iconList = {
  id: 'icon-list',
  name: 'Icon List',
  category: 'typography',
  icon: 'ListChecks',
  description: 'List with an icon per item.',
  aliases: ['List'],
  component: IconList,
  controls: {
    content: {
      items: {
        type: 'repeater',
        label: 'Items',
        itemLabel: 'text',
        fields: { text: { type: 'text', label: 'Text' }, icon: { type: 'icon', label: 'Icon', options: ICON_NAMES } },
        defaultValue: [
          { text: 'Unlimited projects', icon: 'Check' },
          { text: 'Priority support', icon: 'Check' },
          { text: 'Advanced analytics', icon: 'Check' },
        ],
      },
      layout: { type: 'select', label: 'Layout', options: ['vertical', 'inline'], defaultValue: 'vertical' },
    },
    style: {
      iconColor: { type: 'color', label: 'Icon color', defaultValue: 'var(--te-color-primary)', css: { selector: '& .te-icon-list__icon', property: 'color' } },
      itemGap: { type: 'dimension', label: 'Item gap', units: ['px'], css: { selector: '& .te-icon-list', property: 'gap', format: px } },
    },
  },
};

/* ----------------------------------- Media ---------------------------------- */

function Gallery({ content }) {
  return (
    <div className={`te-grid te-gallery ${content.hoverZoom ? 'te-gallery--zoom' : ''}`}>
      {(content.images || []).map((item, i) => (
        <figure key={i} className="te-gallery__item" style={{ aspectRatio: content.aspectRatio }}>
          <Img src={item.image} alt={item.alt || item.caption || ''} />
          {item.caption && <figcaption>{item.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

export const gallery = {
  id: 'gallery',
  name: 'Image Gallery',
  category: 'media',
  icon: 'Images',
  description: 'Grid of images with captions.',
  aliases: ['Gallery', 'ImageGallery'],
  component: Gallery,
  controls: {
    content: {
      images: {
        type: 'repeater',
        label: 'Images',
        itemLabel: 'caption',
        fields: { image: { type: 'media', label: 'Image' }, caption: { type: 'text', label: 'Caption' }, alt: { type: 'text', label: 'Alt text' } },
        defaultValue: [1, 2, 3, 4, 5, 6].map((n) => ({ image: `/media/abstract-${n}.svg`, caption: '', alt: `Gallery image ${n}` })),
      },
      aspectRatio: { type: 'select', label: 'Aspect ratio', options: ['1 / 1', '4 / 3', '3 / 4', '16 / 9'], defaultValue: '4 / 3' },
      hoverZoom: { type: 'toggle', label: 'Zoom on hover', defaultValue: true },
    },
    style: { columns: columnsControl(3, 2, 1), gap: gapControl('16px') },
  },
};

function toEmbed(url) {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{6,})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = url.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  return null;
}

function VideoWidget({ content }) {
  const url = mediaUrl(content.url);
  const embed = url && toEmbed(url);
  return (
    <div className="te-video" style={{ aspectRatio: content.aspectRatio }}>
      {embed ? (
        <iframe src={embed} title={content.title || 'Video'} loading="lazy" allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen />
      ) : url ? (
        <video src={url} poster={mediaUrl(content.poster) || undefined} controls={content.controls} muted={content.muted} autoPlay={content.autoplay} loop={content.loop} playsInline preload="metadata" />
      ) : (
        <div className="te-video__empty">
          <Icon name="Play" size={40} />
          <span>Add a YouTube, Vimeo or MP4 link</span>
        </div>
      )}
    </div>
  );
}

export const video = {
  id: 'video',
  name: 'Video',
  category: 'media',
  icon: 'Video',
  description: 'YouTube, Vimeo or self-hosted video.',
  component: VideoWidget,
  controls: {
    content: {
      url: { type: 'url', label: 'Video URL', defaultValue: '' },
      title: { type: 'text', label: 'Title (accessibility)', defaultValue: 'Product video' },
      poster: { type: 'media', label: 'Poster image' },
      aspectRatio: { type: 'select', label: 'Aspect ratio', options: ['16 / 9', '4 / 3', '1 / 1', '21 / 9'], defaultValue: '16 / 9' },
      controls: { type: 'toggle', label: 'Show controls', defaultValue: true },
      autoplay: { type: 'toggle', label: 'Autoplay', defaultValue: false },
      muted: { type: 'toggle', label: 'Muted', defaultValue: false },
      loop: { type: 'toggle', label: 'Loop', defaultValue: false },
    },
  },
};

function LogoCloud({ node, content }) {
  return (
    <div className={`te-logos ${content.grayscale ? 'te-logos--muted' : ''}`}>
      {content.title && <Editable node={node} field="title" value={content.title} as="p" className="te-logos__title" />}
      <ul className="te-logos__list">
        {(content.logos || []).map((logo, i) => (
          <li key={i}>{mediaUrl(logo.image) ? <Img src={logo.image} alt={logo.name} /> : <span className="te-logos__word">{logo.name}</span>}</li>
        ))}
      </ul>
    </div>
  );
}

export const logoCloud = {
  id: 'logo-cloud',
  name: 'Logo Cloud',
  category: 'media',
  icon: 'Boxes',
  description: 'Row of client or partner logos.',
  component: LogoCloud,
  controls: {
    content: {
      title: { type: 'text', label: 'Title', defaultValue: 'Trusted by teams at' },
      logos: {
        type: 'repeater',
        label: 'Logos',
        itemLabel: 'name',
        fields: { name: { type: 'text', label: 'Name' }, image: { type: 'media', label: 'Logo image (optional)' } },
        defaultValue: ['Northwind', 'Acme Co', 'Globex', 'Initech', 'Umbrella', 'Hooli'].map((name) => ({ name })),
      },
      grayscale: { type: 'toggle', label: 'Muted logos', defaultValue: true },
    },
  },
};

/* ------------------------------ Buttons and Links ----------------------------- */

function LinkWidget({ node, content }) {
  return (
    <a className="te-link" href={content.url || '#'} target={content.newTab ? '_blank' : undefined} rel={content.newTab ? 'noopener noreferrer' : undefined}>
      <Editable node={node} field="text" value={content.text} />
      {content.arrow && <Icon name="ArrowRight" size={16} />}
    </a>
  );
}

export const link = {
  id: 'link',
  name: 'Text Link',
  category: 'buttons',
  icon: 'Link',
  description: 'Inline text link with optional arrow.',
  component: LinkWidget,
  controls: {
    content: {
      text: { type: 'text', label: 'Text', defaultValue: 'Learn more' },
      url: { type: 'url', label: 'URL', defaultValue: '#' },
      arrow: { type: 'toggle', label: 'Show arrow', defaultValue: true },
      newTab: { type: 'toggle', label: 'Open in new tab', defaultValue: false },
    },
  },
};

const NETWORK_LABEL = { x: 'X', linkedin: 'in', github: 'GH', instagram: 'IG', facebook: 'f', youtube: 'YT', dribbble: 'Dr', email: '@' };

function SocialIcons({ content }) {
  return (
    <ul className={`te-social te-social--${content.shape}`}>
      {(content.items || []).map((item, i) => (
        <li key={i}>
          <a href={item.url || '#'} aria-label={item.network} target="_blank" rel="noopener noreferrer">
            {NETWORK_LABEL[item.network] || item.network?.slice(0, 2)}
          </a>
        </li>
      ))}
    </ul>
  );
}

export const socialIcons = {
  id: 'social-icons',
  name: 'Social Icons',
  category: 'buttons',
  icon: 'Share2',
  description: 'Links to social profiles.',
  component: SocialIcons,
  controls: {
    content: {
      items: {
        type: 'repeater',
        label: 'Profiles',
        itemLabel: 'network',
        fields: { network: { type: 'select', label: 'Network', options: Object.keys(NETWORK_LABEL) }, url: { type: 'url', label: 'URL' } },
        defaultValue: [
          { network: 'x', url: 'https://x.com' },
          { network: 'linkedin', url: 'https://linkedin.com' },
          { network: 'github', url: 'https://github.com' },
        ],
      },
      shape: { type: 'select', label: 'Shape', options: ['circle', 'rounded', 'square'], defaultValue: 'circle' },
    },
    style: {
      iconBg: { type: 'color', label: 'Icon background', css: { selector: '& .te-social a', property: 'background-color' } },
      iconFg: { type: 'color', label: 'Icon color', css: { selector: '& .te-social a', property: 'color' } },
    },
  },
};

export default [container, grid, card, heading, text, button, image, icon, divider, spacer, blockquote, iconList, gallery, video, logoCloud, link, socialIcons];
