import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import ScrollToTop from './components/ScrollToTop';
import { AdminAuthProvider } from './context/AdminAuthContext';
import ProtectedAdminRoute from './components/admin/ProtectedAdminRoute';
import AdminLayout from './components/admin/AdminLayout';

// ─── Public Pages ─────────────────────────────────────────────────────────────
const Home          = lazy(() => import('./pages/Home'));
const Services      = lazy(() => import('./pages/Services'));
const ServiceDetail = lazy(() => import('./pages/ServiceDetail'));
const Portfolio     = lazy(() => import('./pages/Portfolio'));
const Packages      = lazy(() => import('./pages/Packages'));
const About         = lazy(() => import('./pages/About'));
const Contact       = lazy(() => import('./pages/Contact'));
const PlanEvent     = lazy(() => import('./pages/PlanEvent'));

// ─── Admin Pages ──────────────────────────────────────────────────────────────
const AdminLogin        = lazy(() => import('./pages/admin/AdminLogin'));
const AdminDashboard    = lazy(() => import('./pages/admin/AdminDashboard'));
const AdminInquiries    = lazy(() => import('./pages/admin/AdminInquiries'));
const AdminBookings     = lazy(() => import('./pages/admin/AdminBookings'));
const AdminServices     = lazy(() => import('./pages/admin/AdminServices'));
const AdminPackages     = lazy(() => import('./pages/admin/AdminPackages'));
const AdminPortfolio    = lazy(() => import('./pages/admin/AdminPortfolio'));
const AdminClients      = lazy(() => import('./pages/admin/AdminClients'));
const AdminTeam         = lazy(() => import('./pages/admin/AdminTeam'));
const AdminReviews      = lazy(() => import('./pages/admin/AdminReviews'));
const AdminSettings     = lazy(() => import('./pages/admin/AdminSettings'));
const AdminDeals        = lazy(() => import('./pages/admin/AdminDeals'));
const AdminNotifications  = lazy(() => import('./pages/admin/AdminNotifications'));
const AdminActivityLogs   = lazy(() => import('./pages/admin/AdminActivityLogs'));
const AdminAppearance     = lazy(() => import('./pages/admin/AdminAppearance'));
const AdminForgotPassword = lazy(() => import('./pages/admin/AdminForgotPassword'));
const AdminVerifyCode     = lazy(() => import('./pages/admin/AdminVerifyCode'));
const AdminResetPassword  = lazy(() => import('./pages/admin/AdminResetPassword'));

// ─── Page Loader ──────────────────────────────────────────────────────────────
function PageLoader() {
  return (
    <div style={{
      minHeight: '100vh', background: 'var(--pearl)',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '24px', textAlign: 'center',
    }}>
      <div style={{
        width: '44px', height: '44px', borderRadius: '50%',
        border: '2px solid var(--border)',
        borderTop: '2px solid var(--gold)',
        animation: 'spin .8s linear infinite',
        marginBottom: '20px',
      }} />
      <span style={{
        fontFamily: '"Cormorant Garamond", serif',
        fontSize: '24px', letterSpacing: '0.12em',
        fontWeight: 400, color: 'var(--heading)', display: 'block',
      }}>
        MEHFIL
      </span>
      <span style={{
        fontFamily: '"Inter", sans-serif',
        fontSize: '9px', letterSpacing: '0.3em',
        fontWeight: 600, color: 'var(--gold)',
        textTransform: 'uppercase', marginTop: '6px',
      }}>
        BEYOND THE ORDINARY
      </span>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

// ─── App ──────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AdminAuthProvider>
      <Router>
        <ScrollToTop />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 4000,
            style: {
              background: 'var(--pearl)',
              color: 'var(--heading)',
              border: '1px solid var(--border)',
              fontFamily: '"Inter", sans-serif',
              fontSize: '13px',
              borderRadius: '12px',
              boxShadow: '0 8px 24px rgba(72,59,35,.12)',
            },
            success: { iconTheme: { primary: 'var(--olive)',  secondary: 'var(--pearl)' } },
            error:   { iconTheme: { primary: '#c0392b',       secondary: 'var(--pearl)' } },
          }}
        />

        <Suspense fallback={<PageLoader />}>
          <Routes>
            {/* ── Public Website ──────────────────────────────────── */}
            <Route path="/"               element={<Home />} />
            <Route path="/services"       element={<Services />} />
            <Route path="/services/:slug" element={<ServiceDetail />} />
            <Route path="/portfolio"      element={<Portfolio />} />
            <Route path="/packages"       element={<Packages />} />
            <Route path="/about"          element={<About />} />
            <Route path="/contact"        element={<Contact />} />
            <Route path="/plan-event"     element={<PlanEvent />} />

            {/* ── Aliases ─────────────────────────────────────────── */}
            <Route path="/pricing"     element={<Navigate to="/packages"   replace />} />
            <Route path="/plan"        element={<Navigate to="/plan-event" replace />} />
            <Route path="/inquire"     element={<Navigate to="/plan-event" replace />} />
            <Route path="/help-center" element={<Navigate to="/contact"    replace />} />

            {/* ── Admin Auth (no layout) ──────────────────────────── */}
            <Route path="/admin/login"           element={<AdminLogin />} />
            <Route path="/admin/forgot-password" element={<AdminForgotPassword />} />
            <Route path="/admin/verify-code"     element={<AdminVerifyCode />} />
            <Route path="/admin/reset-password"  element={<AdminResetPassword />} />
            <Route path="/admin"                 element={<Navigate to="/admin/dashboard" replace />} />

            {/* ── Protected Admin Routes (with AdminLayout) ───────── */}
            <Route
              path="/admin"
              element={
                <ProtectedAdminRoute>
                  <AdminLayout />
                </ProtectedAdminRoute>
              }
            >
              <Route path="dashboard"     element={<AdminDashboard />} />
              <Route path="inquiries"     element={<AdminInquiries />} />
              <Route path="bookings"      element={<AdminBookings />} />
              <Route path="events"        element={<Navigate to="/admin/bookings" replace />} />
              <Route path="services"      element={<AdminServices />} />
              <Route path="packages"      element={<AdminPackages />} />
              <Route path="portfolio"     element={<AdminPortfolio />} />
              <Route path="clients"       element={<AdminClients />} />
              <Route path="team"          element={<AdminTeam />} />
              <Route path="reviews"       element={<AdminReviews />} />
              <Route path="deals"         element={<AdminDeals />} />
              <Route path="notifications" element={<AdminNotifications />} />
              <Route path="activity-logs" element={<AdminActivityLogs />} />
              <Route path="appearance"    element={<AdminAppearance />} />
              <Route path="settings"      element={<AdminSettings />} />
            </Route>

            {/* ── Catch All ───────────────────────────────────────── */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AdminAuthProvider>
  );
}
