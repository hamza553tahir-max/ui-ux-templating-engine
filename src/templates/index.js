import { TemplateRegistry } from '../engine/TemplateRegistry.js';
import corporate from './corporate.js';
import saas from './saas.js';
import ecommerce from './ecommerce.js';
import dashboard from './dashboard.js';
import portfolio from './portfolio.js';
import landing from './landing.js';

export const builtInTemplates = [corporate, saas, ecommerce, dashboard, portfolio, landing].map((t) => ({ ...t, builtIn: true }));

export function registerBuiltInTemplates(registry = TemplateRegistry) {
  for (const t of builtInTemplates) if (!registry.has(t.id)) registry.register(t);
  return registry;
}
