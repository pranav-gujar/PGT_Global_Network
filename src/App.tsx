import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, useNavigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { useScrollToTop } from './hooks/useScrollToTop';
import { usePageLoading } from './hooks/usePageLoading';
import { supabase } from './lib/supabase';
import AnimatedBackground from './components/AnimatedBackground';
import LoadingSpinner from './components/LoadingSpinner';
import Navbar from './components/Navbar';
import ScrollToTop from './components/ScrollToTop';
import CookieConsent from './components/CookieConsent';
import PgtAssistant from './components/PgtAssistant';
import Home from './pages/Home';
import Footer from './components/Footer';
import ErrorBoundary from './components/ErrorBoundary';
import ProtectedRoute from './components/ProtectedRoute';

// Lazy-loaded pages for route-level code splitting
const About = lazy(() => import('./pages/About'));
const Programs = lazy(() => import('./pages/Programs'));
const Timeline = lazy(() => import('./pages/Timeline'));
const Impact = lazy(() => import('./pages/Impact'));
const Gallery = lazy(() => import('./pages/Gallery'));
const Articles = lazy(() => import('./pages/Articles'));
const ArticleDetail = lazy(() => import('./pages/ArticleDetail'));
const Careers = lazy(() => import('./pages/Careers'));
const Contact = lazy(() => import('./pages/Contact'));
const ProgramDetail = lazy(() => import('./pages/ProgramDetail'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Apply = lazy(() => import('./pages/Apply'));
const Ventures = lazy(() => import('./pages/Ventures'));
const NotFound = lazy(() => import('./pages/NotFound'));
const ErrorPage = lazy(() => import('./pages/ErrorPage'));

// Auth Pages
const SignIn = lazy(() => import('./pages/auth/SignIn'));
const SignUp = lazy(() => import('./pages/auth/SignUp'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const VerifyEmail = lazy(() => import('./pages/auth/VerifyEmail'));

// Admin Portal Root (loaded only on /admin/*)
const AdminRoot = lazy(() => import('./admin/AdminRoot'));

const AppContent = () => {
  useScrollToTop();
  const loading = usePageLoading();
  const location = useLocation();
  const navigate = useNavigate();

  // Listen for recovery event callbacks
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        navigate('/reset-password', { replace: true });
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  const isAdminPage = location.pathname.startsWith('/admin');
  const isAuthPage = ['/signin', '/signup', '/forgot-password', '/reset-password', '/verify-email'].includes(location.pathname);
  const isPublicChrome = !isAuthPage && !isAdminPage;
  
  return (
    <>
      {!isAdminPage && (
        <a 
          href="#main-content" 
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:px-4 focus:py-2 focus:bg-indigo-600 focus:text-white focus:rounded-lg focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-indigo-400"
        >
          Skip to main content
        </a>
      )}
      {!isAdminPage && loading && <LoadingSpinner />}
      {isPublicChrome && <Navbar />}
      <main id="main-content" tabIndex={-1} className="outline-none">
        <ErrorBoundary>
          <Suspense fallback={<LoadingSpinner />}>
            <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/programs" element={<Programs />} />
            <Route path="/timeline" element={<Timeline />} />
            <Route path="/impact" element={<Impact />} />
            <Route path="/programs/:programId" element={<ProgramDetail />} />
            <Route path="/gallery" element={<Gallery />} />
            <Route path="/articles" element={<Articles />} />
            <Route path="/articles/:slug" element={<ArticleDetail />} />
            <Route path="/careers" element={<Careers />} />
            <Route path="/ventures" element={<Ventures />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/cookies" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            
            {/* Auth routes */}
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/verify-email" element={<VerifyEmail />} />
            
            {/* Protected routes */}
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/apply" element={<ProtectedRoute><Apply /></ProtectedRoute>} />

            {/* Stealth Admin Portal (Founder Only) */}
            <Route path="/admin/*" element={<AdminRoot />} />

            {/* Error and fallback routes */}
            <Route path="/error" element={<ErrorPage />} />
            <Route path="*" element={<NotFound />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </main>
      {isPublicChrome && <Footer />}
      {isPublicChrome && <ScrollToTop />}
      {!isAdminPage && <CookieConsent />}
      {!isAdminPage && <PgtAssistant />}
      <Toaster 
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--card)',
            color: 'var(--foreground)',
            border: '1px solid var(--border)',
            borderRadius: '12px',
          }
        }}
      />
    </>
  );
};

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <Router>
            <AnimatedBackground />
            <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
              <AppContent />
            </div>
          </Router>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;