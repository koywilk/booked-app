import { useState, type FormEvent } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import AuthShell from '../components/AuthShell';

/**
 * Owner sign-in.
 *
 * On success: bounces to wherever the RequireAuth guard redirected from
 * (default /dashboard). Dashboard handles the no-shop-yet → /onboarding case.
 */
export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { signIn } = useAuth();

  // RequireAuth saves the original destination here when redirecting unauthed users.
  const redirectTo =
    (location.state as { from?: { pathname: string } } | null)?.from
      ?.pathname || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await signIn(email, password);
      navigate(redirectTo, { replace: true });
    } catch (err) {
      // Firebase Auth errors expose `.code` like "auth/wrong-password" — keep
      // the user-facing message generic so we don't leak whether an email exists.
      setError('Email or password is incorrect.');
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Owner sign in"
      altText="No account yet?"
      altHref="/signup"
      altLabel="Sign up"
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <div className="font-mono text-[10px] uppercase tracking-widest text-ink-soft mb-1">
            Email
          </div>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border border-ink/20 bg-paper px-3 py-2 text-sm focus:outline-none focus:border-rust"
            autoComplete="email"
          />
        </label>
        <label className="block">
          <div className="font-mono text-[10px] uppercase tracking-widest text-ink-soft mb-1">
            Password
          </div>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 bg-paper px-3 py-2 text-sm focus:outline-none focus:border-rust"
            autoComplete="current-password"
          />
        </label>
        {error && (
          <div className="text-rust text-xs font-mono">{error}</div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink text-bone font-mono text-xs uppercase tracking-widest py-3 hover:bg-rust transition-colors disabled:opacity-50"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
    </AuthShell>
  );
}
