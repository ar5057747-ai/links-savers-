import { useCallback, useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { SiteDataProvider, useSiteData } from './context/SiteDataContext';
import { AmbientBackdrop } from './components/AmbientBackdrop';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { LoadingScreen } from './components/LoadingScreen';
import { Navbar, type AppRoute } from './components/Navbar';
import { QrCodeModal } from './components/QrCodeModal';
import { AboutPage } from './pages/AboutPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AuthPage } from './pages/AuthPage';
import { HomePage } from './pages/HomePage';
import { SettingsPage } from './pages/SettingsPage';

function resolveRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  if (clean === '/about') return '/about';
  if (clean === '/auth') return '/auth';
  if (clean === '/admin') return '/admin';
  if (clean === '/settings') return '/settings';
  return '/';
}

function AppShell() {
  const { authReady, isAdmin } = useAuth();
  const { loading } = useSiteData();
  const [route, setRoute] = useState<AppRoute>(() => resolveRoute(window.location.pathname));
  const [qrOpen, setQrOpen] = useState(false);
  const [openAddSignal, setOpenAddSignal] = useState(0);

  const navigate = useCallback((nextRoute: AppRoute) => {
    setRoute(nextRoute);
    if (window.location.pathname !== nextRoute) {
      window.history.pushState({}, '', nextRoute);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenEditLinks = useCallback(
    (openAddForm = false) => {
      if (!isAdmin) {
        navigate('/auth');
        return;
      }
      if (openAddForm) {
        setOpenAddSignal((n) => n + 1);
      }
      navigate('/admin');
    },
    [isAdmin, navigate],
  );

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  if (!authReady || loading) {
    return <LoadingScreen />;
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-between" style={{ color: 'var(--text-primary)' }}>
      <AmbientBackdrop />

      <div>
        <Navbar currentRoute={route} onNavigate={navigate} />

        {route === '/' && (
          <HomePage
            onNavigate={navigate}
            onOpenQr={() => setQrOpen(true)}
            onOpenEditLinks={handleOpenEditLinks}
          />
        )}
        {route === '/about' && <AboutPage onNavigate={navigate} />}
        {route === '/auth' && <AuthPage onNavigate={navigate} />}
        {route === '/admin' && (
          <AdminDashboardPage onNavigate={navigate} openAddSignal={openAddSignal} />
        )}
        {route === '/settings' && <SettingsPage onNavigate={navigate} />}
      </div>

      <Footer onNavigate={navigate} onOpenQr={() => setQrOpen(true)} />
      <QrCodeModal open={qrOpen} onClose={() => setQrOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <SiteDataProvider>
          <AppShell />
        </SiteDataProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}
