import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { InsforgeProvider } from '@insforge/react';
import { BrowserRouter } from 'react-router-dom';
import { insforge } from './lib/insforge';
import App from './App.tsx';
import './index.css';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');

createRoot(rootElement).render(
  <StrictMode>
    <BrowserRouter>
      {/* @ts-ignore - SDK version mismatch in node_modules */}
      <InsforgeProvider client={insforge}>
        <App />
      </InsforgeProvider>
    </BrowserRouter>
  </StrictMode>
);
