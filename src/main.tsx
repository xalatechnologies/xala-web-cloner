import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import './styles/print-prose.css';
import './i18n/config';
import { initA11y } from './lib/a11y';
import { initChunkReloadListeners } from './lib/chunk-reload';

initChunkReloadListeners();
if (import.meta.env.DEV) initA11y();
ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
