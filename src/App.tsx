import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Book from './pages/Book';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Onboarding from './pages/Onboarding';
import NotFound from './pages/NotFound';
import { RequireAuth } from './lib/auth';

/**
 * Top-level router for BOOKED.
 *
 * Public routes:
 *   /                  → marketing landing page
 *   /login             → owner sign-in
 *   /signup            → owner sign-up
 *   /book/:shopSlug    → customer-facing booking page
 *
 * Auth-gated routes (wrapped in <RequireAuth>):
 *   /onboarding        → first-time setup wizard (creates Shop doc)
 *   /dashboard         → owner dashboard
 *
 * The onboarding redirect logic lives in Dashboard.tsx — if a logged-in
 * user has no Shop yet, the dashboard bounces them to /onboarding.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/book/:shopSlug" element={<Book />} />

      <Route
        path="/onboarding"
        element={
          <RequireAuth>
            <Onboarding />
          </RequireAuth>
        }
      />
      <Route
        path="/dashboard"
        element={
          <RequireAuth>
            <Dashboard />
          </RequireAuth>
        }
      />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
