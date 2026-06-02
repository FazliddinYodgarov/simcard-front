import { useEffect, useState } from 'react';
import { Provider } from 'react-redux';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from 'react-hot-toast';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { store } from './store';
import { useTheme } from './hooks/useTheme';
import { useAuth } from './hooks/useAuth';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import TashkilotlarPage from './pages/TashkilotlarPage';
import BolimlarPage from './pages/BolimlarPage';
import XodimlarPage from './pages/XodimlarPage';
import SimCardsPage from './pages/SimCardsPage';
import MobileOperatorsPage from './pages/MobileOperatorsPage';
import PhoneNumberTypesPage from './pages/PhoneNumberTypesPage';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Protected Route Component
function ProtectedRoute({ children }) {
  const auth = useAuth();
  if (!auth.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

// Shared Layout: Sidebar + Header + main content
function AppLayout() {
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Header
          isMobileOpen={isMobileOpen}
          onMobileMenuToggle={() => setIsMobileOpen((v) => !v)}
        />
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  const { mode } = useTheme();
  const auth = useAuth();

  useEffect(() => {
    if (mode === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [mode]);

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Route */}
        <Route
          path="/login"
          element={auth.isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />}
        />

        {/* Protected Layout Routes */}
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/" element={<DashboardPage />} />
          <Route path="/tashkilotlar" element={<TashkilotlarPage />} />
          <Route path="/bolimlar" element={<BolimlarPage />} />
          <Route path="/xodimlar" element={<XodimlarPage />} />
          <Route path="/sim-cards" element={<SimCardsPage />} />
          <Route path="/mobile-operators" element={<MobileOperatorsPage />} />
          <Route path="/phone-number-types" element={<PhoneNumberTypesPage />} />

          {/* === TODO: Yangi sahifalarni shu yerga qo'shing === */}
          {/* <Route path="/vehicles"      element={<VehiclesPage />} /> */}
          {/* <Route path="/barriers"      element={<BarriersPage />} /> */}
          {/* <Route path="/access-control" element={<AccessControlPage />} /> */}
          {/* <Route path="/reports"       element={<ReportsPage />} /> */}
          {/* <Route path="/settings"      element={<SettingsPage />} /> */}
        </Route>

        {/* Fallback */}
        <Route
          path="*"
          element={<Navigate to={auth.isAuthenticated ? '/' : '/login'} replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Provider store={store}>
        <AppContent />
        <Toaster
          position="bottom-right"
          gutter={12}
          containerStyle={{ bottom: 20 }}
          toastOptions={{
            duration: 4000,
            style: {
              background: 'rgba(54, 54, 54, 0.95)',
              color: '#fff',
              backdropFilter: 'blur(8px)',
              WebkitBackdropFilter: 'blur(8px)',
            },
            success: { duration: 3000, iconTheme: { primary: '#10b981', secondary: '#fff' } },
            error:   { duration: 5000, iconTheme: { primary: '#ef4444', secondary: '#fff' } },
          }}
        />
      </Provider>
    </QueryClientProvider>
  );
}

export default App;
