# BOOKED.

A booking, follow-up, and CRM system for appointment-based shops — barbershops, nail salons, tattoo studios, lash/wax studios, massage. Hybrid model: service business now, SaaS in parallel.

**Stack:** React 18 + Vite + TypeScript + Tailwind CSS + Firebase (Firestore + Auth + Cloud Functions) + Vercel + Twilio.

---

## What's in this repo

This is the Phase 1 scaffold. The marketing site is wired up; the React app routes for booking and dashboard are skeletons that get filled in during Phase 2.

```
BOOKED/
├── index.html                 — Vite entry, loads /src/main.tsx
├── package.json               — deps + scripts (dev, build, preview, lint)
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js         — design tokens (ink/bone/rust palette + fonts)
├── postcss.config.js
├── vercel.json                — SPA fallback rewrite
├── firebase.json              — Hosting + Firestore config (for emulators)
├── firestore.rules            — multi-tenant security rules (Phase 1 baseline)
├── firestore.indexes.json
├── .env.example               — Firebase config keys, copy to .env.local
├── .gitignore
└── src/
    ├── main.tsx               — React + BrowserRouter root
    ├── App.tsx                — top-level routes
    ├── index.css              — Tailwind + design tokens
    ├── lib/
    │   ├── firebase.ts        — Firebase init (db + auth exports)
    │   └── auth.tsx           — AuthProvider + useAuth hook
    ├── pages/
    │   ├── Landing.tsx        — full editorial marketing site
    │   ├── Landing.css        — landing-specific styles (scoped)
    │   ├── Book.tsx           — placeholder (Phase 2)
    │   ├── Dashboard.tsx      — placeholder (Phase 2)
    │   ├── Login.tsx          — placeholder (Phase 2)
    │   └── NotFound.tsx
    └── types/
        └── firestore.ts       — Shop / Service / Customer / Appointment / Message
```

---

## Routes

| Route               | Status     | What it does                                            |
| ------------------- | ---------- | ------------------------------------------------------- |
| `/`                 | live       | Editorial marketing site, ported from `booked-landing.html` |
| `/login`            | placeholder| Owner sign-in (Phase 2)                                 |
| `/book/:shopSlug`   | placeholder| Customer booking flow (Phase 2 — UI from `booked-demo.jsx`) |
| `/dashboard`        | placeholder| Owner dashboard (Phase 2 — UI from `booked-demo.jsx`)   |
| `*`                 | live       | 404 page                                                |

---

## First-time deploy (the order to do things)

You don't need a local dev environment for any of this — pencil-edit on GitHub, Vercel auto-deploys.

### 1. Push this folder to GitHub

```
Repo: koywilk/booked-app   (public)
```

Either drag-and-drop the BOOKED folder into a new repo via github.com (the "uploading an existing folder" UI), or run these in a terminal once:

```bash
cd /path/to/BOOKED
git init
git add .
git commit -m "Phase 1: scaffolding + landing page"
git branch -M main
git remote add origin https://github.com/koywilk/booked-app.git
git push -u origin main
```

After this, every edit goes through the GitHub web UI.

### 2. Connect to Vercel

- Vercel dashboard → Add New… → Project → Import `koywilk/booked-app`.
- Framework preset: Vite (auto-detected).
- Build command: `npm run build`
- Output directory: `dist`
- Click Deploy.

You'll get a temporary URL like `booked-app-koywilk.vercel.app`. The landing page should render exactly like `booked-landing.html`.

### 3. Buy a domain and connect it

Domain availability checked Tue May 5, 2026:

| Domain          | Status      | Price       | Notes                         |
| --------------- | ----------- | ----------- | ----------------------------- |
| `bookedapp.io`  | Available   | $37.99/year | Most natural, recommend       |
| `bookedshop.io` | Available   | $37.99/year | Niche-flavored alt            |
| `getbooked.app` | Taken       | —           |                               |
| `booked.app`    | Taken       | —           |                               |
| `booked.gg`     | TLD not supported by Vercel | — | Buy elsewhere if you want it |

Buy through Vercel Domains (cleanest — auto-wires DNS) or Namecheap, then add the domain to your Vercel project.

### 4. Set up email forwarding

Once the domain is live, point `hello@yourdomain` at your Homestead inbox via Vercel's email forwarding (or Cloudflare Email Routing — free). Then update the two `mailto:hello@booked.example` links and the placeholder phone in `src/pages/Landing.tsx` (search for `booked.example` and `5555555555`).

### 5. Create the Firebase project

Recommend a brand new project (separate from Homestead — clean security rules, no cross-contamination):

1. Firebase console → Add project → name it `booked-prod` (or similar).
2. Enable: Authentication (email/password + Google), Firestore Database, Cloud Functions, Hosting.
3. Project settings → General → Your apps → Add web app → copy the config snippet.
4. Locally (or via the Vercel dashboard), create env vars matching `.env.example`.
5. In the Vercel project → Settings → Environment Variables, add each `VITE_FIREBASE_*` key. Redeploy.

Phase 1 doesn't actually use Firebase yet, so this can wait until Phase 2 starts. But getting the env vars in place now means the dashboard will Just Work when Phase 2 lands.

---

## Editing the landing page

The whole marketing site is in `src/pages/Landing.tsx` and `src/pages/Landing.css`. Most edits you'll want to make:

- **Pricing or copy**: edit the JSX in `Landing.tsx`. Self-explanatory — search for the visible text.
- **Colors**: edit the `:root` variables in `src/index.css` AND the matching keys in `tailwind.config.js`. Keep them in sync.
- **Contact info**: search `Landing.tsx` for `booked.example` and `5555555555`. Replace with your real domain and number.
- **FAQ**: scroll to `<section className="faq counted" id="faq">` in `Landing.tsx`, add/edit `<div className="faq-item">` blocks.

After every edit: GitHub commit → Vercel auto-deploys → live in ~30 seconds.

---

## What's next (Phase 2 onward)

The full plan lives in `BOOKED-Cowork-Handoff.pdf`. Short version:

**Phase 2 — Convert demo to a real Firebase app (Week 1-2)**
- Wire up Firebase Auth + Firestore
- Build `/book/:shopSlug` with real data (services pulled from Firestore)
- Build `/dashboard` mirroring `booked-demo.jsx` OwnerView
- Multi-tenant security rules already in `firestore.rules` — extend as needed

**Phase 3 — Twilio integration (Week 2-3)**
- 5 Cloud Functions, one per automation
- Twilio subaccount per shop (billing isolation)
- Inbound SMS handling: C / R / STOP

**Phase 4 — Stripe billing (Week 3)**
- 3 subscription products + 3 setup fees (matches the pricing on the landing page)
- Stripe Checkout for signup
- Webhook for subscription status

**Phase 5 — Onboarding wizard (Week 3-4)**
- Stripe success → create shop doc → onboarding form → provision Twilio → send welcome email

---

## Reference files

The original strategic + design assets are still in the Cowork session:

- `BOOKED-Toolkit.docx` — 11-section playbook (positioning, tech stack, schema, pricing, scripts, demo flow, AI prompts)
- `booked-landing.html` — original single-file landing page (now ported into `Landing.tsx`)
- `booked-demo.jsx` — UI reference for booking + dashboard (Phase 2 mirrors this)
- `BOOKED-Cowork-Handoff.pdf` — week-by-week build plan

Pricing and tier definitions on the landing page are the source of truth. If you change them in `Landing.tsx`, also update the toolkit Section 4 and the Stripe products (Phase 4) so they stay in sync.

---

## Decisions still open

- [x] Domain picked: **bookedapp.io** — buy via Vercel Domains
- [ ] Confirm/source a real phone number (placeholder removed for now — landing page shows email only)
- [ ] Open Twilio account before Phase 3
- [ ] Open Stripe account before Phase 4
- [ ] Create the `booked-prod` Firebase project before Phase 2
