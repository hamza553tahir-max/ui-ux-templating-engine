import { Registry } from './Registry.js';

/**
 * Maps control `type` names (text, color, box, ...) to editor input components.
 * The properties panel renders every widget's controls through this registry, so
 * custom control types can be added without touching the panel.
 *
 * ControlRegistry.register('star-rating', { component: StarRatingInput, defaultValue: 5 })
 */
class ControlRegistryClass extends Registry {
  constructor() {
    super('ControlRegistry');
  }

  register(type, definition) {
    if (!definition || !definition.component) throw new Error(`ControlRegistry: "${type}" needs a component`);
    return super.register(type, { type, ...definition });
  }
}

export const ControlRegistry = new ControlRegistryClass();

/** Built-in control types. Their components are registered by the editor at startup. */
export const BUILTIN_CONTROL_TYPES = [
  'text',
  'textarea',
  'number',
  'slider',
  'select',
  'toggle',
  'color',
  'dimension',
  'box',
  'media',
  'url',
  'icon',
  'repeater',
  'font',
  'code',
  'shadow',
];
