import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter } from 'react-router-dom';
import App from './App';
import './index.css';

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
      {/* Toast notifications, styled for dark mode */}
      <Toaster
        position="top-center"
        toastOptions={{
          style: { background: '#11163a', color: '#e2e8f0', border: '1px solid rgb(255 255 255 / 0.1)' },
        }}
      />
    </BrowserRouter>
  </StrictMode>,
);
