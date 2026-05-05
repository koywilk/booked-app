import { useParams } from 'react-router-dom';

/**
 * Customer-facing booking page.
 *
 * URL: /book/:shopSlug   (e.g. /book/mikes-barbershop)
 *
 * Phase 1: placeholder.
 * Phase 2 will:
 *   1. Look up the shop by slug from Firestore
 *   2. List active services from /shops/{shopId}/services
 *   3. Compute available time slots from businessHours + existing appointments
 *   4. On submit:
 *      - create or match a Customer doc
 *      - create an Appointment doc
 *      - Cloud Function fires the confirmation SMS via Twilio
 *
 * UI reference: booked-demo.jsx CustomerView (4-step flow + confirmation screen)
 */
export default function Book() {
  const { shopSlug } = useParams<{ shopSlug: string }>();

  return (
    <div className="min-h-screen bg-paper text-ink flex items-center justify-center px-6">
      <div className="max-w-md text-center">
        <div className="font-mono text-xs uppercase tracking-widest text-rust mb-4">
          Coming soon · Phase 2
        </div>
        <h1 className="font-serif text-4xl font-bold mb-4">
          Booking page for <em className="italic text-rust">{shopSlug}</em>
        </h1>
        <p className="text-ink-soft">
          The customer booking flow will live here. UI is already designed in{' '}
          <code className="font-mono text-sm bg-bone-warm px-1.5 py-0.5">
            booked-demo.jsx
          </code>
          ; this route gets wired up in Phase 2.
        </p>
      </div>
    </div>
  );
}
