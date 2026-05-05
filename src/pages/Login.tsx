/**
 * Owner login page.
 *
 * URL: /login   (public)
 *
 * Phase 1: placeholder.
 * Phase 2: email/password + Google sign-in via Firebase Auth.
 * On success: redirect to /dashboard.
 */
export default function Login() {
  return (
    <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-6">
      <div className="max-w-sm w-full">
        <div className="font-serif font-black text-4xl mb-2">
          BOOKED<span className="text-rust">.</span>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-8">
          Owner sign in
        </div>
        <div className="border border-ink/10 bg-white p-8 text-center text-sm text-ink-soft">
          Auth will be wired up in Phase 2 (Firebase email/password + Google).
        </div>
      </div>
    </div>
  );
}
