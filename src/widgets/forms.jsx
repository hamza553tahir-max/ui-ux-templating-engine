import { Editable } from '../engine/Editable.jsx';
import { useIsEditor } from '../engine/RenderContext.js';
import { lines, Icon, columnsControl, gapControl } from './shared.jsx';

/**
 * Form widgets use native HTML constraint validation (required, pattern, min/max,
 * minlength, type=email…) and :user-invalid styling, so validation works in the
 * published page without any JavaScript.
 */

const FIELD_TYPES = ['text-input', 'textarea', 'select-input', 'checkbox', 'radio-group', 'date-input', 'file-upload'];
const fieldId = (node) => `f-${node.id}`;

function Form({ children, content, node }) {
  const editor = useIsEditor();
  return (
    <form className="te-form" action={content.action || undefined} method={content.method} onSubmit={editor ? (e) => e.preventDefault() : undefined} aria-label={content.formName}>
      <div className="te-form__fields te-grid">{children}</div>
      <div className="te-form__actions">
        <button type="submit" className={`te-btn te-btn--primary te-btn--md ${content.submitFull ? 'te-btn--block' : ''}`}>
          <Editable node={node} field="submitText" value={content.submitText} />
        </button>
        {content.note && <p className="te-form__note">{content.note}</p>}
      </div>
    </form>
  );
}

export const form = {
  id: 'form',
  name: 'Form',
  category: 'forms',
  icon: 'FormInput',
  description: 'Form container with validation. Drop fields inside.',
  aliases: ['Form', 'ContactForm'],
  component: Form,
  allowedChildren: [...FIELD_TYPES, 'heading', 'text'],
  defaultChildren: (create) => [
    create('text-input', { content: { label: 'Full name', name: 'name', placeholder: 'Jane Doe', required: true } }),
    create('text-input', { content: { label: 'Email', name: 'email', inputType: 'email', placeholder: 'jane@company.com', required: true } }),
    create('textarea', { content: { label: 'Message', name: 'message', span: 2 } }),
  ],
  controls: {
    content: {
      formName: { type: 'text', label: 'Form name', defaultValue: 'Contact form' },
      action: { type: 'url', label: 'Submit URL (action)', defaultValue: '' },
      method: { type: 'select', label: 'Method', options: ['post', 'get'], defaultValue: 'post' },
      submitText: { type: 'text', label: 'Submit button text', defaultValue: 'Send message' },
      submitFull: { type: 'toggle', label: 'Full-width button', defaultValue: false },
      note: { type: 'text', label: 'Note under button', defaultValue: '' },
    },
    style: { columns: columnsControl(2, 2, 1, '& .te-form__fields'), gap: gapControl('16px', '& .te-form__fields') },
  },
  docs: 'Only form fields, headings and text can be placed inside a form. Fields marked required are validated by the browser before submit.',
};

const spanControl = {
  type: 'select',
  label: 'Column span',
  responsive: true,
  options: [1, 2, 3],
  defaultValue: 1,
  css: { property: 'grid-column', format: (v) => `span ${v}` },
};

function Field({ node, content, children, help }) {
  return (
    <div className="te-field">
      {content.label && (
        <label htmlFor={fieldId(node)} className="te-field__label">
          <Editable node={node} field="label" value={content.label} />
          {content.required && <span className="te-field__req" aria-hidden="true"> *</span>}
        </label>
      )}
      {children}
      {(help || content.help) && <small className="te-field__help">{help || content.help}</small>}
      {content.errorMessage && <small className="te-field__error">{content.errorMessage}</small>}
    </div>
  );
}

const baseField = (extra = {}) => ({
  label: { type: 'text', label: 'Label', defaultValue: extra.label || 'Label' },
  name: { type: 'text', label: 'Field name', defaultValue: extra.name || 'field', required: true },
  required: { type: 'toggle', label: 'Required', defaultValue: false },
  help: { type: 'text', label: 'Help text' },
  errorMessage: { type: 'text', label: 'Error message', defaultValue: extra.error || 'Please fill in this field.' },
});

const fieldWidget = (def) => ({
  category: 'forms',
  allowedParents: ['form'],
  commonGroups: ['typography', 'dimensions', 'attributes', 'responsive'],
  ...def,
  controls: { ...def.controls, style: { span: spanControl, ...(def.controls.style || {}) } },
});

export const textInput = fieldWidget({
  id: 'text-input',
  name: 'Text Input',
  icon: 'TextCursorInput',
  description: 'Single-line input (text, email, phone…).',
  aliases: ['Input', 'TextField'],
  component: ({ node, content }) => (
    <Field node={node} content={content}>
      <input
        id={fieldId(node)}
        className="te-input"
        type={content.inputType}
        name={content.name}
        placeholder={content.placeholder}
        required={content.required}
        minLength={content.minLength || undefined}
        pattern={content.pattern || undefined}
        aria-describedby={content.help ? `${fieldId(node)}-help` : undefined}
      />
    </Field>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Your name', name: 'name' }),
      inputType: { type: 'select', label: 'Type', options: ['text', 'email', 'tel', 'number', 'password', 'url'], defaultValue: 'text' },
      placeholder: { type: 'text', label: 'Placeholder', defaultValue: '' },
      minLength: { type: 'number', label: 'Min length', min: 0 },
      pattern: { type: 'text', label: 'Pattern (regex)' },
    },
  },
});

export const textarea = fieldWidget({
  id: 'textarea',
  name: 'Textarea',
  icon: 'AlignLeft',
  description: 'Multi-line text input.',
  component: ({ node, content }) => (
    <Field node={node} content={content}>
      <textarea id={fieldId(node)} className="te-input" name={content.name} rows={content.rows} placeholder={content.placeholder} required={content.required} />
    </Field>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Message', name: 'message' }),
      placeholder: { type: 'text', label: 'Placeholder', defaultValue: 'How can we help?' },
      rows: { type: 'number', label: 'Rows', min: 2, max: 20, defaultValue: 4 },
    },
  },
});

export const selectInput = fieldWidget({
  id: 'select-input',
  name: 'Select',
  icon: 'ChevronDown',
  description: 'Dropdown list of options.',
  aliases: ['Select'],
  component: ({ node, content }) => (
    <Field node={node} content={content}>
      <select id={fieldId(node)} className="te-input" name={content.name} required={content.required} defaultValue="">
        <option value="" disabled>
          {content.placeholder}
        </option>
        {lines(content.options).map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Topic', name: 'topic', error: 'Please choose an option.' }),
      placeholder: { type: 'text', label: 'Placeholder', defaultValue: 'Choose…' },
      options: { type: 'textarea', label: 'Options (one per line)', defaultValue: 'Sales\nSupport\nPartnerships' },
    },
  },
});

export const checkbox = fieldWidget({
  id: 'checkbox',
  name: 'Checkbox',
  icon: 'SquareCheck',
  description: 'Single checkbox, e.g. consent.',
  component: ({ node, content }) => (
    <div className="te-field te-field--inline">
      <input id={fieldId(node)} type="checkbox" className="te-check" name={content.name} required={content.required} defaultChecked={content.checked} />
      <label htmlFor={fieldId(node)}>
        <Editable node={node} field="label" value={content.label} />
      </label>
    </div>
  ),
  controls: {
    content: { ...baseField({ label: 'I agree to the privacy policy', name: 'consent' }), checked: { type: 'toggle', label: 'Checked by default', defaultValue: false } },
  },
});

export const radioGroup = fieldWidget({
  id: 'radio-group',
  name: 'Radio Buttons',
  icon: 'CircleDot',
  description: 'Pick one option from a list.',
  component: ({ node, content }) => (
    <fieldset className={`te-field te-radios ${content.inline ? 'te-radios--inline' : ''}`}>
      <legend className="te-field__label">
        {content.label}
        {content.required && <span className="te-field__req" aria-hidden="true"> *</span>}
      </legend>
      {lines(content.options).map((o, i) => (
        <label key={o} className="te-field--inline">
          <input type="radio" className="te-check" name={content.name} value={o} required={content.required} defaultChecked={i === 0 && content.preselect} /> {o}
        </label>
      ))}
    </fieldset>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Company size', name: 'size' }),
      options: { type: 'textarea', label: 'Options (one per line)', defaultValue: '1–10\n11–50\n51–200\n200+' },
      inline: { type: 'toggle', label: 'Inline', defaultValue: true },
      preselect: { type: 'toggle', label: 'Preselect first', defaultValue: false },
    },
  },
});

export const dateInput = fieldWidget({
  id: 'date-input',
  name: 'Date Picker',
  icon: 'Calendar',
  description: 'Native date, time or date-time picker.',
  aliases: ['DatePicker'],
  component: ({ node, content }) => (
    <Field node={node} content={content}>
      <input id={fieldId(node)} className="te-input" type={content.inputType} name={content.name} required={content.required} min={content.min || undefined} max={content.max || undefined} />
    </Field>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Preferred date', name: 'date' }),
      inputType: { type: 'select', label: 'Type', options: ['date', 'datetime-local', 'time', 'month'], defaultValue: 'date' },
      min: { type: 'text', label: 'Min (YYYY-MM-DD)' },
      max: { type: 'text', label: 'Max (YYYY-MM-DD)' },
    },
  },
});

export const fileUpload = fieldWidget({
  id: 'file-upload',
  name: 'File Upload',
  icon: 'Upload',
  description: 'File picker with type filter.',
  component: ({ node, content }) => (
    <Field node={node} content={content}>
      <label className="te-upload" htmlFor={fieldId(node)}>
        <Icon name="Upload" size={22} />
        <span>{content.dropText}</span>
        <input id={fieldId(node)} type="file" name={content.name} accept={content.accept || undefined} multiple={content.multiple} required={content.required} />
      </label>
    </Field>
  ),
  controls: {
    content: {
      ...baseField({ label: 'Attachments', name: 'files' }),
      dropText: { type: 'text', label: 'Prompt', defaultValue: 'Choose files or drop them here' },
      accept: { type: 'text', label: 'Accepted types', defaultValue: 'image/*,.pdf' },
      multiple: { type: 'toggle', label: 'Allow multiple', defaultValue: true },
    },
  },
});

function Search({ content }) {
  const editor = useIsEditor();
  return (
    <form className="te-search" role="search" action={content.action || undefined} method="get" onSubmit={editor ? (e) => e.preventDefault() : undefined}>
      <Icon name="Search" size={18} className="te-search__icon" />
      <input type="search" name={content.param} placeholder={content.placeholder} aria-label={content.placeholder || 'Search'} className="te-input" />
      {content.buttonText && (
        <button type="submit" className="te-btn te-btn--primary te-btn--md">
          {content.buttonText}
        </button>
      )}
    </form>
  );
}

export const search = {
  id: 'search',
  name: 'Search',
  category: 'forms',
  icon: 'Search',
  description: 'Search bar that submits to a URL.',
  aliases: ['SearchBar'],
  component: Search,
  controls: {
    content: {
      placeholder: { type: 'text', label: 'Placeholder', defaultValue: 'Search…' },
      action: { type: 'url', label: 'Results URL', defaultValue: '/search' },
      param: { type: 'text', label: 'Query parameter', defaultValue: 'q' },
      buttonText: { type: 'text', label: 'Button text', defaultValue: '' },
    },
  },
};

export default [form, textInput, textarea, selectInput, checkbox, radioGroup, dateInput, fileUpload, search];
