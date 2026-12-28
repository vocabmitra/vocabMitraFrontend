import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ProtectedRoute } from './ProtectedRoute';
import { AdminRoute } from './AdminRoute';
import { useAuthStore } from '../store/useAuthStore';
import { AUTH_TOKEN_KEY } from '../utils/constants';
import { isNonEmptyToken, isTokenExpired } from '../utils/jwt';
import { isAdminRole } from '../types';
import { AnimatedBackground } from '../components/ui/AnimatedBackground';

// Lazy load pages for code splitting
const HomePage = lazy(() => import('../pages/HomePage'));
const VocabPage = lazy(() => import('../pages/VocabPage'));
const PlansPage = lazy(() => import('../pages/PlansPage'));
const AuthPage = lazy(() => import('../pages/AuthPage'));
const ResetPasswordPage = lazy(() => import('../pages/ResetPasswordPage'));
const OurApproachPage = lazy(() => import('../pages/OurApproachPage'));
const HowItWorksPage = lazy(() => import('../pages/HowItWorksPage'));
const FaqPage = lazy(() => import('../pages/FaqPage'));
const PaymentPolicyPage = lazy(() => import('../pages/PaymentPolicyPage'));
const ProfileLayout = lazy(() => import('../components/layout/ProfileLayout'));
const DashboardView = lazy(() => import('../pages/profile/DashboardView'));
const UserWordListPage = lazy(() => import('../features/profile/UserWordListPage'));
const PracticeSessionPage = lazy(() => import('../pages/PracticeSessionPage'));
const CuetFocusPage = lazy(() => import('../pages/profile/CuetFocusPage'));
const ProgressView = lazy(() => import('../pages/profile/ProgressView'));
const PracticeBookmarkSessionPage = lazy(() => import('../pages/PracticeBookmarkSessionPage'));
const SettingsPage = lazy(() => import('../pages/profile/SettingsPage'));
const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));

function LoadingFallback() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--bg)',
      }}
    >
      <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: '13px', color: 'var(--ink-soft)' }}>
        Loading…
      </div>
    </div>
  );
}

function AuthRedirect({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const storeToken = useAuthStore((s) => s.token);
  const token = storeToken || localStorage.getItem(AUTH_TOKEN_KEY);
  const hasValidSession = isNonEmptyToken(token) && !isTokenExpired(token) && (isAuthenticated || Boolean(user));

  if (hasValidSession) {
    return <Navigate to={isAdminRole(user?.role) ? '/admin' : '/profile'} replace />;
  }
  return <>{children}</>;
}

function BackgroundManager() {
  const location = useLocation();
  // Only hide the animated background glow on profile/dashboard and practice routes
  if (location.pathname.startsWith('/profile') || location.pathname.startsWith('/practice') || location.pathname.startsWith('/admin')) {
    return null;
  }
  return <AnimatedBackground />;
}

function NonAdminRoute({ children }: { children: React.ReactNode }) {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const storeToken = useAuthStore((s) => s.token);
  const token = storeToken || localStorage.getItem(AUTH_TOKEN_KEY);
  const hasValidSession = isNonEmptyToken(token) && !isTokenExpired(token) && (isAuthenticated || Boolean(user));
  const isAdmin = hasValidSession && isAdminRole(user?.role);

  if (isAdmin) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTo(0, 0);
    document.body.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <BackgroundManager />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public routes */}
          <Route path="/" element={<HomePage />} />
          <Route
            path="/vocabulary"
            element={
              <NonAdminRoute>
                <VocabPage />
              </NonAdminRoute>
            }
          />
          <Route
            path="/plans"
            element={
              <NonAdminRoute>
                <PlansPage />
              </NonAdminRoute>
            }
          />
          <Route path="/our-approach" element={<OurApproachPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/payment-policy" element={<PaymentPolicyPage />} />
          <Route path="/refund-policy" element={<Navigate to="/payment-policy" replace />} />

          {/* Auth — redirect away if already logged in */}
          <Route
            path="/auth"
            element={
              <AuthRedirect>
                <AuthPage />
              </AuthRedirect>
            }
          />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Protected routes — profile section */}
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfileLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardView />} />
            <Route path="bookmarks" element={<UserWordListPage mode="bookmarked" />} />
            <Route path="progress" element={<ProgressView />} />
            <Route path="learned" element={<ProgressView />} />
            <Route path="exam-focus" element={<CuetFocusPage />} />
            <Route path="cuet-focus" element={<Navigate to="/profile/exam-focus" replace />} />
            <Route path="plans" element={<Navigate to="/plans" replace />} />
            <Route path="settings" element={<SettingsPage />} />
          </Route>

          {/* Protected route — Practice Reel Session */}
          <Route
            path="/practice"
            element={
              <ProtectedRoute>
                <PracticeSessionPage />
              </ProtectedRoute>
            }
          />

          {/* Protected route — Practice Bookmark Session */}
          <Route
            path="/practice/bookmark"
            element={
              <ProtectedRoute>
                <PracticeBookmarkSessionPage />
              </ProtectedRoute>
            }
          />

          {/* Protected Route — Admin Console */}
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminDashboardPage />
              </AdminRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
