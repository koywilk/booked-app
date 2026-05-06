import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth';
import { useOwnerShop } from '../lib/hooks';
import {
  createShop,
  createService,
  getShopBySlug,
} from '../lib/db';
import type { Day, Hours, Shop } from '../types/firestore';

/**
 * First-time onboarding wizard.
 *
 * Creates a Shop document for the logged-in user, plus a starter set of
 * Service docs. Once complete, redirects to /dashboard.
 *
 * Mirrors toolkit Section 8 (Client Intake Form) — collecting just enough to
 * make the booking page functional. Owner can refine in Settings later
 * (Phase 2.5 / Phase 5).
 *
 * UX choice: one long form, not multi-step. Foreman-on-a-weekend usability
 * means fewer clicks; we can split it into a wizard later if the form gets
 * unwieldy.
 */

const DAYS: { key: Day; label: string }[] = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
  { key: 'sun', label: 'Sun' },
];

const DEFAULT_HOURS: Record<Day, Hours> = {
  mon: { open: '09:00', close: '18:00' },
  tue: { open: '09:00', close: '18:00' },
  wed: { open: '09:00', close: '18:00' },
  thu: { open: '09:00', close: '18:00' },
  fri: { open: '09:00', close: '18:00' },
  sat: { open: '10:00', close: '16:00' },
  sun: { open: null, close: null }, // closed
};

interface DraftService {
  name: string;
  duration: number;
  price: number;
}

const STARTER_SERVICES: DraftService[] = [
  { name: 'Haircut', duration: 30, price: 35 },
  { name: 'Fade', duration: 45, price: 45 },
];

const slugify = (s: string) =>
  s
    .toLowerCase()
    .trim()
    .replace(/['']/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

export default function Onboarding() {
  const navigate = useNavigate();
  const { user, signOut } = useAuth();
  const { data: existingShop, loading: shopLoading } = useOwnerShop();

  // If the owner already has a shop, skip onboarding entirely.
  useEffect(() => {
    if (!shopLoading && existingShop) {
      navigate('/dashboard', { replace: true });
    }
  }, [shopLoading, existingShop, navigate]);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [slugTouched, setSlugTouched] = useState(false);
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [hours, setHours] = useState<Record<Day, Hours>>(DEFAULT_HOURS);
  const [services, setServices] = useState<DraftService[]>(STARTER_SERVICES);
  const [tone, setTone] = useState<'professional' | 'friendly' | 'casual'>(
    'friendly',
  );
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Auto-generate slug from name unless owner has typed in the slug field.
  useEffect(() => {
    if (!slugTouched) setSlug(slugify(name));
  }, [name, slugTouched]);

  const setDayClosed = (day: Day) => {
    setHours((h) => ({ ...h, [day]: { open: null, close: null } }));
  };

  const setDayOpen = (day: Day) => {
    setHours((h) => ({ ...h, [day]: { open: '09:00', close: '18:00' } }));
  };

  const updateHour = (day: Day, field: 'open' | 'close', value: string) => {
    setHours((h) => ({ ...h, [day]: { ...h[day], [field]: value } }));
  };

  const updateService = (
    idx: number,
    field: keyof DraftService,
    value: string | number,
  ) => {
    setServices((arr) =>
      arr.map((s, i) => (i === idx ? { ...s, [field]: value } : s)),
    );
  };

  const addService = () => {
    setServices((arr) => [...arr, { name: '', duration: 30, price: 30 }]);
  };

  const removeService = (idx: number) => {
    setServices((arr) => arr.filter((_, i) => i !== idx));
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      setError('Session expired. Please sign in again.');
      return;
    }
    if (services.length === 0) {
      setError('Add at least one service.');
      return;
    }
    if (services.some((s) => !s.name.trim())) {
      setError('Every service needs a name.');
      return;
    }

    setSubmitting(true);
    try {
      // Slug uniqueness check. With ~hundreds of shops on a Hobby tier this is fine;
      // Phase 4 will move this into a Cloud Function transaction once we hit scale.
      const existing = await getShopBySlug(slug);
      if (existing) {
        setError('That URL is already taken. Try a different shop name or edit the slug.');
        setSubmitting(false);
        return;
      }

      const shopData: Omit<Shop, 'id' | 'createdAt' | 'updatedAt'> = {
        slug,
        name: name.trim(),
        ownerName: name.trim(), // owner can refine in Settings later
        ownerUid: user.uid,
        phone,
        email: user.email || '',
        address,
        // Default to America/Denver (Koy's TZ) — Phase 2.5 will detect from browser.
        timezone:
          Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Denver',
        businessHours: hours,
        bookingLeadTimeMin: 15,
        bookingHorizonDays: 30,
        subscription: {
          plan: 'starter',
          status: 'trialing', // free until Stripe is wired in Phase 4
          renewsAt: null,
        },
        tone,
        emojiPolicy: 'sometimes',
      };

      const shop = await createShop(shopData);

      // Create all services in parallel so the user lands on the dashboard quickly.
      await Promise.all(
        services.map((s) =>
          createService(shop.id, {
            name: s.name.trim(),
            duration: s.duration,
            price: s.price,
            active: true,
          }),
        ),
      );

      navigate('/dashboard', { replace: true });
    } catch (err) {
      console.error('Onboarding failed:', err);
      setError(
        'Something went wrong saving your shop. Check your internet and try again.',
      );
      setSubmitting(false);
    }
  };

  if (shopLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-ink-soft font-mono text-xs">
        Loading…
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-paper text-ink py-12 px-6">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="font-serif font-black text-3xl mb-1">
          BOOKED<span className="text-rust">.</span>
        </div>
        <div className="font-mono text-xs uppercase tracking-widest text-ink-soft mb-8">
          Set up your shop
        </div>

        <h1 className="font-serif text-4xl font-bold mb-2">
          Tell us about <em className="italic text-rust">your shop.</em>
        </h1>
        <p className="text-ink-soft mb-10 max-w-xl">
          Two minutes of setup, then you're done. You can change anything later
          in Settings.
        </p>

        <form onSubmit={onSubmit} className="space-y-10">
          {/* Shop basics */}
          <section>
            <h2 className="font-serif text-2xl font-bold mb-4">The basics</h2>
            <div className="space-y-4">
              <Field label="Shop name">
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full border border-ink/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-rust"
                  placeholder="Mike's Barbershop"
                />
              </Field>
              <Field
                label="Booking URL"
                hint={`Customers will book at /book/${slug || 'your-slug'}`}
              >
                <input
                  type="text"
                  required
                  pattern="[a-z0-9-]+"
                  value={slug}
                  onChange={(e) => {
                    setSlugTouched(true);
                    setSlug(slugify(e.target.value));
                  }}
                  className="w-full border border-ink/20 bg-white px-3 py-2 text-sm font-mono focus:outline-none focus:border-rust"
                  placeholder="mikes-barbershop"
                />
              </Field>
              <Field label="Shop phone">
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full border border-ink/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-rust"
                  placeholder="(435) 555-0142"
                />
              </Field>
              <Field label="Address">
                <input
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full border border-ink/20 bg-white px-3 py-2 text-sm focus:outline-none focus:border-rust"
                  placeholder="412 N Main St, Brigham City"
                />
              </Field>
            </div>
          </section>

          {/* Hours */}
          <section>
            <h2 className="font-serif text-2xl font-bold mb-4">Hours</h2>
            <div className="space-y-2">
              {DAYS.map(({ key, label }) => {
                const h = hours[key];
                const closed = !h.open;
                return (
                  <div
                    key={key}
                    className="flex items-center gap-4 text-sm border border-ink/10 bg-white px-4 py-2"
                  >
                    <div className="w-12 font-mono text-xs uppercase">
                      {label}
                    </div>
                    {closed ? (
                      <>
                        <span className="text-ink-soft text-xs flex-1">Closed</span>
                        <button
                          type="button"
                          onClick={() => setDayOpen(key)}
                          className="font-mono text-[10px] uppercase tracking-widest text-rust"
                        >
                          Open this day
                        </button>
                      </>
                    ) : (
                      <>
                        <input
                          type="time"
                          value={h.open || ''}
                          onChange={(e) => updateHour(key, 'open', e.target.value)}
                          className="border border-ink/20 px-2 py-1 text-xs"
                        />
                        <span className="text-ink-soft text-xs">to</span>
                        <input
                          type="time"
                          value={h.close || ''}
                          onChange={(e) =>
                            updateHour(key, 'close', e.target.value)
                          }
                          className="border border-ink/20 px-2 py-1 text-xs"
                        />
                        <button
                          type="button"
                          onClick={() => setDayClosed(key)}
                          className="ml-auto font-mono text-[10px] uppercase tracking-widest text-ink-soft hover:text-rust"
                        >
                          Closed
                        </button>
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Services */}
          <section>
            <div className="flex items-end justify-between mb-4">
              <h2 className="font-serif text-2xl font-bold">Services</h2>
              <button
                type="button"
                onClick={addService}
                className="font-mono text-[10px] uppercase tracking-widest border-b border-ink hover:text-rust hover:border-rust pb-1"
              >
                + Add service
              </button>
            </div>
            <div className="space-y-2">
              {services.map((s, idx) => (
                <div
                  key={idx}
                  className="grid grid-cols-12 gap-2 items-center border border-ink/10 bg-white px-3 py-2"
                >
                  <input
                    type="text"
                    required
                    value={s.name}
                    onChange={(e) => updateService(idx, 'name', e.target.value)}
                    className="col-span-5 border border-ink/10 px-2 py-1 text-sm"
                    placeholder="Haircut"
                  />
                  <div className="col-span-3 flex items-center gap-1">
                    <input
                      type="number"
                      required
                      min={5}
                      step={5}
                      value={s.duration}
                      onChange={(e) =>
                        updateService(idx, 'duration', Number(e.target.value))
                      }
                      className="w-full border border-ink/10 px-2 py-1 text-sm"
                    />
                    <span className="text-[10px] text-ink-soft">min</span>
                  </div>
                  <div className="col-span-3 flex items-center gap-1">
                    <span className="text-ink-soft">$</span>
                    <input
                      type="number"
                      required
                      min={0}
                      value={s.price}
                      onChange={(e) =>
                        updateService(idx, 'price', Number(e.target.value))
                      }
                      className="w-full border border-ink/10 px-2 py-1 text-sm"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeService(idx)}
                    className="col-span-1 text-rust text-lg hover:opacity-70"
                    aria-label="Remove service"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </section>

          {/* Tone */}
          <section>
            <h2 className="font-serif text-2xl font-bold mb-4">
              How should your texts sound?
            </h2>
            <div className="grid grid-cols-3 gap-2">
              {(['professional', 'friendly', 'casual'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTone(t)}
                  className={`border px-4 py-3 text-sm capitalize ${
                    tone === t
                      ? 'border-rust bg-rust text-bone font-mono uppercase tracking-widest text-xs'
                      : 'border-ink/20 bg-white hover:border-ink'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-ink-soft mt-2">
              We'll use this to draft confirmation, reminder, and rebooking
              texts. You can override individual templates later.
            </p>
          </section>

          {/* Submit */}
          {error && (
            <div className="text-rust text-sm font-mono border border-rust px-4 py-3">
              {error}
            </div>
          )}
          <div className="flex items-center justify-between gap-4 pt-4">
            <button
              type="button"
              onClick={() => signOut().then(() => navigate('/'))}
              className="text-xs text-ink-soft underline hover:text-rust"
            >
              Sign out
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="bg-ink text-bone font-mono text-xs uppercase tracking-widest px-8 py-3 hover:bg-rust transition-colors disabled:opacity-50"
            >
              {submitting ? 'Setting up…' : 'Finish setup →'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-soft mb-1">
        {label}
      </div>
      {children}
      {hint && <div className="text-[10px] text-ink-soft mt-1">{hint}</div>}
    </label>
  );
}
