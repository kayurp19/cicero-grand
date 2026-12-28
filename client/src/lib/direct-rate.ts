/** Cloudbeds "Book Direct Rate": 15% off the Non-Refundable rate, website and
 *  phone only, stays through March 31, 2027. The copy hides itself afterward. */
const ENDS_AT = Date.parse('2027-04-01T00:00:00-04:00');

export function directRateActive(now = Date.now()) {
  return now < ENDS_AT;
}

export const DIRECT_RATE_OFFER = {
  id: 'book-direct-rate',
  badge: 'Website and phone only',
  title: 'Book direct and save 15%',
  description:
    'Take 15% off our non-refundable rate on most suites for January through March 2027 stays. Free hot breakfast, parking and Wi-Fi are included. Choose Book Direct Rate when you check your dates. Subject to availability; payment is non-refundable.',
  cta: 'Check dates and book',
  ctaHref: 'https://us2.cloudbeds.com/reservation/Uw3WC6',
};
