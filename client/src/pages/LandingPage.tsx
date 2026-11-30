import { Link } from 'wouter';
import { ArrowUpRight, MapPin, Check, ChevronDown, Phone, Star } from 'lucide-react';
import { PageHero } from '../components/PageHero';
import { Reveal } from '../components/Reveal';
import { useSeo, SITE } from '../hooks/useSeo';
import landingData from '../content/landing-pages.json';
import { PAGE_SEO } from '@shared/page-seo';
import { relatedLinks } from '@shared/related-links';
import { StayOrRateRequest } from '../components/StayOrRateRequest';

interface LandingPageProps {
  slug: keyof typeof landingData;
}

export default function LandingPage({ slug }: LandingPageProps) {
  const source = (landingData as any)[slug];
  if (!source) return null;
  const data = { ...source, ...PAGE_SEO[source.path] };
  const correctedAdPage = ['syracuse-airport', 'micron', 'syracuse-hotels', 'syracuse-hotel', 'cicero-ny-hotels'].includes(slug);
  const links = relatedLinks(data.internalLinks, data.path);

  useSeo({
    title: data.title,
    description: data.description,
    canonicalPath: data.path,
    ogImage: data.ogImage,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Hotel',
        name: SITE.name,
        description: data.description,
        url: `${SITE.url}${data.path}`,
        telephone: SITE.phone,
        email: SITE.email,
        image: `${SITE.url}${data.ogImage}`,
        priceRange: SITE.priceRange,
        address: {
          '@type': 'PostalAddress',
          streetAddress: SITE.street,
          addressLocality: SITE.locality,
          addressRegion: SITE.region,
          postalCode: SITE.postalCode,
          addressCountry: SITE.country,
        },
        geo: {
          '@type': 'GeoCoordinates',
          latitude: SITE.latitude,
          longitude: SITE.longitude,
        },
        // Keep testimonials in the page content, not self-serving hotel review
        // markup. Do not infer review counts from curated quotes.
        potentialAction: {
          '@type': 'ReserveAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: SITE.bookingUrl,
            actionPlatform: [
              'http://schema.org/DesktopWebPlatform',
              'http://schema.org/MobileWebPlatform',
            ],
          },
        },
      },
      {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: data.faqs.map((f: any) => ({
          '@type': 'Question',
          name: f.q,
          acceptedAnswer: { '@type': 'Answer', text: f.a },
        })),
      },
    ],
  });

  return (
    <>
      <PageHero
        eyebrow={slug === 'syracuse-hotels' ? 'Syracuse North · Cicero, NY · I-81 Exit 98' : correctedAdPage ? 'Cicero, NY · I-81 Exit 98' : `${data.venue.drive} from ${SITE.name}`}
        image={data.ogImage}
        title={
          <>
            {data.h1.split(' ').slice(0, -2).join(' ')}{' '}
            <em className="italic font-light">
              {data.h1.split(' ').slice(-2).join(' ')}
            </em>
            .
          </>
        }
        intro={data.subtitle}
        compactTitle={slug === 'syracuse-airport'}
        actions={slug === 'syracuse-hotels' ? <>
          <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 h-11 text-sm font-medium" data-testid="hero-book">
            Check dates & book <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <a href="#rate-request" className="inline-flex items-center gap-2 rounded-full border border-white/60 text-white px-5 h-11 text-sm font-medium" data-testid="hero-rate-request">
            Request a crew or company rate
          </a>
        </> : slug === 'syracuse-airport' ? <>
          <a href={SITE.bookingUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 h-11 text-sm font-medium">
            Check dates <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
          </a>
          <Link href="/rooms" className="inline-flex items-center h-11 text-white underline underline-offset-4">Compare suites</Link>
        </> : slug === 'syracuse-hotel' ?
          <Link href="/hotels-syracuse-ny" className="inline-flex items-center gap-2 rounded-full bg-white text-black px-5 h-11 text-sm font-medium">Explore the hotel and suites</Link>
          : undefined}
      />

      {/* Quick facts strip */}
      <section className="bg-background py-16 lg:py-20 border-b border-border">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="bg-card border border-card-border rounded-2xl p-5">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-1">
                {slug === 'syracuse-hotels' ? 'To Micron, Clay' : correctedAdPage ? 'Location' : 'Drive time'}
              </div>
              <div className="font-display text-3xl tracking-tight tabular-nums">
                {slug === 'syracuse-hotels' ? '3.1 mi' : correctedAdPage ? 'Cicero, NY' : data.venue.drive}
              </div>
            </div>
            <div className="bg-card border border-card-border rounded-2xl p-5">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-1">
                {correctedAdPage ? 'Access' : 'Distance'}
              </div>
              <div className="font-display text-3xl tracking-tight tabular-nums">
                {correctedAdPage ? 'I-81 Exit 98' : `${data.venue.miles.split(' ')[0]} mi`}
              </div>
            </div>
            <div className="bg-card border border-card-border rounded-2xl p-5">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-1">
                Room type
              </div>
              <div className="font-display text-3xl tracking-tight tabular-nums">{slug === 'syracuse-hotels' ? '65 suites' : 'All suites'}</div>
            </div>
            <div className="bg-card border border-card-border rounded-2xl p-5">
              <div className="text-xs uppercase tracking-[0.16em] text-muted-foreground mb-1">
                Breakfast
              </div>
              <div className="font-display text-3xl tracking-tight">Free</div>
            </div>
          </div>
        </div>
      </section>

      {/* Intro + booking CTA */}
      <section className="bg-background py-20 lg:py-28">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
          <div className="grid grid-cols-12 gap-8 lg:gap-12">
            <div className="col-span-12 lg:col-span-7">
              <Reveal>
                <p className="text-lg lg:text-xl leading-relaxed text-foreground/85 max-w-prose">
                  {data.intro}
                </p>
              </Reveal>

              <Reveal>
                <ul className="mt-10 space-y-3">
                  {data.highlights.map((h: string, i: number) => (
                    <li key={i} className="flex items-start gap-3">
                      <Check className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                      <span className="text-base leading-relaxed">{h}</span>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            <div className="col-span-12 lg:col-span-5">
              <Reveal>
                <div className="bg-foreground text-background rounded-3xl p-8 lg:p-10 sticky top-32">
                  <span className="text-xs uppercase tracking-[0.2em] text-background/60">
                    Book direct
                  </span>
                  <h3 className="font-display text-3xl lg:text-4xl tracking-tight mt-3">
                    A little extra for your stay.
                  </h3>
                  <p className="mt-4 text-sm text-background/75 leading-relaxed">
                    Explore our direct-booking perks and get help from our hotel team.
                    Our suites include a microwave, mini-fridge and separate living area.
                  </p>
                  <div className="mt-6 space-y-3">
                    <a
                      href={SITE.bookingUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center px-6 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
                    >
                      Check rates & book{' '}
                      <ArrowUpRight className="w-4 h-4 ml-1" />
                    </a>
                    <a
                      href={`tel:${SITE.phone.replace(/[^+\d]/g, '')}`}
                      className="w-full inline-flex items-center justify-center px-6 h-12 rounded-full border border-background/30 text-sm font-medium hover:bg-background hover:text-foreground transition-colors"
                    >
                      <Phone className="w-4 h-4 mr-2" /> {SITE.phone}
                    </a>
                  </div>
                  <div className="mt-6 pt-6 border-t border-background/15 text-xs text-background/65 leading-relaxed">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                      <span>
                        5875 Carmenica Drive
                        <br />
                        Cicero, NY 13039
                      </span>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {slug === 'syracuse-hotels' && <StayOrRateRequest source="Syracuse hotels page (/hotels-syracuse-ny)" />}

      {/* Why stay here */}
      <section className="bg-muted/30 py-20 lg:py-28 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
          <Reveal>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              Why The Cicero Grand
            </span>
            <h2 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.05] tracking-tight mt-3 max-w-3xl text-balance">
              A comfortable base for your stay.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mt-12">
            {data.why.map((w: any, i: number) => (
              <Reveal key={i}>
                <div className="bg-background border border-border rounded-3xl p-8 h-full">
                  <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground tabular-nums">
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h3 className="font-display text-2xl tracking-tight mt-3 mb-4">
                    {w.title}.
                  </h3>
                  <p className="text-base text-muted-foreground leading-relaxed">
                    {w.body}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Long-form content for SEO */}
      {data.longContent && data.longContent.length > 0 && (
        <section className="bg-background py-20 lg:py-28 border-t border-border">
          <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
            <div className="grid grid-cols-12 gap-8 lg:gap-12">
              <div className="col-span-12 lg:col-span-4">
                <Reveal>
                  <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                    The full picture
                  </span>
                  <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 text-balance">
                    Everything you need to know.
                  </h2>
                </Reveal>
              </div>
              <div className="col-span-12 lg:col-span-8 space-y-12">
                {data.longContent.map((section: any, i: number) => (
                  <Reveal key={i}>
                    <article>
                      <h2 className="font-display text-2xl lg:text-3xl tracking-tight mb-4">
                        {section.h2}
                      </h2>
                      <p className="text-base lg:text-lg leading-relaxed text-foreground/85 max-w-prose">
                        {section.body}
                      </p>
                      {section.list && section.list.length > 0 && (
                        <ul className="mt-5 space-y-2.5 max-w-prose">
                          {section.list.map((item: string, j: number) => (
                            <li key={j} className="flex items-start gap-3">
                              <Check className="w-4 h-4 text-primary mt-1.5 shrink-0" />
                              <span className="text-base leading-relaxed">{item}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Guest reviews (real testimonials) */}
      {data.reviews && data.reviews.length > 0 && (
        <section className="bg-muted/30 py-20 lg:py-28 border-t border-border">
          <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
            <Reveal>
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Guest reviews
              </span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 max-w-3xl text-balance">
                Why guests pick us over downtown Syracuse hotels.
              </h2>
            </Reveal>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-12">
              {data.reviews.map((r: any, i: number) => (
                <Reveal key={i}>
                  <figure className="bg-background border border-border rounded-3xl p-7 h-full">
                    <div className="flex gap-0.5 mb-4" aria-label={`${r.rating} out of 5 stars`}>
                      {Array.from({ length: r.rating }).map((_, idx) => (
                        <Star
                          key={idx}
                          className="w-4 h-4 fill-primary text-primary"
                        />
                      ))}
                    </div>
                    <blockquote className="text-base lg:text-lg leading-relaxed text-foreground/85">
                      “{r.text}”
                    </blockquote>
                    <figcaption className="mt-5 text-sm text-muted-foreground font-medium">
                      — {r.author}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
            <div className="mt-10 text-center">
              <a
                href="https://www.google.com/search?q=cicero+grand+reviews"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium underline-offset-4 hover:underline text-muted-foreground"
              >
                Read all reviews on Google →
              </a>
            </div>
          </div>
        </section>
      )}

      {/* Comparison table: us vs downtown */}
      {data.comparison && data.comparison.rows && data.comparison.rows.length > 0 && (
        <section className="bg-background py-20 lg:py-28 border-t border-border">
          <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
            <Reveal>
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Side by side
              </span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 max-w-3xl text-balance">
                {data.comparison.title}.
              </h2>
              {data.comparison.subtitle && (
                <p className="mt-5 text-base lg:text-lg text-muted-foreground max-w-2xl leading-relaxed">
                  {data.comparison.subtitle}
                </p>
              )}
            </Reveal>
            <div className="mt-12 overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b-2 border-border">
                    <th className="text-left py-4 px-4 text-xs uppercase tracking-[0.16em] text-muted-foreground font-normal">
                      Feature
                    </th>
                    <th className="text-left py-4 px-4 font-display text-lg lg:text-xl tracking-tight">
                      {data.comparison.us}
                    </th>
                    <th className="text-left py-4 px-4 font-display text-lg lg:text-xl tracking-tight text-muted-foreground">
                      {data.comparison.them}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {data.comparison.rows.map((row: any, i: number) => (
                    <tr key={i} className="border-b border-border/60">
                      <td className="py-4 px-4 text-sm text-muted-foreground">
                        {row.feature}
                      </td>
                      <td className="py-4 px-4 text-base font-medium">
                        {row.us}
                      </td>
                      <td className="py-4 px-4 text-base text-muted-foreground">
                        {row.them}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* Nearby places */}
      <section className="bg-background py-20 lg:py-28 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
          <div className="grid grid-cols-12 gap-8 lg:gap-12">
            <div className="col-span-12 lg:col-span-4">
              <Reveal>
                <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                  In the area
                </span>
                <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 text-balance">
                  Also worth your time.
                </h2>
                <p className="text-sm text-muted-foreground mt-5 max-w-md leading-relaxed">
                  See the full{' '}
                  <Link href="/area" className="underline hover:text-primary">
                    Syracuse Area Guide
                  </Link>{' '}
                  for restaurants, breweries, attractions, and more.
                </p>
              </Reveal>
            </div>
            <div className="col-span-12 lg:col-span-8">
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-1">
                {data.nearby.map((line: string, i: number) => (
                  <li
                    key={i}
                    className="py-3.5 border-b border-border/60 text-base"
                  >
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Internal links / Related pages */}
      {links.length > 0 && (
        <section aria-label="Related pages" className="bg-background py-20 lg:py-28 border-t border-border">
          <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
            <Reveal>
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Related pages
              </span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 max-w-3xl text-balance">
                Keep exploring.
              </h2>
            </Reveal>
            <ul className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="group flex items-center justify-between gap-4 px-5 py-4 rounded-2xl border border-border bg-card hover:bg-foreground hover:text-background focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary transition-colors"
                  >
                    <span className="text-sm font-medium">{link.label}</span>
                    <ArrowUpRight className="w-4 h-4 shrink-0 opacity-60 group-hover:opacity-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* FAQ */}
      <section className="bg-muted/30 py-20 lg:py-28 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10">
          <div className="grid grid-cols-12 gap-8 lg:gap-12 mb-10">
            <div className="col-span-12 lg:col-span-4">
              <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
                Common questions
              </span>
              <h2 className="font-display text-[clamp(1.8rem,4vw,3.2rem)] leading-[1] tracking-tight mt-3 text-balance">
                Frequently asked.
              </h2>
            </div>
            <div className="col-span-12 lg:col-span-8">
              <div className="divide-y divide-border">
                {data.faqs.map((faq: any, i: number) => (
                  <details key={i} className="group py-5">
                    <summary className="flex items-start justify-between gap-4 cursor-pointer list-none">
                      <h3 className="font-medium text-lg leading-snug pr-4">
                        {faq.q}
                      </h3>
                      <ChevronDown className="w-5 h-5 mt-1 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" />
                    </summary>
                    <p className="mt-3 text-base text-muted-foreground leading-relaxed max-w-prose">
                      {faq.a}
                    </p>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-background py-20 lg:py-28 border-t border-border">
        <div className="max-w-[1400px] mx-auto px-5 lg:px-10 text-center">
          <Reveal>
            <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
              {correctedAdPage ? 'Cicero, NY · Check availability and book direct' : `${data.venue.drive} from ${data.venue.name}`}
            </span>
            <h2 className="font-display text-[clamp(2rem,5vw,3.6rem)] leading-[1.05] tracking-tight mt-3 max-w-3xl mx-auto text-balance">
              Make The Cicero Grand your basecamp.
            </h2>
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <Link
                href="/rooms"
                className="inline-flex items-center px-6 h-12 rounded-full border border-foreground/15 text-sm font-medium hover:bg-foreground hover:text-background transition-colors"
              >
                See all suites
              </Link>
              <a
                href={SITE.bookingUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center px-6 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
              >
                Book a stay <ArrowUpRight className="w-4 h-4 ml-1" />
              </a>
              {slug === 'syracuse-hotels' && (
                <a
                  href="#rate-request"
                  className="inline-flex items-center px-6 h-12 rounded-full border border-foreground/15 text-sm font-medium hover:bg-foreground hover:text-background transition-colors"
                >
                  Request a crew or group rate
                </a>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
