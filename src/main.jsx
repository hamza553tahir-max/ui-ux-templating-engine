import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { setupEngine } from './setup.js';
import { registerBuiltInControls } from './editor/components/controls/index.jsx';
import { ThemeRegistry } from './engine/ThemeEngine.js';
import { useSiteStore } from './editor/store/siteStore.js';
import App from './App.jsx';
import './styles/editor.css';

setupEngine();
registerBuiltInControls();
// Re-register custom themes saved from the editor.
for (const theme of useSiteStore.getState().site.customThemes || []) {
  if (!ThemeRegistry.has(theme.id)) ThemeRegistry.createTheme(theme);
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
