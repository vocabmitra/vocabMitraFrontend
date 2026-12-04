import { useEffect } from 'react';
import { useThemeStore } from './store/useThemeStore';
import { useUIStore } from './store/useUIStore';
import { useAuthStore } from './store/useAuthStore';
import { AUTH_TOKEN_KEY } from './utils/constants';
import { AppRouter } from './routes/AppRouter';
import { ToastContainer } from './components/common/Toast';
import { ErrorBoundary } from './components/common/ErrorBoundary';

function App() {
  const { initTheme } = useThemeStore();
  const { toasts, dismissToast } = useUIStore();

  useEffect(() => {
    initTheme();
  }, [initTheme]);

  // Cross-tab auth synchronization: log out or rehydrate if another tab updates auth storage
  useEffect(() => {
    const handleStorage = (e: StorageEvent) => {
      if (e.key === AUTH_TOKEN_KEY) {
        if (!e.newValue) {
          useAuthStore.getState().logout();
        } else {
          useAuthStore.persist.rehydrate();
        }
      } else if (e.key === 'vv-auth') {
        if (!e.newValue) {
          useAuthStore.getState().logout();
        } else {
          useAuthStore.persist.rehydrate();
        }
      }
    };

    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  return (
    <ErrorBoundary>
      <AppRouter />
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ErrorBoundary>
  );
}

export default App;
