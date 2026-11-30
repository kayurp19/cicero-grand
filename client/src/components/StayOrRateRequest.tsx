import { useState } from 'react';
import { ArrowUpRight, Phone, User, Users } from 'lucide-react';
import { Reveal } from './Reveal';
import { SITE } from '../hooks/useSeo';
import { trackContactSubmit } from '../lib/tracking';

/**
 * Two clear paths on Syracuse-area landing pages:
 *  1. An individual guest books a suite in the booking engine.
 *  2. A company, crew or group coordinator requests a rate (posts to /api/contact).
 */
export function StayOrRateRequest({ source }: { source: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: fd.get('name'),
          email: fd.get('email'),
          phone: fd.get('phone') || undefined,
          topic: 'Corporate / extended stays',
          message: `— RATE REQUEST —\nLead source: ${source}\nStay type: ${fd.get('stayType')}\nCompany / organization: ${fd.get('company') || '—'}\nRooms needed: ${fd.get('rooms')}\nCheck-in / start date: ${fd.get('startDate')}\nLength of stay: ${fd.get('duration')}\n\n— MESSAGE —\n${fd.get('notes') || '—'}`,
        }),
      });
      if (!res.ok) throw new Error('Submit failed');
      trackContactSubmit({ topic: 'Corporate / extended stays', source });
      setSubmitted(true);
    } catch {
      setError('Could not send. Please call sales at (315) 715-7410 or email sales@cicerogrand.com.');
    } finally {
      setSubmitting(false);
    }
  }

  const field = 'w-full h-12 px-4 rounded-xl bg-background border border-border text-foreground text-base focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <section id="rate-request" className="bg-muted/30 py-20 lg:py-28 border-t border-border scroll-mt-24">
      <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
        <Reveal>
          <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Book or request a rate</span>
          <h2 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.05] tracking-tight mt-3 max-w-3xl text-balance">
            Booking for yourself or for a crew?
          </h2>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 mt-12">
          <Reveal className="lg:col-span-4">
            <div className="bg-foreground text-background rounded-3xl p-8 h-full flex flex-col">
              <User className="w-6 h-6 opacity-70" aria-hidden="true" />
              <h3 className="font-display text-2xl tracking-tight mt-4">Individual guest</h3>
              <p className="mt-3 text-sm text-background/75 leading-relaxed">
                Pick your dates and suite and book online. Breakfast, parking and Wi-Fi are included.
              </p>
              <div className="mt-auto pt-8 space-y-3">
                <a
                  href={SITE.bookingUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full inline-flex items-center justify-center px-6 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                  data-testid="button-book-suite"
                >
                  Check dates & book <ArrowUpRight className="w-4 h-4 ml-1" />
                </a>
                <a
                  href="tel:+13157520150"
                  className="w-full inline-flex items-center justify-center px-6 h-12 rounded-full border border-background/30 text-sm font-medium hover:bg-background hover:text-foreground transition-colors"
                >
                  <Phone className="w-4 h-4 mr-2" /> Hotel (315) 752-0150
                </a>
              </div>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-8">
            <div className="bg-background border border-border rounded-3xl p-8 h-full">
              <Users className="w-6 h-6 text-muted-foreground" aria-hidden="true" />
              <h3 className="font-display text-2xl tracking-tight mt-4">Company, crew or group</h3>
              <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                Tell us your room count and dates for a project crew, a weekly or monthly stay, or a group room block. Sales will reply with availability and a quote, or call{' '}
                <a href="tel:+13157157410" className="underline underline-offset-4">(315) 715-7410</a>.
              </p>

              {submitted ? (
                <div className="mt-8 p-6 rounded-2xl bg-muted/50 border border-border" role="status">
                  <p className="font-display text-2xl">Thanks, we have your request.</p>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Our sales team will contact you about availability and terms. This request does not reserve rooms. Need help now? Call (315) 715-7410.
                  </p>
                </div>
              ) : (
                <form onSubmit={onSubmit} className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="form-rate-request">
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Your name</span>
                    <input name="name" required autoComplete="name" className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Company</span>
                    <input name="company" required autoComplete="organization" className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Work email</span>
                    <input name="email" type="email" required autoComplete="email" className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Phone</span>
                    <input name="phone" type="tel" autoComplete="tel" className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Type of stay</span>
                    <select name="stayType" required className={field} defaultValue="Project crew">
                      <option>Project crew</option>
                      <option>Weekly or monthly stay</option>
                      <option>Group room block</option>
                      <option>Corporate travel</option>
                    </select>
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Rooms needed</span>
                    <input name="rooms" required inputMode="numeric" placeholder="e.g. 8" className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Check-in or start date</span>
                    <input name="startDate" type="date" required className={field} />
                  </label>
                  <label className="block text-sm">
                    <span className="block mb-1.5 font-medium">Length of stay</span>
                    <input name="duration" required placeholder="e.g. 3 nights or 4 months" className={field} />
                  </label>
                  <label className="block text-sm md:col-span-2">
                    <span className="block mb-1.5 font-medium">Notes (optional)</span>
                    <textarea name="notes" rows={3} placeholder="Billing needs, arrival times, trucks or trailers, pets" className="w-full px-4 py-3 rounded-xl bg-background border border-border text-foreground text-base focus:outline-none focus:ring-2 focus:ring-primary" />
                  </label>
                  {error && <p className="md:col-span-2 text-sm text-red-600" role="alert">{error}</p>}
                  <div className="md:col-span-2">
                    <button
                      type="submit"
                      disabled={submitting}
                      className="w-full md:w-auto inline-flex items-center justify-center gap-2 px-6 h-12 rounded-full bg-foreground text-background text-sm font-medium hover:opacity-90 disabled:opacity-50"
                      data-testid="button-submit-rate-request"
                    >
                      {submitting ? 'Sending…' : 'Request a rate'} <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
