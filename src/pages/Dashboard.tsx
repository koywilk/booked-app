/**
 * Owner dashboard.
 *
 * URL: /dashboard   (auth required — gating added in Phase 2)
 *
 * Phase 1: placeholder.
 * Phase 2 will mirror booked-demo.jsx OwnerView:
 *   Tabs: Today / Customers / Messages / Automations / Settings
 *   - onSnapshot on /shops/{shopId}/appointments where date == today
 *   - onSnapshot on /shops/{shopId}/customers (paginated)
 *   - onSnapshot on /shops/{shopId}/messages (last 50)
 *   - Manual triggers for the 5 automations (calls Cloud Functions)
 *
 * Auth scope: every Firestore query MUST filter by the owner's shopId
 * (resolved from the auth context). Don't ship a dashboard query that
 * fetches across shops — that's how multi-tenancy bugs ship.
 */
export default function Dashboard() {
  return (
    <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-rust mb-4">
          Coming soon · Phase 2
        </div>
        <h1 className="font-serif text-4xl font-bold mb-4">
          Owner <em className="italic text-rust">dashboard</em>
        </h1>
        <p className="text-ink-soft">
          Today's appointments, customers, messages, and the 5 automations all
          land here. UI reference is{' '}
          <code className="font-mono text-sm bg-bone-warm px-1.5 py-0.5">
            booked-demo.jsx
          </code>
          .
        </p>
      </div>
    </div>
  );
}
