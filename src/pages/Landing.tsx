import { useEffect } from 'react';
import './Landing.css';

/**
 * Marketing landing page.
 *
 * Direct port of booked-landing.html — same editorial design (Fraunces serif
 * + JetBrains Mono, dark navy + bone + rust red), animated phone mockup,
 * problem grid, 5 automations, math section, pricing tiers, FAQ, final CTA.
 *
 * The CSS lives in Landing.css alongside this file so the component stays
 * readable. Tailwind is intentionally NOT used here — the original layout
 * uses :root variables and counter() for section numbering, which Tailwind
 * doesn't express cleanly. App routes (/book, /dashboard) use Tailwind.
 *
 * Edit pricing, copy, or contact info? Just edit this file. Vercel auto-deploys.
 */
export default function Landing() {
  // Scroll-reveal observer (1:1 with the original HTML).
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.15 },
    );
    document
      .querySelectorAll<HTMLElement>('.reveal')
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="landing-root">
      <nav>
        <div className="logo">
          BOOKED<span className="dot">.</span>
        </div>
        <div className="links">
          <a href="#how">How it works</a>
          <a href="#math">The math</a>
          <a href="#pricing">Pricing</a>
          <a href="#faq">FAQ</a>
        </div>
        <a href="#contact" className="nav-cta">
          Book a demo
        </a>
      </nav>

      {/* HERO */}
      <section className="hero">
        <div className="hero-text">
          <div className="hero-tag">For shops that live and die by the calendar</div>
          <h1 className="hero-headline">
            Stop missing
            <br />
            money on your <em>calendar.</em>
          </h1>
          <p className="hero-sub">
            A done-for-you booking system for barbershops, nail studios, tattoo
            shops, and salons. Confirmations, reminders, no-show recovery, and
            rebooking — all on autopilot. You cut hair. We handle everything
            else.
          </p>
          <div className="hero-ctas">
            <a href="#contact" className="btn-primary">
              Book a free 15-min demo
            </a>
            <a href="#how" className="btn-secondary">
              See how it works
            </a>
          </div>
        </div>

        <div className="hero-visual">
          <div className="hero-decoration rust-block" />
          <div className="hero-decoration ink-block" />
          <div className="phone">
            <div className="phone-notch" />
            <div className="phone-screen">
              <div className="phone-header">
                <div className="name">Mike's Barbershop</div>
                <div className="status">● Active</div>
              </div>
              <div className="msg-time">Yesterday 2:14 PM</div>
              <div className="msg out">
                Hey Marcus — you're booked Friday at 3pm for a fade. See you
                then.
              </div>
              <div className="msg-time">Today 9:00 AM</div>
              <div className="msg out">
                Reminder: appointment tomorrow at 3pm. Reply C to confirm.
              </div>
              <div className="msg in">C</div>
              <div className="msg out">Locked in. See you tomorrow.</div>
            </div>
          </div>
        </div>
      </section>

      {/* PROBLEM */}
      <section className="problem counted" id="problem">
        <div className="section-label">The problem</div>
        <h2 className="section-headline">
          Every missed text is <em>money on the floor.</em>
        </h2>
        <div className="problem-grid">
          <div className="problem-card reveal">
            <div className="num">01</div>
            <h3>The phone rings mid-cut</h3>
            <p>
              You're holding clippers. You can't answer. They call the next shop
              on the list. That lead is gone.
            </p>
          </div>
          <div className="problem-card reveal">
            <div className="num">02</div>
            <h3>No-shows you never followed up on</h3>
            <p>
              Industry average is 15-20% no-shows. At your prices, that's
              hundreds of dollars a week walking out the door.
            </p>
          </div>
          <div className="problem-card reveal">
            <div className="num">03</div>
            <h3>Regulars who quietly stopped coming</h3>
            <p>
              Your best customer hasn't booked in two months. Nobody texted
              them. They're at the new shop down the street.
            </p>
          </div>
          <div className="problem-card reveal">
            <div className="num">04</div>
            <h3>A customer "list" that lives in your head</h3>
            <p>
              You don't know your top spenders. You don't know who's overdue.
              You just know the chair was empty Tuesday.
            </p>
          </div>
        </div>
      </section>

      {/* SOLUTION */}
      <section className="solution counted" id="how">
        <div className="solution-intro">
          <div>
            <div className="section-label">How it works</div>
            <h2 className="section-headline">
              Five things, <em>handled.</em>
            </h2>
          </div>
          <p>
            Five automations that fire whether you're sleeping, cutting, or on
            vacation. Set up once. Runs forever. Works with the booking tools
            you already have or one we set up for you.
          </p>
        </div>

        <div className="feature-list">
          <div className="feature reveal">
            <div className="step">01 / Confirm</div>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M20 6L9 17l-5-5" />
            </svg>
            <h4>Auto-confirmation</h4>
            <p>
              Booking comes in, text fires in 30 seconds with date, time, and
              address. They never wonder if it went through.
            </p>
          </div>
          <div className="feature reveal">
            <div className="step">02 / Remind</div>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <circle cx="12" cy="12" r="10" />
              <polyline points="12 6 12 12 16 14" />
            </svg>
            <h4>24-hour reminder</h4>
            <p>
              Day before, automatic text. "Reply C to confirm." Most shops see
              no-shows drop 40-60% from this alone.
            </p>
          </div>
          <div className="feature reveal">
            <div className="step">03 / Recover</div>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M3 12a9 9 0 1 0 9-9" />
              <polyline points="3 5 3 12 10 12" />
            </svg>
            <h4>No-show follow-up</h4>
            <p>
              They miss the appointment. Two hours later, friendly text. Half
              the time, they rebook on the spot.
            </p>
          </div>
          <div className="feature reveal">
            <div className="step">04 / Rebook</div>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M21 12a9 9 0 1 1-9-9c2.5 0 4.8 1 6.5 2.6L21 8" />
              <polyline points="21 3 21 8 16 8" />
            </svg>
            <h4>Auto-rebooking</h4>
            <p>
              Four weeks since their last cut. We text them. "Time for the
              usual?" Most regulars say yes without thinking.
            </p>
          </div>
          <div className="feature reveal">
            <div className="step">05 / Catch</div>
            <svg
              className="icon"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            <h4>Missed call rescue</h4>
            <p>
              Phone rings while you're with a client. Auto-text in 60 seconds:
              "Just missed your call! Book online here." Lead saved.
            </p>
          </div>
        </div>
      </section>

      {/* MATH */}
      <section className="math counted" id="math">
        <div className="math-content">
          <div className="math-grid">
            <div>
              <div className="section-label">The math</div>
              <h2 className="section-headline">
                Most shops break even <em>in week one.</em>
              </h2>
              <p
                style={{
                  fontSize: 18,
                  color: 'var(--ink-soft)',
                  maxWidth: 480,
                }}
              >
                Conservative numbers based on a typical 2-chair barbershop doing
                30 cuts a week at $40 average. Your shop is probably bigger.
              </p>
            </div>
            <div className="math-numbers reveal">
              <div className="math-row">
                <span className="label">Weekly revenue</span>
                <span className="value">$1,200</span>
              </div>
              <div className="math-row">
                <span className="label">No-shows at 18%</span>
                <span className="value">−$216/wk</span>
              </div>
              <div className="math-row">
                <span className="label">Missed calls (est. 3/wk)</span>
                <span className="value">−$120/wk</span>
              </div>
              <div className="math-row">
                <span className="label">BOOKED. monthly cost</span>
                <span className="value">−$299</span>
              </div>
              <div className="math-row total">
                <span className="label">Net annual gain</span>
                <span className="value">+$11,832</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section className="pricing counted" id="pricing">
        <div className="section-label">Pricing</div>
        <h2 className="section-headline">
          No surprises. <em>Pick a tier.</em>
        </h2>
        <div className="pricing-grid">
          <div className="price-card">
            <div className="price-name">Starter</div>
            <div className="price-amount">
              $199<span>/mo</span>
            </div>
            <div className="price-setup">+ $300 one-time setup</div>
            <ul>
              <li>Online booking</li>
              <li>Confirmations + reminders</li>
              <li>Missed call text-back</li>
              <li>Up to 200 customers</li>
              <li>Solo operator</li>
            </ul>
            <a href="#contact" className="price-cta">
              Get started →
            </a>
          </div>
          <div className="price-card featured">
            <div className="badge">Most popular</div>
            <div className="price-name">Pro</div>
            <div className="price-amount">
              $299<span>/mo</span>
            </div>
            <div className="price-setup">+ $500 one-time setup</div>
            <ul>
              <li>Everything in Starter</li>
              <li>No-show recovery</li>
              <li>AI rebooking nudges</li>
              <li>Up to 1,000 customers</li>
              <li>Monthly performance report</li>
            </ul>
            <a href="#contact" className="price-cta">
              Get started →
            </a>
          </div>
          <div className="price-card">
            <div className="price-name">Multi-Chair</div>
            <div className="price-amount">
              $449<span>/mo</span>
            </div>
            <div className="price-setup">+ $800 one-time setup</div>
            <ul>
              <li>Everything in Pro</li>
              <li>Up to 5 staff calendars</li>
              <li>Per-staff reporting</li>
              <li>Unlimited customers</li>
              <li>Priority support</li>
            </ul>
            <a href="#contact" className="price-cta">
              Get started →
            </a>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq counted" id="faq">
        <div className="section-label">FAQ</div>
        <h2 className="section-headline">Straight answers.</h2>
        <div className="faq-list">
          <div className="faq-item">
            <h4>Do I have to switch booking tools?</h4>
            <p>
              No. We work with Square Appointments, Booksy, Vagaro, GlossGenius,
              or whatever you already use. If you don't have one, we set one up.
            </p>
          </div>
          <div className="faq-item">
            <h4>How long does setup take?</h4>
            <p>
              Two days. Day one we build it. Day two we walk you through it and
              go live. You don't lift a finger beyond a 30-minute kickoff call.
            </p>
          </div>
          <div className="faq-item">
            <h4>What if my customers don't text?</h4>
            <p>
              Every customer in your industry texts. Open rate on appointment
              SMS is over 95%. Compare that to email, which is under 20%.
            </p>
          </div>
          <div className="faq-item">
            <h4>Can I cancel?</h4>
            <p>
              Three-month minimum. After that, month-to-month, cancel anytime.
              We're confident you'll see the math work in month one.
            </p>
          </div>
          <div className="faq-item">
            <h4>Do I own my customer data?</h4>
            <p>
              Yes. Always. If you ever leave, you walk away with a clean export
              of every customer, every appointment, every dollar spent. It's
              yours.
            </p>
          </div>
          <div className="faq-item">
            <h4>What's the AI for, exactly?</h4>
            <p>
              It writes follow-up texts that sound like you, not like a robot.
              It decides when to nudge a customer for a rebook based on their
              visit pattern. It drafts replies to common questions so your phone
              stops ringing about hours and prices. You stay in control — the
              AI just does the typing.
            </p>
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="final-cta" id="contact">
        <h2>
          Stop running your shop <em>off your memory.</em>
        </h2>
        <p>
          Book a free 15-minute demo. I'll show you exactly what this looks like
          for your shop, no slides, no pitch deck. If it's not a fit, I'll tell
          you.
        </p>
        <a
          href="mailto:koywilkinson1@gmail.com?subject=Demo%20Request"
          className="btn-primary"
        >
          Book my demo
        </a>
      </section>

      <footer>
        <div className="footer-grid">
          <div className="copy">
            © 2026 BOOKED. — Built for shops that book by hand.
          </div>
          <div className="contact">
            <a href="mailto:koywilkinson1@gmail.com">koywilkinson1@gmail.com</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
