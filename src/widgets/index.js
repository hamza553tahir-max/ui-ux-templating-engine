import { ComponentRegistry } from '../engine/ComponentRegistry.js';
import basic from './basic.jsx';
import forms from './forms.jsx';
import navigation from './navigation.jsx';
import content from './content.jsx';
import interactive from './interactive.jsx';
import data from './data.jsx';
import advanced from './advanced.jsx';

export const builtInWidgets = [...basic, ...forms, ...navigation, ...content, ...interactive, ...data, ...advanced];

/** Registers every built-in widget. Safe to call more than once. */
export function registerBuiltInWidgets(registry = ComponentRegistry) {
  for (const def of builtInWidgets) if (!registry.has(def.id)) registry.register(def);
  return registry;
}
