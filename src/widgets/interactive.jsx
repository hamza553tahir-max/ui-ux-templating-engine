import { Editable } from '../engine/Editable.jsx';
import { Icon } from './shared.jsx';

/**
 * Interactive widgets are built on native HTML: <details> for accordions, dropdowns and
 * popovers, the Popover API for modals, drawers and toasts, and CSS for tooltips. They
 * work in the published HTML without any script and are keyboard accessible.
 */

function Accordion({ node, content }) {
  return (
    <div className={`te-accordion te-accordion--${content.style}`}>
      {(content.items || []).map((item, i) => (
        <details key={i} open={content.openFirst && i === 0} name={content.allowMultiple ? undefined : `acc-${node.id}`}>
          <summary>
            <span>{item.title}</span>
            <Icon name="ChevronDown" size={18} className="te-accordion__icon te-accordion__icon--chevron" />
          </summary>
          <div className="te-accordion__body">
            <Editable node={node} field={`items.${i}.content`} value={item.content} as="p" multiline />
          </div>
        </details>
      ))}
    </div>
  );
}

export const accordion = {
  id: 'accordion',
  name: 'Accordion',
  category: 'interactive',
  icon: 'Rows3',
  description: 'Collapsible panels.',
  aliases: ['Accordion'],
  component: Accordion,
  controls: {
    content: {
      items: {
        type: 'repeater',
        label: 'Panels',
        itemLabel: 'title',
        fields: { title: { type: 'text', label: 'Title' }, content: { type: 'textarea', label: 'Content' } },
        defaultValue: [
          { title: 'What is included?', content: 'All templates, widgets and themes, plus updates.' },
          { title: 'How do I publish?', content: 'Click Publish in the toolbar. Your page is live at its public URL.' },
          { title: 'Can I export my site?', content: 'Yes, export clean HTML or the JSON configuration at any time.' },
        ],
      },
      style: { type: 'select', label: 'Style', options: ['bordered', 'separated', 'plain'], defaultValue: 'separated' },
      openFirst: { type: 'toggle', label: 'Open first panel', defaultValue: false },
      allowMultiple: { type: 'toggle', label: 'Allow several open', defaultValue: false },
    },
  },
};

function Modal({ node, content }) {
  const id = `modal-${node.id}`;
  return (
    <>
      <button type="button" className={`te-btn te-btn--${content.triggerVariant} te-btn--md`} popoverTarget={id}>
        {content.triggerText}
      </button>
      <div id={id} popover="auto" className={`te-modal te-modal--${content.size}`} role="dialog" aria-labelledby={`${id}-t`}>
        <div className="te-modal__head">
          <h2 id={`${id}-t`}>{content.title}</h2>
          <button type="button" className="te-icon-btn" popoverTarget={id} popoverTargetAction="hide" aria-label="Close">
            <Icon name="X" size={20} />
          </button>
        </div>
        <Editable node={node} field="body" value={content.body} as="p" className="te-modal__body" multiline />
        {content.confirmText && (
          <div className="te-modal__foot">
            <button type="button" className="te-btn te-btn--ghost te-btn--md" popoverTarget={id} popoverTargetAction="hide">
              {content.cancelText}
            </button>
            <a className="te-btn te-btn--primary te-btn--md" href={content.confirmUrl || '#'}>
              {content.confirmText}
            </a>
          </div>
        )}
      </div>
    </>
  );
}

export const modal = {
  id: 'modal',
  name: 'Modal',
  category: 'interactive',
  icon: 'AppWindow',
  description: 'Button that opens a dialog.',
  aliases: ['Modal', 'Dialog'],
  component: Modal,
  controls: {
    content: {
      triggerText: { type: 'text', label: 'Button text', defaultValue: 'Open dialog' },
      triggerVariant: { type: 'select', label: 'Button variant', options: ['primary', 'secondary', 'outline', 'ghost'], defaultValue: 'primary' },
      title: { type: 'text', label: 'Title', defaultValue: 'Join the waitlist' },
      body: { type: 'textarea', label: 'Body', defaultValue: 'Be the first to know when we launch. We will only email you about the release.' },
      confirmText: { type: 'text', label: 'Confirm button', defaultValue: 'Sign me up' },
      confirmUrl: { type: 'url', label: 'Confirm URL', defaultValue: '#' },
      cancelText: { type: 'text', label: 'Cancel button', defaultValue: 'Not now' },
      size: { type: 'select', label: 'Size', options: ['sm', 'md', 'lg'], defaultValue: 'md' },
    },
  },
};

function Drawer({ node, content }) {
  const id = `drawer-${node.id}`;
  return (
    <>
      <button type="button" className="te-btn te-btn--outline te-btn--md" popoverTarget={id}>
        <Icon name="PanelRightOpen" size={16} /> {content.triggerText}
      </button>
      <aside id={id} popover="auto" className={`te-drawer te-drawer--${content.side}`} aria-labelledby={`${id}-t`}>
        <div className="te-modal__head">
          <h2 id={`${id}-t`}>{content.title}</h2>
          <button type="button" className="te-icon-btn" popoverTarget={id} popoverTargetAction="hide" aria-label="Close">
            <Icon name="X" size={20} />
          </button>
        </div>
        <Editable node={node} field="body" value={content.body} as="p" multiline />
      </aside>
    </>
  );
}

export const drawer = {
  id: 'drawer',
  name: 'Drawer',
  category: 'interactive',
  icon: 'PanelRightOpen',
  description: 'Side panel that slides in.',
  component: Drawer,
  controls: {
    content: {
      triggerText: { type: 'text', label: 'Button text', defaultValue: 'Open panel' },
      title: { type: 'text', label: 'Title', defaultValue: 'Filters' },
      body: { type: 'textarea', label: 'Body', defaultValue: 'Drawer content goes here. Use it for filters, carts or secondary navigation.' },
      side: { type: 'select', label: 'Side', options: ['right', 'left'], defaultValue: 'right' },
    },
  },
};

function Dropdown({ content }) {
  return (
    <details className="te-dropdown">
      <summary className="te-btn te-btn--outline te-btn--md">
        {content.label} <Icon name="ChevronDown" size={16} />
      </summary>
      <ul className={`te-dropdown__menu te-dropdown__menu--${content.align}`}>
        {(content.items || []).map((item, i) => (
          <li key={i}>
            <a href={item.url || '#'}>{item.label}</a>
          </li>
        ))}
      </ul>
    </details>
  );
}

export const dropdown = {
  id: 'dropdown',
  name: 'Dropdown',
  category: 'interactive',
  icon: 'ChevronDown',
  description: 'Button with a menu of links.',
  component: Dropdown,
  controls: {
    content: {
      label: { type: 'text', label: 'Label', defaultValue: 'Options' },
      align: { type: 'select', label: 'Menu alignment', options: ['left', 'right'], defaultValue: 'left' },
      items: {
        type: 'repeater',
        label: 'Items',
        itemLabel: 'label',
        fields: { label: { type: 'text', label: 'Label' }, url: { type: 'url', label: 'URL' } },
        defaultValue: [
          { label: 'Profile', url: '#' },
          { label: 'Settings', url: '#' },
          { label: 'Sign out', url: '#' },
        ],
      },
    },
  },
};

function Tooltip({ node, content }) {
  return (
    <span className={`te-tooltip te-tooltip--${content.position}`} tabIndex={0} aria-describedby={`tip-${node.id}`}>
      <Editable node={node} field="text" value={content.text} />
      <Icon name="Info" size={14} />
      <span role="tooltip" id={`tip-${node.id}`} className="te-tooltip__bubble">
        {content.tip}
      </span>
    </span>
  );
}

export const tooltip = {
  id: 'tooltip',
  name: 'Tooltip',
  category: 'interactive',
  icon: 'MessageCircle',
  description: 'Hint shown on hover or focus.',
  component: Tooltip,
  controls: {
    content: {
      text: { type: 'text', label: 'Text', defaultValue: 'Hover me' },
      tip: { type: 'text', label: 'Tooltip', defaultValue: 'Helpful extra information' },
      position: { type: 'select', label: 'Position', options: ['top', 'bottom'], defaultValue: 'top' },
    },
  },
};

function PopoverWidget({ content }) {
  return (
    <details className="te-popover">
      <summary className="te-btn te-btn--ghost te-btn--md">{content.triggerText}</summary>
      <div className="te-popover__card">
        <strong>{content.title}</strong>
        <p>{content.body}</p>
      </div>
    </details>
  );
}

export const popover = {
  id: 'popover',
  name: 'Popover',
  category: 'interactive',
  icon: 'MessageSquare',
  description: 'Small card that opens on click.',
  component: PopoverWidget,
  controls: {
    content: {
      triggerText: { type: 'text', label: 'Trigger text', defaultValue: 'What is this?' },
      title: { type: 'text', label: 'Title', defaultValue: 'About this feature' },
      body: { type: 'textarea', label: 'Body', defaultValue: 'Popovers hold short, rich explanations next to the element they describe.' },
    },
  },
};

function Toast({ node, content }) {
  const id = `toast-${node.id}`;
  return (
    <>
      <button type="button" className="te-btn te-btn--secondary te-btn--md" popoverTarget={id}>
        {content.triggerText}
      </button>
      <div id={id} popover="manual" role="status" className={`te-toast te-toast--${content.variant} te-toast--${content.position}`}>
        <Icon name={content.variant === 'success' ? 'Check' : content.variant === 'error' ? 'X' : content.variant === 'warning' ? 'Alert' : 'Info'} size={18} />
        <span>{content.message}</span>
        <button type="button" className="te-icon-btn" popoverTarget={id} popoverTargetAction="hide" aria-label="Dismiss">
          <Icon name="X" size={16} />
        </button>
      </div>
    </>
  );
}

export const toast = {
  id: 'toast',
  name: 'Toast Notification',
  category: 'interactive',
  icon: 'Bell',
  description: 'Button that shows a notification.',
  aliases: ['Toast'],
  component: Toast,
  controls: {
    content: {
      triggerText: { type: 'text', label: 'Button text', defaultValue: 'Show notification' },
      message: { type: 'text', label: 'Message', defaultValue: 'Your changes have been saved.' },
      variant: { type: 'select', label: 'Variant', options: ['success', 'info', 'warning', 'error'], defaultValue: 'success' },
      position: { type: 'select', label: 'Position', options: ['bottom-right', 'bottom-left', 'top-right', 'top-left'], defaultValue: 'bottom-right' },
    },
  },
};

export default [accordion, modal, drawer, dropdown, tooltip, popover, toast];
