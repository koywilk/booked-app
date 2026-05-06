import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '../lib/auth';
import {
  useOwnerShop,
  useTodaysAppointments,
  useCustomers,
  useServices,
  useRecentMessages,
  todayLocalISO,
} from '../lib/hooks';
import type {
  Appointment,
  Customer,
  Service,
} from '../types/firestore';

/**
 * Owner dashboard.
 *
 * Auth-gated by RequireAuth in App.tsx. If the logged-in user has no Shop
 * doc yet, we redirect to /onboarding.
 *
 * Tabs:
 *   Today        — appointments where startTime is today
 *   Customers    — full customer list with status badges
 *   Messages     — recent SMS log (Phase 3 will populate, currently empty)
 *   Automations  — read-only status; trigger buttons fire Cloud Functions in Phase 3
 *   Settings     — placeholder; full CRUD in Phase 2.5
 *
 * Multi-tenancy: every query is scoped to `shop.id`. The hooks won't fire
 * until shop loads.
 */

type Tab = 'today' | 'customers' | 'messages' | 'automations' | 'settings';

const formatTime12 = (ts: Timestamp) => {
  const d = ts.toDate();
  const h = d.getHours();
  const m = d.getMinutes();
  const hour = h % 12 === 0 ? 12 : h % 12;
  const ampm = h < 12 ? 'AM' : 'PM';
  return `${hour}:${String(m).padStart(2, '0')} ${ampm}`;
};

const formatDate = (ts: Timestamp) =>
  ts.toDate().toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });

export default function Dashboard() {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { data: shop, loading: shopLoading } = useOwnerShop();

  // Owner has no shop yet → onboarding wizard. Use effect not redirect-during-render
  // so the loading state has a chance to settle.
  useEffect(() => {
    if (!shopLoading && !shop) {
      navigate('/onboarding', { replace: true });
    }
  }, [shop, shopLoading, navigate]);

  const today = useMemo(() => todayLocalISO(), []);
  const { data: appointments } = useTodaysAppointments(shop?.id, today);
  const { data: customers } = useCustomers(shop?.id);
  const { data: services } = useServices(shop?.id);
  const { data: messages } = useRecentMessages(shop?.id, 25);

  const [tab, setTab] = useState<Tab>('today');

  if (shopLoading || !shop) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-paper text-ink-soft font-mono text-xs">
        Loading…
      </div>
    );
  }

  const totalRevenue = (customers || []).reduce(
    (sum, c) => sum + (c.totalSpent || 0),
    0,
  );

  return (
    <div className="min-h-screen bg-paper text-ink pb-16">
      {/* Top bar */}
      <header className="sticky top-0 z-20 bg-paper/95 backdrop-blur border-b border-ink/10">
        <div className="max-w-3xl mx-auto px-4 py-3 flex items-center justify-between">
          <Link to="/" className="font-serif font-black text-xl">
            BOOKED<span className="text-rust">.</span>
          </Link>
          <div className="text-center flex-1 px-4">
            <div className="font-bold text-sm">{shop.name}</div>
            <div className="font-mono text-[10px] text-ink-soft uppercase tracking-widest">
              /book/{shop.slug}
            </div>
          </div>
          <button
            onClick={() => signOut().then(() => navigate('/'))}
            className="font-mono text-[10px] uppercase tracking-widest text-ink-soft hover:text-rust"
          >
            Sign out
          </button>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        {/* Stats row */}
        <div className="grid grid-cols-2 gap-2 mb-5">
          <Stat
            label="Today"
            value={(appointments || []).length}
            sub="appointments"
          />
          <Stat
            label="Customers"
            value={(customers || []).length}
            sub="lifetime"
          />
          <Stat
            label="Lifetime $"
            value={`$${totalRevenue.toLocaleString()}`}
            sub="from customers"
          />
          <Stat
            label="Services"
            value={(services || []).filter((s) => s.active).length}
            sub="active"
          />
        </div>

        {/* Tabs */}
        <div className="border-b border-ink/10 flex gap-0 mb-4 overflow-x-auto">
          {(
            ['today', 'customers', 'messages', 'automations', 'settings'] as const
          ).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-4 py-3 font-mono text-[11px] uppercase tracking-widest border-b-2 transition-colors ${
                tab === t
                  ? 'border-rust text-ink'
                  : 'border-transparent text-ink-soft hover:text-ink'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Tab content */}
        {tab === 'today' && (
          <TodayTab
            appointments={appointments}
            services={services || []}
            customers={customers || []}
          />
        )}
        {tab === 'customers' && <CustomersTab customers={customers} />}
        {tab === 'messages' && <MessagesTab messages={messages} customers={customers || []} />}
        {tab === 'automations' && <AutomationsTab />}
        {tab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}

// ---------- Tabs ----------

function TodayTab({
  appointments,
  services,
  customers,
}: {
  appointments: Appointment[] | null;
  services: Service[];
  customers: Customer[];
}) {
  if (!appointments) return <Loading />;

  if (appointments.length === 0) {
    return (
      <Empty
        title="No appointments today."
        sub="When customers book through your /book page, they'll show up here in real time."
      />
    );
  }

  return (
    <SectionList title={`Today · ${new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`}>
      {appointments.map((a) => {
        const cust = customers.find((c) => c.id === a.customerId);
        const svc = services.find((s) => s.id === a.serviceId);
        return (
          <div
            key={a.id}
            className="bg-white border border-ink/10 px-3 py-3 mb-1.5 flex items-center gap-3"
          >
            <div className="font-mono font-bold text-xs min-w-[70px]">
              {formatTime12(a.startTime)}
            </div>
            <div className="flex-1">
              <div className="font-bold text-sm">
                {cust?.name || 'Unknown customer'}
              </div>
              <div className="text-xs text-ink-soft">
                {svc?.name || 'Unknown service'}
                {svc?.price ? ` · $${svc.price}` : ''}
              </div>
            </div>
            <StatusPill status={a.status} />
          </div>
        );
      })}
    </SectionList>
  );
}

function CustomersTab({ customers }: { customers: Customer[] | null }) {
  const [filter, setFilter] = useState('');
  if (!customers) return <Loading />;

  const filtered = customers.filter((c) =>
    c.name.toLowerCase().includes(filter.toLowerCase()) ||
    c.phone.includes(filter),
  );

  if (customers.length === 0) {
    return (
      <Empty
        title="No customers yet."
        sub="Once people book through /book/your-slug they'll be saved here."
      />
    );
  }

  return (
    <div>
      <input
        type="text"
        placeholder="Search by name or phone…"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        className="w-full border border-ink/20 bg-white px-3 py-2 text-sm mb-3 focus:outline-none focus:border-rust"
      />
      <SectionList
        title={`${filtered.length} customer${filtered.length === 1 ? '' : 's'}`}
      >
        {filtered.map((c) => (
          <div
            key={c.id}
            className="bg-white border border-ink/10 px-3 py-3 mb-1.5"
          >
            <div className="flex items-center justify-between">
              <div className="font-bold text-sm flex items-center gap-2">
                {c.name}
                {c.status === 'vip' && (
                  <span className="bg-gold text-ink font-mono text-[9px] px-1.5 py-0.5 uppercase tracking-widest">
                    VIP
                  </span>
                )}
                {c.status === 'lapsed' && (
                  <span className="bg-bone-warm text-ink-soft font-mono text-[9px] px-1.5 py-0.5 uppercase tracking-widest">
                    Lapsed
                  </span>
                )}
                {c.status === 'new' && (
                  <span className="bg-rust text-bone font-mono text-[9px] px-1.5 py-0.5 uppercase tracking-widest">
                    New
                  </span>
                )}
              </div>
              <div className="text-xs text-ink-soft font-mono">
                ${c.totalSpent || 0}
              </div>
            </div>
            <div className="text-xs text-ink-soft font-mono mt-1">
              {c.phone} · {c.visitCount || 0} visits
              {c.lastVisit ? ` · last ${c.lastVisit}` : ''}
            </div>
          </div>
        ))}
      </SectionList>
    </div>
  );
}

function MessagesTab({
  messages,
  customers,
}: {
  messages: import('../types/firestore').Message[] | null;
  customers: Customer[];
}) {
  if (!messages) return <Loading />;
  if (messages.length === 0) {
    return (
      <Empty
        title="No messages yet."
        sub="SMS goes live in Phase 3 (Twilio integration). Confirmations, reminders, and reply tracking will all show up here."
      />
    );
  }
  return (
    <SectionList title="Recent messages">
      {messages.map((m) => {
        const cust = customers.find((c) => c.id === m.customerId);
        return (
          <div
            key={m.id}
            className="bg-white border border-ink/10 px-3 py-2.5 mb-1.5"
          >
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <span className="font-bold text-xs">
                {cust?.name || 'Unknown'}
              </span>
              <span className="bg-bone-warm font-mono text-[9px] px-1.5 py-0.5 uppercase tracking-widest">
                {m.type}
              </span>
              <span className="ml-auto font-mono text-[10px] text-ink-soft">
                {formatDate(m.sentAt)} {formatTime12(m.sentAt)}
              </span>
            </div>
            <div className="text-sm">
              {m.direction === 'in' ? '← ' : '→ '}
              {m.body}
            </div>
          </div>
        );
      })}
    </SectionList>
  );
}

function AutomationsTab() {
  const items = [
    {
      n: '01',
      name: 'Auto-confirmation',
      desc: 'Booking comes in → text fires in 30 seconds with date, time, address.',
    },
    {
      n: '02',
      name: '24-hour reminder',
      desc: 'Day before appointment → reminder text. Reply C to confirm.',
    },
    {
      n: '03',
      name: 'No-show recovery',
      desc: 'Customer misses appointment → friendly text 2 hours later.',
    },
    {
      n: '04',
      name: 'Auto-rebooking',
      desc: '4 weeks since last visit → rebooking nudge with one-tap reply.',
    },
    {
      n: '05',
      name: 'Missed call rescue',
      desc: 'Phone rings during work → auto-text in 60s with booking link.',
    },
  ];
  return (
    <div>
      <div className="bg-white border border-rust/30 p-4 mb-4 text-sm">
        <div className="font-bold mb-1">Phase 3 — Coming soon</div>
        <div className="text-ink-soft text-xs">
          Automations turn on once Twilio is wired up. Your account is ready;
          we just need to provision a number for your shop.
        </div>
      </div>
      {items.map((a) => (
        <div
          key={a.n}
          className="bg-white border border-ink/10 px-4 py-3 mb-1.5 flex items-start gap-3"
        >
          <div className="font-serif italic font-black text-2xl text-rust min-w-[40px]">
            {a.n}
          </div>
          <div className="flex-1">
            <div className="font-bold text-sm">{a.name}</div>
            <div className="text-xs text-ink-soft mt-1">{a.desc}</div>
          </div>
          <span className="bg-bone-warm text-ink-soft font-mono text-[9px] px-2 py-1 uppercase tracking-widest">
            Pending
          </span>
        </div>
      ))}
    </div>
  );
}

function SettingsTab() {
  return (
    <Empty
      title="Settings coming soon."
      sub="Edit hours, services, tone, and team in Phase 2.5. For now, anything you set during onboarding is locked in — let me know if something needs to change and I'll update it directly."
    />
  );
}

// ---------- Small components ----------

function Stat({
  label,
  value,
  sub,
}: {
  label: string;
  value: string | number;
  sub: string;
}) {
  return (
    <div className="bg-white border border-ink/10 px-3 py-3">
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-soft">
        {label}
      </div>
      <div className="font-serif font-bold text-3xl leading-none mt-1">{value}</div>
      <div className="text-xs text-ink-soft mt-1">{sub}</div>
    </div>
  );
}

function StatusPill({ status }: { status: Appointment['status'] }) {
  const styles: Record<Appointment['status'], string> = {
    booked: 'bg-bone-warm text-ink',
    confirmed: 'bg-ink text-bone',
    completed: 'bg-gold text-ink',
    'no-show': 'bg-rust text-bone',
    canceled: 'bg-ink-soft text-bone',
  };
  return (
    <span
      className={`font-mono text-[9px] px-2 py-1 uppercase tracking-widest ${styles[status]}`}
    >
      {status}
    </span>
  );
}

function SectionList({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-widest text-ink-soft mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Empty({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="bg-white border border-dashed border-ink/20 px-6 py-12 text-center">
      <div className="font-bold text-sm mb-2">{title}</div>
      <div className="text-xs text-ink-soft max-w-xs mx-auto">{sub}</div>
    </div>
  );
}

function Loading() {
  return (
    <div className="text-center py-12 font-mono text-xs text-ink-soft">
      Loading…
    </div>
  );
}
