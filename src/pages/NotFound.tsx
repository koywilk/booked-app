import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-rust mb-4">
          404
        </div>
        <h1 className="font-serif text-5xl font-bold mb-4">
          Nothing on the <em className="italic text-rust">calendar.</em>
        </h1>
        <p className="text-ink-soft mb-8">That page doesn't exist.</p>
        <Link
          to="/"
          className="font-mono text-xs uppercase tracking-widest border-b border-ink pb-1 hover:text-rust hover:border-rust"
        >
          Back home →
        </Link>
      </div>
    </div>
  );
}
