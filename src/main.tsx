import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Register Service Worker safely only in top-level production contexts
// so strict-mode sandboxed preview iframes never throw registration errors.
if (import.meta.env.PROD && typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  let isTopLevel = false;
  try {
    isTopLevel = window.self === window.top;
  } catch {
    isTopLevel = false;
  }
  if (isTopLevel) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', {scope: '/'}).catch(() => {
        // Ignore registration failures in restricted browser contexts
      });
    });
  }
}

createRoot(document.getElementById('root')!).render(<App />);
