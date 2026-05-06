import { Link } from 'react-router-dom';
import type { ReactNode } from 'react';

/**
 * Shared layout for /login and /signup so the editorial branding stays
 * consistent and we don't duplicate boilerplate.
 *
 * Renders the BOOKED. logo at top, a centered card with whatever children
 * the page needs, and a small footer link to the alternate flow.
 */
export default function AuthShell({
  title,
  subtitle,
  altText,
  altHref,
  altLabel,
  children,
}: {
  title: string;
  subtitle?: string;
  altText: string;
  altHref: string;
  altLabel: string;
  children: ReactNode;
}) {
  return (
    <div className="min-h-screen bg-paper text-ink flex flex-col items-center justify-center px-6">
      <Link to="/" className="font-serif font-black text-4xl mb-1">
        BOOKED<span className="text-rust">.</span>
      </Link>
      <div className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-10">
        {title}
      </div>

      <div className="w-full max-w-sm">
        {subtitle && (
          <p className="text-center text-ink-soft text-sm mb-6">{subtitle}</p>
        )}
        <div className="border border-ink/10 bg-white p-8">{children}</div>
        <p className="text-center text-xs text-ink-soft mt-6">
          {altText}{' '}
          <Link
            to={altHref}
            className="font-mono uppercase tracking-widest border-b border-ink hover:text-rust hover:border-rust"
          >
            {altLabel}
          </Link>
        </p>
      </div>
    </div>
  );
}
