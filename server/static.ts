import express from 'express';
import type { Express } from 'express';
import fs from "node:fs";
import path from "node:path";
import { PAGE_SEO } from "../shared/page-seo";
import landingData from "../client/src/content/landing-pages.json";
import { trips } from "../shared/trip-guide";
import { relatedLinks } from "../shared/related-links";
import imageManifest from "../shared/image-manifest.json";

// =============================================================================
// Per-route JSON-LD injection
// =============================================================================
// Why this exists: React injects route-specific schema (FAQPage, EventVenue,
// BreadcrumbList) via useSeo() AFTER hydration. Google's Rich Results Test
// and some crawlers don't wait long enough to see it. To guarantee discovery,
// we inject the same schema directly into the static HTML before React runs.
// =============================================================================

const SITE_URL = "https://www.cicerogrand.com";

const weddingsSchema = [
  {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    "name": "Cicero Grand - Syracuse North — Weddings",
    "description": "Wedding venue in Cicero, NY, near Syracuse, with a ballroom and on-site hotel suites. Contact the events team about your plans.",
    "url": `${SITE_URL}/event-center/weddings`,
    "telephone": "+1-315-752-0150",
    "email": "sales@cicerogrand.com",
    "image": `${SITE_URL}/photos/cicero-grand-ballroom-wide.jpg`,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "5875 Carmenica Drive",
      "addressLocality": "Cicero",
      "addressRegion": "NY",
      "postalCode": "13039",
      "addressCountry": "US"
    },
    "geo": { "@type": "GeoCoordinates", "latitude": 43.1819, "longitude": -76.1145 }
  },
  {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": [
      { "@type": "Question", "name": "Can we host the ceremony and reception in the same room?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes. We flip the room from ceremony to reception during cocktail hour — no second-venue logistics, no transportation gap, no extra rental fee." } },
      { "@type": "Question", "name": "Is a tasting included?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every plated and buffet wedding package includes a complimentary menu tasting for up to four guests." } },
      { "@type": "Question", "name": "Do you offer a guest-room block?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes. Every wedding qualifies for a discounted block of suites at preferred rates, plus a complimentary suite for the couple on the wedding night." } },
      { "@type": "Question", "name": "Can we bring our own caterer?",
        "acceptedAnswer": { "@type": "Answer", "text": "Yes. Choose our in-house catering team or bring an outside caterer. Outside-catering fees apply. Tables, chairs and house linens are included. China, glassware, silverware and kitchen access are available at additional cost, not included in the base rental. Your written proposal confirms the selected services and charges." } },
      { "@type": "Question", "name": "What about other outside vendors?",
        "acceptedAnswer": { "@type": "Answer", "text": "Florists, photographers, videographers, DJs, bands, and officiants are all welcome. We can recommend trusted local vendors or work with anyone you choose." } },
      { "@type": "Question", "name": "What about decor and setup?",
        "acceptedAnswer": { "@type": "Answer", "text": "Tables, chairs and house linens are included. We'll set up your centerpieces, place cards and signage at no extra charge; please drop them off ahead of time. China, glassware, silverware and kitchen access are optional paid add-ons, not included in the base rental. Your written proposal confirms selected services and fees." } },
      { "@type": "Question", "name": "How far in advance should we book?",
        "acceptedAnswer": { "@type": "Answer", "text": "Most weddings book 9–18 months ahead. Saturday evenings during peak season (May–October) book first, so reach out as early as you can." } }
    ]
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Event Center", "item": `${SITE_URL}/event-center` },
      { "@type": "ListItem", "position": 3, "name": "Weddings", "item": `${SITE_URL}/event-center/weddings` }
    ]
  }
];

const corporateSchema = [
  {
    "@context": "https://schema.org",
    "@type": "EventVenue",
    "name": "Cicero Grand - Syracuse North — Corporate Meetings & Conferences",
    "description": "Corporate meeting venue near Syracuse, NY. A/V, in-house catering (or bring your own), and on-site hotel suites for attendees.",
    "url": `${SITE_URL}/event-center/corporate-meetings`,
    "telephone": "+1-315-752-0150",
    "email": "sales@cicerogrand.com",
    "image": `${SITE_URL}/photos/cicero-grand-ballroom-wide.jpg`,
    "address": {
      "@type": "PostalAddress",
      "streetAddress": "5875 Carmenica Drive",
      "addressLocality": "Cicero",
      "addressRegion": "NY",
      "postalCode": "13039",
      "addressCountry": "US"
    },
    "geo": { "@type": "GeoCoordinates", "latitude": 43.1819, "longitude": -76.1145 }
  },
  {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": `${SITE_URL}/` },
      { "@type": "ListItem", "position": 2, "name": "Event Center", "item": `${SITE_URL}/event-center` },
      { "@type": "ListItem", "position": 3, "name": "Corporate Meetings", "item": `${SITE_URL}/event-center/corporate-meetings` }
    ]
  }
];

const ROUTE_SCHEMA: Record<string, { title: string; description: string; schema: object[] }> = {
  "/": {
    title: "Syracuse, NY Hotel off I-81 in Cicero | Cicero Grand - Syracuse North",
    description: "All-suite Syracuse area hotel in Cicero, off I-81 Exit 98, 13 minutes from downtown Syracuse. Free hot breakfast, free parking and an indoor pool.",
    schema: [],
  },
  "/rooms": {
    title: "All-Suite Hotel Rooms · Microwave & Mini-Fridge · Cicero Grand",
    description: "All-suite rooms with a microwave, mini-fridge, separate living area and 55\" smart TV. King, queen and accessible options. Free breakfast and parking. Book direct.",
    schema: [],
  },
  "/amenities": {
    title: "Free Breakfast · Indoor Pool · Pet Friendly · Cicero Grand Hotel NY",
    description: "Free hot breakfast every morning, heated indoor pool, 24-hr fitness center, fast free Wi-Fi, free parking, pet friendly, 100% smoke-free. Cicero NY · off I-81 Exit 98.",
    schema: [],
  },
  "/area": {
    title: "Things to Do Near Cicero NY · Syracuse Attractions Guide | Cicero Grand",
    description: "Oneida Lake, Destiny USA, downtown Syracuse, Green Lakes State Park, NBT Bank Stadium, Empower Amphitheater — all minutes from The Cicero Grand. Local dining, shopping & event guide.",
    schema: [],
  },
  "/offers": {
    title: "Hotel Deals & Special Offers · The Cicero Grand · Syracuse NY",
    description: "Explore direct-booking perks. Weekly and monthly long-stay rates, weekend getaway packages, sports team blocks, and Micron crew rates. Ask about current offers — call (315) 752-0150.",
    schema: [],
  },
  "/direct-perks": {
    title: "Direct Booking Perks · Upgrades & Late Checkout · Cicero Grand",
    description: "Explore direct-booking perks at The Cicero Grand: room upgrades and late checkout subject to availability, a return-stay offer, and a welcome amenity.",
    schema: [],
  },
  "/micron-crew-long-stay": {
    title: "Micron Crew Housing · 6 min from White Pine Fab · Cicero Grand",
    description: "Ask about Micron crew stays at Cicero Grand off I-81 Exit 98. Suites with a microwave and mini-fridge, free breakfast and parking. Sales: (315) 715-7410.",
    schema: [],
  },
  "/event-center": {
    title: "Syracuse Event Venue · Weddings, Banquets, Meetings | The Cicero Grand",
    description: "Syracuse-area event center for weddings, corporate meetings, sports teams, showers, milestones, and celebrations of life. Outside caterers welcome. Tour — (315) 752-0150.",
    schema: [],
  },
  "/event-center/weddings": {
    title: "Wedding Venue Near Syracuse, NY | Cicero Grand",
    description: "Plan a wedding celebration in Cicero, NY, near Syracuse. Ask about ballroom layouts, catering arrangements and hotel suites for guests. Request a tour.",
    schema: weddingsSchema,
  },
  "/event-center/corporate-meetings": {
    title: "Meeting Rooms Syracuse NY · Free A/V, Wi-Fi & Parking | The Cicero Grand",
    description: "Conference & meeting rooms 6 min from Micron, off I-81 Exit 98. Free A/V, Wi-Fi & parking. Catered breakfast and lunch packages. Discounted suite blocks for out-of-town attendees. Call (315) 752-0150.",
    schema: corporateSchema,
  },
  "/event-center/social-events": {
    title: "Syracuse Banquet Hall · Showers, Birthdays, Reunions | The Cicero Grand",
    description: "Private banquet hall in Cicero, NY for showers, birthdays, reunions and celebrations. In-house and outside catering options. Ask about services and fees.",
    schema: [],
  },
  "/contact": {
    title: "Contact The Cicero Grand · (315) 752-0150 · Cicero NY",
    description: "The Cicero Grand · 5875 Carmenica Dr, Cicero, NY 13039 · (315) 752-0150. Front desk 24/7. Book direct or email sales@cicerogrand.com.",
    schema: [],
  },
  "/gallery": {
    title: "Photo Gallery · The Cicero Grand Hotel · Cicero NY",
    description: "Photos of our suites, indoor pool, event center, and Cicero NY hotel. See the difference before you book.",
    schema: [],
  },
  // SEO landing pages (2026-08-31): server-side title/description for geo + intent queries.
  // Previously these pages inherited the homepage <title>, which killed rankings for
  // "hotels near micron", "hotels in cicero ny", etc. Now Googlebot sees unique metadata.
  "/hotels-near-destiny-usa": {
    title: "Hotels Near Destiny USA · 12 Min from Mall · The Cicero Grand",
    description: "Stay 12 minutes from Destiny USA at The Cicero Grand. Suite occupancy varies by room type. Free hot breakfast, indoor pool, free parking. Explore our direct-booking perks.",
    schema: [],
  },
  "/hotels-near-syracuse-airport": {
    title: "Hotels Near Syracuse Hancock Airport (SYR) · 14 Min · The Cicero Grand",
    description: "Just 14 minutes from Syracuse Hancock International Airport. All-suite rooms, free breakfast, indoor pool, free parking — leave your car while you fly. Book direct.",
    schema: [],
  },
  "/hotels-near-jma-wireless-dome": {
    title: "Hotels Near JMA Wireless Dome · Syracuse University · The Cicero Grand",
    description: "Sixteen minutes from the JMA Wireless Dome and Syracuse University campus. All-suite rooms, free breakfast, free parking. Book your game-weekend stay direct.",
    schema: [],
  },
  "/hotels-near-micron": {
    title: "Hotels Near Micron Megafab · 6 Min Away · The Cicero Grand",
    description: "Closest full-service hotel to Micron's Clay megafab. Six minutes from the build site. Extended-stay rates, direct billing, free truck parking. Book project crew rooms direct.",
    schema: [],
  },
  "/hotels-near-turning-stone": {
    title: "Hotels Near Turning Stone Casino · 35 Min · The Cicero Grand",
    description: "Stay 35 minutes from Turning Stone Casino at The Cicero Grand. Suite occupancy varies by room type. Free breakfast, free parking. Better rates than staying on-site for shows and events.",
    schema: [],
  },
  "/hotels-near-empower-amphitheater": {
    title: "Hotels Near Empower FCU Amphitheater · 12 Min · The Cicero Grand",
    description: "Stay 12 minutes from Empower FCU Amphitheater. All-suite rooms, free hot breakfast, indoor pool, free parking. Quiet sleep after the show. Book direct.",
    schema: [],
  },
  "/hotels-near-upstate-medical": {
    title: "Hotels Near Upstate Medical University · 15 Min · The Cicero Grand",
    description: "All-suite hotel 15 minutes from Upstate Medical University and Crouse Hospital. Free hot breakfast, indoor pool, free parking. Patient-family rates available.",
    schema: [],
  },
  "/hotels-near-nys-fair": {
    title: "Hotels Near NYS Fairgrounds & Expo Center · 13 Min · The Cicero Grand",
    description: "13 minutes to the NYS Fairgrounds and Expo Center. Year-round events: Great NYS Fair, concerts, trade shows, RV & boat shows, holiday markets. Group and vendor rates. Free breakfast + parking.",
    schema: [],
  },
  "/hotels-syracuse-ny": {
    title: "Hotels near Syracuse, NY | Cicero Grand - Syracuse North",
    description: "All-suite hotel 13 minutes from downtown Syracuse, NY and 8 from the airport. Free hot breakfast, free parking and an indoor pool. Check rates and book direct.",
    schema: [],
  },
  "/cicero-ny-hotels": {
    title: "Hotels in Cicero, NY · The Cicero Grand · All-Suite",
    description: "The Cicero Grand is an all-suite hotel in Cicero, NY — I-81 Exit 98. Free hot breakfast, indoor pool, free parking, pet-friendly. Minutes from Syracuse and Oneida Lake.",
    schema: [],
  },
  "/pet-friendly-hotels-syracuse": {
    title: "Pet-Friendly Hotels in Syracuse · The Cicero Grand",
    description: "Looking for pet-friendly hotels in Syracuse, NY? The Cicero Grand welcomes dogs and cats in our all-suite rooms. Free hot breakfast, indoor pool, free parking. Book direct.",
    schema: [],
  },
  "/hotels-clay-ny": {
    title: "Hotels Near Micron Clay NY · 7 Min from White Pine Fab · Cicero Grand",
    description: "Stay near Clay, NY, at Cicero Grand off I-81 Exit 98. Suites with a microwave and mini-fridge, free breakfast and parking. Ask about crew rates: (315) 715-7410.",
    schema: [],
  },
  "/hotel-syracuse-ny": {
    title: "Cicero to Syracuse: Drive Times | Cicero Grand - Syracuse North",
    description: "Plan the drive from Cicero to downtown Syracuse, Destiny USA or Hancock Airport. Check distances, campus parking and hospital drop-off tips before you leave.",
    schema: [],
  },
  "/hotels-liverpool-ny": {
    title: "Hotels in Liverpool, NY · The Cicero Grand · Near JMA Wireless & NYS Fair",
    description: "Hotels near Liverpool, NY — The Cicero Grand is 8 minutes north via I-81. All-suite rooms, free hot breakfast, indoor pool, free parking, pet-friendly. Near JMA Wireless, the NYS Fairgrounds, and Onondaga Lake.",
    schema: [],
  },
  "/hotels-near-lockheed-martin-syracuse": {
    title: "Hotels Near Lockheed Martin Salina · 10 Min Away · The Cicero Grand",
    description: "Closest all-suite hotel to Lockheed Martin's Salina campus. Direct billing for defense corporate accounts, quiet suites for engineers, free parking. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-syracuse-university": {
    title: "Hotels Near Syracuse University · 15 Min from Campus · The Cicero Grand",
    description: "All-suite hotel 15 minutes from Syracuse University campus and the JMA Wireless Dome. Parent weekend rates, group blocks for commencement + reunions, free breakfast. Book direct.",
    schema: [],
  },
  "/hotels-near-crouse-hospital": {
    title: "Hotels Near Crouse Hospital · 15 Min · Family Rates · The Cicero Grand",
    description: "All-suite hotel 15 minutes from Crouse Hospital in Syracuse. Patient-family rates, weekly nurse rates, quiet suites, free breakfast. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-st-josephs-hospital-syracuse": {
    title: "Hotels Near St. Joseph's Hospital Syracuse · Family Rates · The Cicero Grand",
    description: "All-suite hotel near St. Joseph's Hospital in Syracuse. Suites with a microwave and mini-fridge, free breakfast and parking. Call (315) 752-0150 to book direct.",
    schema: [],
  },
  "/hotels-near-srctec-syracuse": {
    title: "Hotels Near SRCTec / SRC Inc. · 6 Min Away · The Cicero Grand",
    description: "Closest all-suite hotel to SRCTec and SRC Inc. — six minutes away. Direct billing for defense corporate accounts, quiet suites for engineers, secure parking. Book direct.",
    schema: [],
  },
  "/hotels-near-rtx-raytheon-syracuse": {
    title: "Hotels Near RTX / Raytheon East Syracuse · 12 Min · The Cicero Grand",
    description: "All-suite hotel 12 minutes from RTX/Raytheon Technologies in East Syracuse. Direct billing for defense corporate accounts, quiet suites, secure parking. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-raytheon-syracuse": {
    title: "Hotels Near Raytheon East Syracuse · 12 Min · The Cicero Grand",
    description: "All-suite hotel 12 minutes from Raytheon/RTX in East Syracuse. Direct billing for defense corporate accounts, quiet suites, secure parking. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-national-grid-syracuse": {
    title: "Hotels Near National Grid Syracuse · Storm-Response Rates · The Cicero Grand",
    description: "All-suite hotel 12 minutes from National Grid's Syracuse offices. Emergency storm-response block pricing, direct billing, hot breakfast starting 6 AM, free parking. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-va-medical-center-syracuse": {
    title: "Hotels Near Syracuse VA Medical Center · Veteran Rates · The Cicero Grand",
    description: "All-suite hotel 18 minutes from Syracuse VA Medical Center. Veteran discount, patient-family rates, ADA rooms with roll-in shower, 24/7 check-in, free breakfast, free parking. Book direct at (315) 752-0150.",
    schema: [],
  },
  "/hotels-near-le-moyne-college": {
    title: "Hotels Near Le Moyne College · 18 Min · Parent Weekend Rates · The Cicero Grand",
    description: "All-suite hotel 18 minutes from Le Moyne College campus. Parent-weekend rates, group blocks for athletic teams and admitted-student events, free breakfast, free parking. Book direct at (315) 752-0150.",
    schema: [],
  },
};

export function injectRouteSchema(html: string, route: string): string {
  const existing = ROUTE_SCHEMA[route];
  const landing = Object.values(landingData).find(page => page.path === route);
  const metadata = PAGE_SEO[route] ?? (landing ? { title: landing.title, description: landing.description } : undefined);
  if (!existing && !metadata) return html;
  const config = { ...existing, ...metadata, schema: existing?.schema ?? [] };
  const escapeHtml = (value: string) => value
    .replace(/&/g, "&amp;").replace(/"/g, "&quot;")
    .replace(/</g, "&lt;").replace(/>/g, "&gt;");

  const scriptBlocks = config.schema
    .map((s) => `    <script type="application/ld+json">\n${JSON.stringify(s, null, 2)}\n    </script>`)
    .join("\n");

  // Inject route-specific schema right before </head>
  let out = html.replace("</head>", `${scriptBlocks}\n  </head>`);
  const hero = route === "/" ? "/photos/exterior-entrance.jpg"
    : route === "/micron-crew-long-stay" ? "/photos/exterior-1.jpg"
    : landing?.ogImage;
  const image = hero ? imageManifest[hero as keyof typeof imageManifest] : undefined;
  if (image?.variants.length) {
    const largest = image.variants[image.variants.length - 1];
    const srcset = image.variants.map(v => `${v.src} ${v.width}w`).join(", ");
    const media = route === "/" ? ' media="(min-width: 768px)"' : "";
    const mobile = route === "/" ? '<link rel="preload" as="image" type="image/webp" href="/photos/exterior-entrance-mobile.webp" media="(max-width: 767px)" fetchpriority="high" />\n' : "";
    out = out.replace("</head>", `${mobile}<link rel="preload" as="image" type="image/webp" href="${largest.src}" imagesrcset="${srcset}" imagesizes="100vw" fetchpriority="high"${media} />\n</head>`);
  }

  // Override the <title> for this route
  out = out.replace(
    /<title>[^<]*<\/title>/,
    `<title>${escapeHtml(config.title)}</title>`
  );

  // Override the meta description
  out = out.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(config.description)}" />`
  );

  // Update canonical
  out = out.replace(
    /<link rel="canonical" href="[^"]*"\s*\/?>/,
    `<link rel="canonical" href="${SITE_URL}${route}" />`
  );

  // Synchronize social metadata on every route, not just the event pages.
  for (const [attr, key, value] of [
    ["property", "og:title", config.title],
    ["property", "og:description", config.description],
    ["property", "og:url", `${SITE_URL}${route}`],
    ["name", "twitter:title", config.title],
    ["name", "twitter:description", config.description],
  ]) {
    const tag = `<meta ${attr}="${key}" content="${escapeHtml(value)}" />`;
    const pattern = new RegExp(`<meta ${attr}="${key}" content="[^"]*"\\s*\\/?>`);
    out = pattern.test(out) ? out.replace(pattern, tag) : out.replace("</head>", `${tag}\n</head>`);
  }

  // Social crawlers do not execute React. Use the real venue photo in the
  // initial HTML so Facebook and other shared event links preview correctly.
  if (route === "/gallery" || route.startsWith("/event-center")) {
    const image = `${SITE_URL}/photos/cicero-grand-ballroom-wide.jpg`;
    const safeTitle = config.title.replace(/&/g, "&amp;").replace(/"/g, "&quot;");
    out = out.replace(/<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${safeTitle}" />`);
    out = out.replace(/<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${SITE_URL}${route}" />`);
    out = out.replace(/<meta (?:property|name)="(?:og:image|og:image:alt|twitter:image|twitter:image:alt)"[^>]*>/g, "");
    out = out.replace("</head>", `<meta property="og:image" content="${image}" />
      <meta property="og:image:alt" content="The actual Cicero Grand ballroom in Cicero, NY" />
      <meta name="twitter:image" content="${image}" />
      <meta name="twitter:image:alt" content="The actual Cicero Grand ballroom in Cicero, NY" />
    </head>`);
  }
  if (landing) out = injectLandingContent(out, landing as any);
  if (route === "/") {
    // The same copy and links visitors see on the homepage. React replaces it
    // on mount; search and AI crawlers read it in the first HTML response.
    const homeLinks: [string, string][] = [
      ["/rooms", "Rooms and suites"], ["/amenities", "Amenities"],
      ["/hotels-syracuse-ny", "Hotels in Syracuse, NY"], ["/cicero-ny-hotels", "Hotels in Cicero, NY"],
      ["/hotels-near-syracuse-airport", "Hotels near Syracuse Airport"], ["/hotels-near-destiny-usa", "Hotels near Destiny USA"],
      ["/event-center", "Banquet hall and event center"], ["/event-center/weddings", "Wedding venues in Syracuse, NY"],
      ["/event-center/corporate-meetings", "Corporate meeting rooms"], ["/area", "Syracuse area guide"],
      ["/offers", "Offers"], ["/contact", "Contact"],
    ];
    out = out.replace('<div id="root"></div>', `<div id="root"><main id="ssr-home" style="min-height:100vh;box-sizing:border-box;padding:8rem 1.5rem 3rem;background:#1c1a17;color:#fff"><p>All-suite hotel near Syracuse, NY</p><h1>Cicero Grand - Syracuse North</h1><p>An all-suite hotel just north of Syracuse, NY, off I-81 Exit 98 in Cicero. About 13 minutes to downtown Syracuse and 8 to Syracuse Hancock Airport.</p><p>Every room is a suite. Breakfast is hot. Parking is free. The pool is open year-round. Destiny USA, Oneida Lake and the Micron site in Clay are all close by.</p><h2>Amenities</h2><ul><li>Free hot breakfast every morning</li><li>Indoor heated pool</li><li>Fitness center</li><li>Free Wi-Fi</li><li>Free parking for cars, trucks and coaches</li><li>Pet friendly</li><li>100% smoke free</li></ul><h2>What guests come to us for</h2><ul>${homeLinks.map(([href, label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul><p>5875 Carmenica Drive, Cicero, NY 13039. Call <a href="tel:+13157520150">(315) 752-0150</a>.</p></main></div>`);
  }
  if (route === "/area") {
    const guide = trips.map(({topic, links}) => `<h2>${topic}</h2><ul>${links.map(([href,label]) => `<li><a href="${href}">${label}</a></li>`).join("")}</ul>`).join("");
    out = out.replace('<div id="root"></div>', `<div id="root"><main><h1>Syracuse area guide</h1>${guide}<h2 id="oneida-lake">Oneida Lake</h2><p>Plan a fishing or boating trip from Brewerton.</p></main></div>`);
  }
  return out;
}

// Crawler-visible landing page content. React's createRoot replaces this on
// mount, so visitors see the normal page; search engines get the copy, FAQs
// and internal links in the first HTML response.
function injectLandingContent(html: string, page: any): string {
  const esc = (v: unknown) => String(v ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  const list = (items: unknown[] | undefined) =>
    items?.length ? `<ul>${items.map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : "";
  const why = Array.isArray(page.why)
    ? page.why.map((w: any) => `<h3>${esc(w.title)}</h3><p>${esc(w.body)}</p>`).join("") : "";
  const faqs = Array.isArray(page.faqs) ? page.faqs : [];
  const faqHtml = faqs.map((f: any) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join("");
  const links = Array.isArray(page.internalLinks)
    ? `<ul>${relatedLinks(page.internalLinks, page.path).map(l => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`).join("")}</ul>` : "";
  const body = `<main id="ssr-landing"><h1>${esc(page.h1)}</h1><p>${esc(page.subtitle)}</p>${list(page.highlights)}<p>${esc(page.intro)}</p>${why}${page.nearby?.length ? `<h2>Nearby</h2>${list(page.nearby)}` : ""}${faqs.length ? `<h2>Frequently asked questions</h2>${faqHtml}` : ""}${links}<p><a href="/rooms">See suites and book direct</a> or call <a href="tel:+13157520150">(315) 752-0150</a>.</p></main>`;
  const schema: object[] = [{
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: page.h1, item: `${SITE_URL}${page.path}` },
    ],
  }];
  if (faqs.length) schema.push({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f: any) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  });
  const blocks = schema.map(s => `<script type="application/ld+json" data-ssr-landing="1">${JSON.stringify(s).replace(/</g, "\\u003c")}</script>`).join("\n");
  return html
    .replace("</head>", `${blocks}\n</head>`)
    .replace('<div id="root"></div>', `<div id="root">${body}</div>`);
}

export function serveStatic(app: Express) {
  const distPath = path.resolve(__dirname, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // Read index.html once at startup
  const indexHtmlPath = path.resolve(distPath, "index.html");
  const indexHtml = fs.readFileSync(indexHtmlPath, "utf-8");

  app.use(express.static(distPath, {
    index: false,
    setHeaders(res, file) {
      if (/[\\/]assets[\\/]/.test(file)) {
        // Vite filenames contain content hashes; never apply this to HTML or APIs.
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else if (/\.(?:webp|avif|jpg|jpeg|png|woff2)$/i.test(file)) {
        res.setHeader("Cache-Control", "public, max-age=86400");
      }
    },
  }));

  // 301 redirects for retired thin-content landing pages. These pages had
  // 90-day CTR of 0% and were pruned to consolidate authority into the
  // homepage. Preserves any legacy backlinks.
  const RETIRED_REDIRECTS: Record<string, string> = {
    "/hotels-baldwinsville-ny": "/",
    "/hotels-brewerton-ny": "/",
    "/hotels-east-syracuse-ny": "/",
    "/hotels-cicero-ny": "/cicero-ny-hotels",
    "/hotel-cicero-ny": "/cicero-ny-hotels",
  };
  app.use((req, res, next) => {
    const fullPath = req.originalUrl.split("?")[0].replace(/\/+$/, "") || "/";
    const dest = RETIRED_REDIRECTS[fullPath];
    if (dest) return res.redirect(301, dest);
    next();
  });

  // SPA fallback: serve index.html for any non-asset route, with per-route
  // schema injected when applicable. Refuse to serve HTML for asset-like
  // paths (e.g. .js, .css, .png) so a missing asset returns 404 instead of
  // an HTML page that the browser tries to execute as JS — which silently
  // blanks the page.
  // NOTE: Express 5's app.use mounts at a prefix, so req.path inside the
  // handler is RELATIVE to the mount point (always "/" when mounted at "/").
  // We must use req.originalUrl (minus the querystring) to get the actual
  // request path for per-route schema lookups.
  app.use((req, res) => {
    const fullPath = req.originalUrl.split("?")[0];

    if (/\.[a-zA-Z0-9]+$/.test(fullPath)) {
      return res.status(404).type("text/plain").send("Not found");
    }
    const route = fullPath.replace(/\/+$/, "") || "/";
    const html = injectRouteSchema(indexHtml, route);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache");
    res.send(html);
  });
}
