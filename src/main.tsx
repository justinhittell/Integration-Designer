import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ReactFlowProvider } from '@xyflow/react';
import { App } from './App';

// Global styles — theme-neutral only. Anything color-bearing (body bg/text,
// scrollbars, React Flow control icons) is emitted from App.tsx instead so it
// tracks the active theme; hardcoding it here left the light theme with
// near-white control icons on a near-white surface.
const style = document.createElement('style');
style.textContent = `
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: system-ui, sans-serif; }
  ::-webkit-scrollbar { width: 6px; height: 6px; }
  ::-webkit-scrollbar-thumb { border-radius: 3px; }
  .react-flow__edge-path { cursor: pointer; }
`;
document.head.appendChild(style);

const root = document.getElementById('root')!;
createRoot(root).render(
  <StrictMode>
    <ReactFlowProvider>
      <App />
    </ReactFlowProvider>
  </StrictMode>
);
