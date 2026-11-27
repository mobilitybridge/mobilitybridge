import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, HashRouter } from 'react-router';
import App from './App';
import { isDemo } from './backend';
import './index.css';
import './lib/i18n';

// The demo build runs from any static file host, which can't route /admin/..., so it keeps the route after #.
const Router = isDemo ? HashRouter : BrowserRouter;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Router>
      <App />
    </Router>
  </StrictMode>,
);
