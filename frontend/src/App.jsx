import { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { ThemeProvider } from './app/context/ThemeContext';
import { AuthProvider } from './app/context/AuthContext';
import { AppRouter } from './app/router';

const toastOptions = {
  duration: 4200,
  ariaProps: { role: 'status', 'aria-live': 'polite' },
  style: {
    background: 'rgb(var(--surface-overlay))',
    color: 'rgb(var(--text-main))',
    border: '1px solid rgb(var(--border))',
    borderRadius: 'var(--radius-control)',
    boxShadow: 'var(--shadow-overlay)',
    fontSize: '0.875rem',
  },
  success: { iconTheme: { primary: 'rgb(var(--completed))', secondary: 'rgb(var(--surface-overlay))' } },
  error: { ariaProps: { role: 'alert', 'aria-live': 'assertive' }, iconTheme: { primary: 'rgb(var(--danger))', secondary: 'rgb(var(--surface-overlay))' } },
};

function ServerWakeBanner() {
  const [waking, setWaking] = useState(false);

  useEffect(() => {
    const onWaking = () => setWaking(true);
    const onReady = () => setWaking(false);
    window.addEventListener('vscms_server_waking', onWaking);
    window.addEventListener('vscms_server_ready', onReady);
    return () => {
      window.removeEventListener('vscms_server_waking', onWaking);
      window.removeEventListener('vscms_server_ready', onReady);
    };
  }, []);

  if (!waking) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-1/2 z-50 -translate-x-1/2 rounded-pill border border-edge bg-surface-overlay px-4 py-2 text-xs font-medium text-ink shadow-overlay"
    >
      Waking up the server… free-tier cold starts can take up to 50 seconds.
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <BrowserRouter>
            <AppRouter />
            <ServerWakeBanner />
            <Toaster position="top-right" containerStyle={{ zIndex: 'var(--z-toast)' }} toastOptions={toastOptions} />
          </BrowserRouter>
        </AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
