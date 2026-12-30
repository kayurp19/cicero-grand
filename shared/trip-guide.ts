export const trips = [
  { topic: 'Shopping and entertainment', links: [
    ['/hotels-near-destiny-usa', 'Destiny USA'],
    ['/hotels-near-jma-wireless-dome', 'JMA Wireless Dome'],
    ['/hotels-near-nys-fair', 'New York State Fair'],
  ] },
  { topic: 'Hospital visits', links: [
    ['/hotels-near-crouse-hospital', 'Crouse Hospital'],
    ['/hotels-near-upstate-medical', 'Upstate Medical'],
    ['/hotels-near-st-josephs-hospital-syracuse', 'St. Joseph’s Hospital'],
  ] },
  { topic: 'Work and campus visits', links: [
    ['/hotels-near-micron', 'Micron in Clay'],
    ['/hotels-near-syracuse-university', 'Syracuse University'],
    ['/corporate', 'Business travel'],
  ] },
  { topic: 'Getting here and outdoors', links: [
    ['/cicero-ny-hotels', 'Cicero and Brewerton'],
    ['/hotels-syracuse-ny', 'Hotels in Syracuse, NY'],
    ['/hotels-near-syracuse-airport', 'Syracuse airport'],
    ['/pet-friendly-hotels-syracuse', 'Travel with pets'],
    ['#oneida-lake', 'Oneida Lake fishing and boating'],
  ] },
] as const;

export function hasTripDistance(venue: { miles: string; drive: string }) {
  return /^[1-9]\d* minutes?\b/.test(venue.drive) &&
    /^\d+(?:\.\d+)? mi(?:les)?\b/.test(venue.miles) && parseFloat(venue.miles) > 0;
}
