import { createContext, useContext } from 'react';

/**
 * Shared render context. `editor` is null in production; the visual builder provides
 * a NodeWrapper and inline-edit callbacks here, so widgets never import editor code.
 */
export const RenderContext = createContext({
  mode: 'production',
  registry: null,
  editor: null,
  library: {},
});

export const useRenderContext = () => useContext(RenderContext);
export const useIsEditor = () => Boolean(useContext(RenderContext).editor);
