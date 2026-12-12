import { ComponentRegistry } from './engine/ComponentRegistry.js';
import { ThemeRegistry } from './engine/ThemeEngine.js';
import { TemplateRegistry } from './engine/TemplateRegistry.js';
import { registerBuiltInWidgets } from './widgets/index.js';
import { registerBuiltInTemplates } from './templates/index.js';
import { builtInThemes } from './themes/index.js';

let initialized = false;

/** Registers the built-in widgets, themes and templates. Idempotent. */
export function setupEngine() {
  if (initialized) return;
  registerBuiltInWidgets(ComponentRegistry);
  for (const theme of builtInThemes) if (!ThemeRegistry.has(theme.id)) ThemeRegistry.register(theme);
  TemplateRegistry.useComponents(ComponentRegistry);
  registerBuiltInTemplates(TemplateRegistry);
  initialized = true;
}
