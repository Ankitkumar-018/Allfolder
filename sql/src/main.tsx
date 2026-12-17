import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import wasmUrl from 'sql.js/dist/sql-wasm-browser.wasm?url';
import { configureEngine } from '@/db/engine';
import { ThemeProvider } from '@/lib/theme';
import { ProgressProvider } from '@/progress/ProgressContext';
import { ConfirmProvider } from '@/components/ui';
import { App } from './App';
import '@fontsource-variable/inter';
import '@fontsource-variable/jetbrains-mono';
import './index.css';

// Tell sql.js where Vite put the SQLite WebAssembly binary.
configureEngine({ locateFile: () => wasmUrl, wasmUrl });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <ProgressProvider>
        <ConfirmProvider>
          <BrowserRouter>
            <App />
          </BrowserRouter>
        </ConfirmProvider>
      </ProgressProvider>
    </ThemeProvider>
  </StrictMode>,
);
