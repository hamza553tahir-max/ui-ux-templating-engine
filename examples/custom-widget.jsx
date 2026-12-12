/**
 * A custom "countdown" widget: registered once, it shows up in the builder's
 * Elements panel, gets Content / Style / Advanced / Responsive tabs, renders in
 * previews and published pages, and is validated like any built-in widget.
 */
import { WidgetRegistry, Editable } from '../src/index.js';

function Countdown({ node, content }) {
  const target = new Date(content.date);
  const days = Math.max(0, Math.ceil((target - new Date(content.now || Date.now())) / 86_400_000));
  return (
    <div className="countdown">
      {/* Editable makes the label editable inline on the canvas, plain text everywhere else */}
      <Editable node={node} field="label" value={content.label} as="p" className="countdown__label" />
      <p className="countdown__value" aria-live="polite">
        <strong>{Number.isFinite(days) ? days : '–'}</strong> days
      </p>
    </div>
  );
}

export const countdownWidget = {
  id: 'countdown',
  name: 'Countdown',
  category: 'interactive',
  icon: 'Timer', // any lucide icon name from src/widgets/Icon.jsx
  description: 'Days left until a date.',
  aliases: ['Countdown', 'Timer'],
  component: Countdown,
  inline: ['label'], // fields that can be edited inline
  allowedParents: ['container', 'card', 'grid'], // nesting rules (use ['*'] for anywhere)
  controls: {
    content: {
      label: { type: 'text', label: 'Label', defaultValue: 'Doors open in' },
      date: { type: 'text', label: 'Target date (YYYY-MM-DD)', defaultValue: '2027-06-12', required: true, validate: (v) => (Number.isNaN(Date.parse(v)) ? 'Use a valid date' : null) },
    },
    style: {
      // `css` turns a control into scoped CSS automatically: '&' is the widget wrapper.
      numberColor: { type: 'color', label: 'Number color', css: { selector: '& .countdown__value strong', property: 'color' } },
      numberSize: { type: 'dimension', label: 'Number size', responsive: true, units: ['px', 'rem'], defaultValue: 56, css: { selector: '& .countdown__value strong', property: 'font-size', unit: 'px' } },
    },
  },
  docs: 'Counts down whole days to the target date. Set the number size per device in the Responsive tab.',
};

export function registerCountdown() {
  if (!WidgetRegistry.has('countdown')) WidgetRegistry.register(countdownWidget);
}
