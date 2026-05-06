import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import AuthShell from '../components/AuthShell';

/**
 * Owner sign-up.
 *
 * Creates a Firebase Auth user only — the Shop doc gets created in the
 * onboarding wizard so we can collect shop name/slug/hours/services in
 * a single flow without a half-formed shop hanging around if the user bounces.
 *
 * Phase 4 will add Stripe checkout BEFORE this page (paid plan picked,
 * subscription created, then signup), but the email/password flow stays.
 */
export default function Signup() {
  const navigate = useNavigate();
  const { signUp } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await signUp(email, password);
      // No shop doc yet — onboarding wizard creates it.
      navigate('/onboarding', { replace: true });
    } catch (err) {
      const code = (err as { code?: string }).code;
      if (code === 'auth/email-already-in-use') {
        setError('An account with this email already exists. Try signing in.');
      } else if (code === 'auth/invalid-email') {
        setError('That doesn\'t look like a valid email.');
      } else {
        setError('Couldn\'t create the account. Try again in a moment.');
      }
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your shop account"
      subtitle="One owner per account. We'll set up your shop on the next screen."
      altText="Already have an account?"
      altHref="/login"
      altLabel="Sign in"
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
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border border-ink/20 bg-paper px-3 py-2 text-sm focus:outline-none focus:border-rust"
            autoComplete="new-password"
          />
          <div className="text-[10px] text-ink-soft mt-1">
            8 characters minimum.
          </div>
        </label>
        {error && (
          <div className="text-rust text-xs font-mono">{error}</div>
        )}
        <button
          type="submit"
          disabled={submitting}
          className="w-full bg-ink text-bone font-mono text-xs uppercase tracking-widest py-3 hover:bg-rust transition-colors disabled:opacity-50"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
    </AuthShell>
  );
}
