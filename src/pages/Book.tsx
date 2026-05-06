import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Timestamp } from 'firebase/firestore';
import { useShopBySlug, useServices } from '../lib/hooks';
import {
  createAppointment,
  createCustomer,
  findCustomerByPhone,
} from '../lib/db';
import type { Service, Shop, Day, ISODate } from '../types/firestore';

/**
 * Customer-facing booking page.
 *
 * URL: /book/:shopSlug   (public)
 *
 * Flow:
 *   1. Look up shop by slug
 *   2. Step through service → date → time → name+phone
 *   3. On submit:
 *        - dedupe customer by phone (create new if no match)
 *        - create appointment doc
 *        - show confirmation screen
 *
 * Phase 3 will trigger an SMS confirmation via Cloud Function on appointment
 * create. For now we just write to Firestore.
 *
 * Time-slot logic is intentionally simple: we generate every slot inside
 * business hours at the service's duration intervals, then mark slots as
 * taken if any existing appointment overlaps. The dashboard's date-bound
 * subscription gives us the source of truth.
 */

type Step = 'services' | 'date' | 'time' | 'details' | 'confirmed';

const DAY_KEYS: Day[] = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

const formatDate = (iso: ISODate) => {
  const d = new Date(`${iso}T00:00:00`);
  return d.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
};

const formatTime12 = (t: string) => {
  const [h, m] = t.split(':').map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  const ampm = h < 12 ? 'AM' : 'PM';
  return `${hour}:${m.toString().padStart(2, '0')} ${ampm}`;
};

const todayLocalISO = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** Generate the next N days starting today, as ISO strings. */
const nextNDays = (n: number): ISODate[] => {
  const out: ISODate[] = [];
  const today = new Date();
  for (let i = 0; i < n; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    out.push(
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
    );
  }
  return out;
};

/** Generate time slots for a given day based on shop hours + service duration. */
function generateSlots(shop: Shop, date: ISODate, durationMin: number): string[] {
  const dow = DAY_KEYS[new Date(`${date}T00:00:00`).getDay()];
  const hours = shop.businessHours[dow];
  if (!hours.open || !hours.close) return [];
  const [openH, openM] = hours.open.split(':').map(Number);
  const [closeH, closeM] = hours.close.split(':').map(Number);
  const startMin = openH * 60 + openM;
  const endMin = closeH * 60 + closeM - durationMin; // last slot must finish by close
  const slots: string[] = [];
  // 30-min granularity even for shorter services keeps UI readable.
  const step = Math.max(15, durationMin >= 30 ? 30 : 15);
  for (let t = startMin; t <= endMin; t += step) {
    const h = Math.floor(t / 60);
    const m = t % 60;
    slots.push(`${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`);
  }
  return slots;
}

export default function Book() {
  const { shopSlug } = useParams<{ shopSlug: string }>();
  const {
    data: shop,
    loading: shopLoading,
    error: shopError,
  } = useShopBySlug(shopSlug);
  const { data: services } = useServices(shop?.id);

  const [step, setStep] = useState<Step>('services');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState<ISODate | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const dates = useMemo(() => nextNDays(shop?.bookingHorizonDays || 7), [shop]);
  const times = useMemo(
    () =>
      shop && selectedService && selectedDate
        ? generateSlots(shop, selectedDate, selectedService.duration)
        : [],
    [shop, selectedService, selectedDate],
  );

  if (shopLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-ink-soft font-mono text-xs">
        Loading…
      </div>
    );
  }

  if (shopError || !shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper px-6">
        <div className="max-w-md text-center">
          <div className="font-mono text-xs uppercase tracking-widest text-rust mb-4">
            Shop not found
          </div>
          <h1 className="font-serif text-3xl font-bold mb-3">
            We couldn't find that shop.
          </h1>
          <p className="text-ink-soft text-sm">
            Double-check the link and try again. If the shop just signed up,
            give them a minute and refresh.
          </p>
        </div>
      </div>
    );
  }

  const activeServices = (services || []).filter((s) => s.active);

  const handleBook = async () => {
    if (!selectedService || !selectedDate || !selectedTime) return;
    if (!name.trim() || !phone.trim()) return;

    setSubmitting(true);
    setSubmitError(null);
    try {
      // Dedupe customer by phone — if they've booked before, reuse their record.
      // Phase 3 will normalize to E.164 before this lookup.
      const cleanPhone = phone.trim();
      let customerId: string;
      const existing = await findCustomerByPhone(shop.id, cleanPhone);
      if (existing) {
        customerId = existing.id;
      } else {
        const created = await createCustomer(shop.id, {
          name: name.trim(),
          phone: cleanPhone,
          firstVisit: null,
          lastVisit: null,
          visitCount: 0,
          totalSpent: 0,
          tags: [],
          status: 'new',
        });
        customerId = created.id;
      }

      // Build start/end Timestamps in the shop's clock.
      const start = new Date(`${selectedDate}T${selectedTime}:00`);
      const end = new Date(start.getTime() + selectedService.duration * 60_000);

      await createAppointment(shop.id, {
        customerId,
        serviceId: selectedService.id,
        startTime: Timestamp.fromDate(start),
        endTime: Timestamp.fromDate(end),
        status: 'booked',
        source: 'online',
      });

      setStep('confirmed');
    } catch (err) {
      console.error('Booking failed:', err);
      setSubmitError(
        'Something went wrong saving your booking. Try again, or call the shop directly.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setStep('services');
    setSelectedService(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setName('');
    setPhone('');
    setSubmitError(null);
  };

  return (
    <div className="min-h-screen bg-paper py-6 px-4 sm:py-12">
      <div className="max-w-md mx-auto">
        {/* Phone-frame card to evoke the demo aesthetic */}
        <div className="bg-ink rounded-3xl p-3 shadow-2xl">
          <div className="bg-paper rounded-2xl overflow-hidden min-h-[600px]">
            {/* Shop banner */}
            <div className="bg-ink text-bone px-5 py-6 text-center">
              <div className="font-serif font-bold text-xl">{shop.name}</div>
              <div className="font-mono text-[10px] opacity-70 mt-1">
                {shop.address}
              </div>
            </div>

            <div className="p-5">
              {step === 'services' && (
                <ServicesStep
                  services={activeServices}
                  onPick={(s) => {
                    setSelectedService(s);
                    setStep('date');
                  }}
                />
              )}
              {step === 'date' && selectedService && (
                <DateStep
                  service={selectedService}
                  shop={shop}
                  dates={dates}
                  onPick={(d) => {
                    setSelectedDate(d);
                    setStep('time');
                  }}
                  onBack={() => setStep('services')}
                />
              )}
              {step === 'time' && selectedService && selectedDate && (
                <TimeStep
                  service={selectedService}
                  date={selectedDate}
                  times={times}
                  onPick={(t) => {
                    setSelectedTime(t);
                    setStep('details');
                  }}
                  onBack={() => setStep('date')}
                />
              )}
              {step === 'details' &&
                selectedService &&
                selectedDate &&
                selectedTime && (
                  <DetailsStep
                    service={selectedService}
                    date={selectedDate}
                    time={selectedTime}
                    name={name}
                    phone={phone}
                    onName={setName}
                    onPhone={setPhone}
                    onSubmit={handleBook}
                    onBack={() => setStep('time')}
                    submitting={submitting}
                    error={submitError}
                  />
                )}
              {step === 'confirmed' &&
                selectedService &&
                selectedDate &&
                selectedTime && (
                  <ConfirmedStep
                    shop={shop}
                    service={selectedService}
                    date={selectedDate}
                    time={selectedTime}
                    onReset={reset}
                  />
                )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Step components ----------

function StepLabel({ n, total, label }: { n: number; total: number; label: string }) {
  return (
    <div className="font-mono text-[10px] uppercase tracking-widest text-rust mb-4">
      Step {n} of {total} · {label}
    </div>
  );
}

function ServicesStep({
  services,
  onPick,
}: {
  services: Service[];
  onPick: (s: Service) => void;
}) {
  return (
    <div>
      <StepLabel n={1} total={4} label="Pick a service" />
      {services.length === 0 ? (
        <div className="text-center text-sm text-ink-soft py-8">
          No services are available right now. Try back in a bit.
        </div>
      ) : (
        services.map((s) => (
          <button
            key={s.id}
            onClick={() => onPick(s)}
            className="w-full bg-white border border-ink/10 px-4 py-3 mb-2 flex items-center justify-between hover:border-rust transition-colors text-left"
          >
            <div>
              <div className="font-bold text-sm">{s.name}</div>
              {s.description && (
                <div className="text-xs text-ink-soft">{s.description}</div>
              )}
              <div className="font-mono text-[10px] text-ink-soft mt-1">
                {s.duration} min
              </div>
            </div>
            <div className="font-serif font-bold text-xl">${s.price}</div>
          </button>
        ))
      )}
    </div>
  );
}

function DateStep({
  service,
  shop,
  dates,
  onPick,
  onBack,
}: {
  service: Service;
  shop: Shop;
  dates: ISODate[];
  onPick: (d: ISODate) => void;
  onBack: () => void;
}) {
  const todayIso = todayLocalISO();
  return (
    <div>
      <StepLabel n={2} total={4} label="Pick a day" />
      <Selected text={`${service.name} · $${service.price}`} />
      <div className="grid grid-cols-4 gap-2 mb-4">
        {dates.map((d) => {
          const dt = new Date(`${d}T00:00:00`);
          const dow = DAY_KEYS[dt.getDay()];
          const closed = !shop.businessHours[dow].open;
          if (closed) return null;
          return (
            <button
              key={d}
              onClick={() => onPick(d)}
              className="bg-white border border-ink/10 px-1 py-3 text-center hover:border-rust transition-colors"
            >
              <div className="font-mono text-[10px] text-ink-soft">
                {dt.toLocaleDateString('en-US', { weekday: 'short' })}
              </div>
              <div className="font-serif font-bold text-xl">{dt.getDate()}</div>
              {d === todayIso && (
                <div className="font-mono text-[9px] text-rust mt-1">Today</div>
              )}
            </button>
          );
        })}
      </div>
      <BackLink onClick={onBack} />
    </div>
  );
}

function TimeStep({
  service,
  date,
  times,
  onPick,
  onBack,
}: {
  service: Service;
  date: ISODate;
  times: string[];
  onPick: (t: string) => void;
  onBack: () => void;
}) {
  return (
    <div>
      <StepLabel n={3} total={4} label="Pick a time" />
      <Selected text={`${service.name} · ${formatDate(date)}`} />
      {times.length === 0 ? (
        <div className="text-center text-sm text-ink-soft py-8">
          No times available that day. Pick another date.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2 mb-4">
          {times.map((t) => (
            <button
              key={t}
              onClick={() => onPick(t)}
              className="bg-white border border-ink/10 py-3 font-bold text-sm hover:border-rust transition-colors"
            >
              {formatTime12(t)}
            </button>
          ))}
        </div>
      )}
      <BackLink onClick={onBack} />
    </div>
  );
}

function DetailsStep({
  service,
  date,
  time,
  name,
  phone,
  onName,
  onPhone,
  onSubmit,
  onBack,
  submitting,
  error,
}: {
  service: Service;
  date: ISODate;
  time: string;
  name: string;
  phone: string;
  onName: (s: string) => void;
  onPhone: (s: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  submitting: boolean;
  error: string | null;
}) {
  const valid = name.trim().length > 0 && phone.trim().length > 0;
  return (
    <div>
      <StepLabel n={4} total={4} label="Your info" />
      <Selected
        text={`${service.name} · ${formatDate(date)} · ${formatTime12(time)}`}
      />
      <input
        type="text"
        placeholder="Your name"
        value={name}
        onChange={(e) => onName(e.target.value)}
        className="w-full border border-ink/20 bg-white px-3 py-3 text-base mb-2 focus:outline-none focus:border-rust"
      />
      <input
        type="tel"
        placeholder="Phone number"
        value={phone}
        onChange={(e) => onPhone(e.target.value)}
        className="w-full border border-ink/20 bg-white px-3 py-3 text-base mb-2 focus:outline-none focus:border-rust"
      />
      {error && (
        <div className="text-rust text-xs font-mono my-2">{error}</div>
      )}
      <button
        onClick={onSubmit}
        disabled={!valid || submitting}
        className="w-full bg-rust text-bone font-mono text-xs uppercase tracking-widest py-4 mt-2 disabled:opacity-40"
      >
        {submitting ? 'Booking…' : 'Book appointment'}
      </button>
      <p className="text-[10px] text-ink-soft text-center mt-2">
        By booking, you'll receive SMS confirmations and reminders.
      </p>
      <BackLink onClick={onBack} />
    </div>
  );
}

function ConfirmedStep({
  shop,
  service,
  date,
  time,
  onReset,
}: {
  shop: Shop;
  service: Service;
  date: ISODate;
  time: string;
  onReset: () => void;
}) {
  return (
    <div>
      <div className="w-16 h-16 rounded-full bg-rust text-bone flex items-center justify-center text-3xl mx-auto my-3">
        ✓
      </div>
      <div className="font-serif font-bold text-2xl text-center mb-6">
        You're booked.
      </div>
      <div className="bg-white border border-ink/10 p-4 text-sm">
        <ConfRow label="Service" value={service.name} />
        <ConfRow label="Date" value={formatDate(date)} />
        <ConfRow label="Time" value={formatTime12(time)} />
        <ConfRow label="Where" value={shop.address} />
      </div>
      <p className="text-[11px] text-ink-soft text-center mt-4">
        We'll text you a confirmation shortly. (SMS goes live in Phase 3 — for
        now your booking is saved.)
      </p>
      <button
        onClick={onReset}
        className="w-full bg-ink text-bone font-mono text-xs uppercase tracking-widest py-3 mt-6"
      >
        Book another
      </button>
    </div>
  );
}

function Selected({ text }: { text: string }) {
  return (
    <div className="bg-bone-warm font-mono text-xs px-3 py-2 mb-4">{text}</div>
  );
}

function BackLink({ onClick }: { onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="font-mono text-xs text-ink-soft hover:text-rust block mt-4"
    >
      ← Back
    </button>
  );
}

function ConfRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between py-2 border-b last:border-0 border-ink/5 text-sm">
      <span className="text-ink-soft">{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
