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

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <AuthProvider>
          <BrowserRouter>
            <AppRouter />
            <Toaster position="top-right" containerStyle={{ zIndex: 'var(--z-toast)' }} toastOptions={toastOptions} />
          </BrowserRouter>
        </AuthProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
