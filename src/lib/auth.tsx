/**
 * Auth context + helpers.
 *
 * Wraps Firebase Auth's onAuthStateChanged so React components can
 * subscribe to login state without each one calling Firebase directly.
 *
 * Exports:
 *   <AuthProvider>           — wraps the app (mounted in main.tsx)
 *   useAuth()                — { user, loading, signIn, signUp, signOut }
 *   <RequireAuth>            — route guard for /dashboard, /onboarding
 *
 * Phase 3 will add Google sign-in via signInWithPopup(GoogleAuthProvider).
 */

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { Navigate, useLocation } from 'react-router-dom';
import { auth } from './firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<User>;
  signUp: (email: string, password: string) => Promise<User>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  signIn: async () => {
    throw new Error('AuthProvider not mounted');
  },
  signUp: async () => {
    throw new Error('AuthProvider not mounted');
  },
  signOut: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const value: AuthContextValue = {
    user,
    loading,
    signIn: async (email, password) => {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      return cred.user;
    },
    signUp: async (email, password) => {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      return cred.user;
    },
    signOut: () => fbSignOut(auth),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}

/**
 * Route guard. Wrap protected pages:
 *   <Route path="/dashboard" element={<RequireAuth><Dashboard /></RequireAuth>} />
 *
 * - While auth state is loading, renders a tiny spinner so we don't flash login.
 * - Unauthenticated users are redirected to /login with a `from` state so we
 *   can bounce them back after they sign in.
 */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-ink-soft font-mono text-xs">
        Loading…
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <>{children}</>;
}
