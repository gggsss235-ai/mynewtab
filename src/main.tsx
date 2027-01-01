import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

if (
  typeof window !== 'undefined' &&
  'serviceWorker' in navigator &&
  window.location.protocol !== 'chrome-extension:' &&
  (window.location.protocol === 'https:' ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1')
) {
  window.addEventListener('load', () => {
    const swUrl = import.meta.env.DEV ? './dev-sw.js?dev-sw' : './sw.js';
    const hadController = Boolean(navigator.serviceWorker.controller);
    let reloadedForUpdate = false;

    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloadedForUpdate) return;
      reloadedForUpdate = true;
      window.location.reload();
    });

    navigator.serviceWorker
      .register(swUrl, {
        type: import.meta.env.DEV ? 'module' : 'classic',
        scope: './',
      })
      .then((reg) => {
        reg.update().catch(() => {
          // Ignore transient update check failures offline
        });
      })
      .catch(() => {
        // Ignore SW registration errors in restricted previews
      });
  });
}

createRoot(document.getElementById('root')!).render(<App />);
