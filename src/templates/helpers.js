/** Tiny helpers for writing template configurations compactly. They output plain JSON. */
export const el = (type, content = {}, { styles, advanced, label, children } = {}) => {
  const node = { type, content };
  if (styles) node.styles = styles;
  if (advanced) node.advanced = advanced;
  if (label) node.label = label;
  if (children) node.children = children;
  return node;
};

/** Container shorthand: box({ direction: 'row' }, [children], { styles, advanced }) */
export const box = (content, children = [], opts = {}) => el('container', content, { ...opts, children });

export const R = (desktop, tablet, mobile) => {
  const v = { desktop };
  if (tablet !== undefined) v.tablet = tablet;
  if (mobile !== undefined) v.mobile = mobile;
  return v;
};

export const pad = (d, m = d) => R(d, undefined, m);
