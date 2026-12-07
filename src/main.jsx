import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

/* ── One-time localStorage cleanup ──────────────────────────────
   Removes any keys that are NOT our two slim auth keys.
   This fixes the "exceeded quota" error caused by stale / oversized
   data written by earlier versions of the app.
   Safe to run on every startup — has no effect once storage is clean.
─────────────────────────────────────────────────────────────── */
;(function purgeStaleStorage() {
  const KEEP = new Set(['mehfil_admin_token', 'mehfil_admin_user']);
  try {
    Object.keys(localStorage).forEach((k) => {
      if (!KEEP.has(k)) localStorage.removeItem(k);
    });
  } catch {}
})();

const originalFetch = window.fetch;
window.fetch = function (url, options) {
  const apiBase = import.meta.env.VITE_API_URL || '';
  let finalUrl = url;
  if (typeof url === 'string' && url.startsWith('/api/')) {
    finalUrl = apiBase + url;
  }
  return originalFetch(finalUrl, options);
};

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
