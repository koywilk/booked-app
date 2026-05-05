/**
 * Auth context + useAuth hook.
 *
 * Wraps Firebase Auth's onAuthStateChanged so React components can
 * subscribe to login state without each one calling Firebase directly.
 *
 * Usage:
 *   <AuthProvider><App /></AuthProvider>
 *   const { user, loading, signOut } = useAuth();
 *
 * Phase 2 will add:
 *   - useShop() hook that returns the Shop document for the logged-in user
 *   - <RequireAuth> wrapper for /dashboard and other gated routes
 */

import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import {
  onAuthStateChanged,
  signOut as fbSignOut,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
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
    signOut: () => fbSignOut(auth),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
