import {createRoot} from 'react-dom/client';
import {registerSW} from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

try {
  registerSW({
    immediate: true,
    onRegisterError() {
      // Ignore SW registration failures on restricted hosts or subpaths
    },
  });
} catch {
  // Never block initial app render if service worker API is unavailable
}

createRoot(document.getElementById('root')!).render(<App />);
