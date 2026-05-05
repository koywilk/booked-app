import { Routes, Route } from 'react-router-dom';
import Landing from './pages/Landing';
import Book from './pages/Book';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import NotFound from './pages/NotFound';

/**
 * Top-level router for BOOKED.
 *
 * Routes:
 *   /                  → marketing landing page (public)
 *   /login             → owner login (public)
 *   /book/:shopSlug    → customer-facing booking page (public)
 *   /dashboard         → owner dashboard (auth required — TODO)
 *
 * Auth-gating on /dashboard will be added in Phase 2 once Firebase
 * Auth is wired up. For now /dashboard renders a placeholder.
 */
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route path="/book/:shopSlug" element={<Book />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
