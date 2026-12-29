import { MotionConfig } from 'framer-motion';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
    <BrowserRouter>
      <App />
      {/* Toast notifications, styled to match the theme */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: '#062a4a', color: '#ffffff' },
        }}
      />
    </BrowserRouter>
    </MotionConfig>
  </StrictMode>,
);

// Makes the app installable and able to open offline (production builds only)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((err) => console.warn('Offline support is off:', err));
}
