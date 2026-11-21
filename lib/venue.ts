export interface VenueHoursRow {
  days: string;
  hours: string;
  schemaDays: string[];
  opens: string;
  closes: string;
}

export type DrinkCategory =
  | 'All'
  | 'Draught & Beer'
  | 'Cocktails & Mixers'
  | 'Zero-Proof';

export const DRINK_CATEGORIES: readonly DrinkCategory[] = [
  'All',
  'Draught & Beer',
  'Cocktails & Mixers',
  'Zero-Proof',
] as const;

export interface DrinkHighlight {
  index: string;
  title: string;
  category: Exclude<DrinkCategory, 'All'>;
  detail: string;
  priceRange: string;
  tag: string;
}

export interface ContactChannel {
  label: string;
  value: string;
  href: string | null;
  note: string;
}

export const VENUE = {
  name: 'Kangaroo Bar',
  shortName: 'Kangaroo Bar',
  streetNumber: '58',
  streetName: 'Street 136',
  neighborhood: 'Riverside · Daun Penh',
  city: 'Phnom Penh',
  country: 'Cambodia',
  countryCode: 'KH',
  fullAddress: 'No. 58, Street 136, Phnom Penh, Cambodia',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Kangaroo+Bar%2C+No.+58+Street+136%2C+Phnom+Penh%2C+Cambodia',
  seo: {
    title: 'Kangaroo Bar — No. 58, Street 136, Phnom Penh',
    description:
      'Drop into Kangaroo Bar at No. 58, Street 136 in Phnom Penh. Cold drinks, laid-back nights, and good company after dark near the Riverside.',
    keywords: [
      'Kangaroo Bar',
      'Kangaroo Bar Phnom Penh',
      'Street 136 Phnom Penh',
      'Phnom Penh nightlife',
      'Riverside bar Phnom Penh',
      'No. 58 Street 136',
      'Daun Penh bar',
      'Cambodia bars',
    ],
  },
  images: {
    hero: {
      src: 'https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1600&q=88',
      alt: 'Warmly lit counter and seating inside Kangaroo Bar on Street 136 in Phnom Penh',
      captionLeft: 'After-hours on Street 136',
      captionRight: 'No. 58 · Phnom Penh',
    },
    band: {
      src: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1800&q=85',
      alt: 'Chilled cocktail glasses prepared along the bar counter',
      caption: 'Kangaroo Bar · Street 136, Phnom Penh',
    },
  },
  // Editable placeholders — update with verified venue schedule before launch
  hours: [
    {
      days: 'Mon – Thu',
      hours: '17:00 – 01:00',
      schemaDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday'],
      opens: '17:00',
      closes: '01:00',
    },
    {
      days: 'Fri – Sun',
      hours: '17:00 – 02:30',
      schemaDays: ['Friday', 'Saturday', 'Sunday'],
      opens: '17:00',
      closes: '02:30',
    },
  ] satisfies VenueHoursRow[],
  happyHourPlaceholder: 'Daily 17:00 – 20:00 (Placeholder — confirm in venue)',
  // Editable placeholders — swap with verified pours & pricing
  drinks: [
    {
      index: '01',
      title: 'Cold Draught & Local Lagers',
      category: 'Draught & Beer',
      detail:
        'Ice-cold Cambodian draught pours and crisp chilled cans served straight from the tap.',
      priceRange: 'From $1.50',
      tag: 'Tap & Bottle',
    },
    {
      index: '02',
      title: 'Imported Crisp Pilsners',
      category: 'Draught & Beer',
      detail:
        'Chilled international bottles and pale ales kept frost-cold for warm Riverside evenings.',
      priceRange: 'From $3.00',
      tag: 'Chilled Glass',
    },
    {
      index: '03',
      title: 'House Mixers & Highballs',
      category: 'Cocktails & Mixers',
      detail:
        'Straightforward gin & tonics, rum & colas, and fresh-pressed Kampot lime highballs.',
      priceRange: 'From $3.50',
      tag: 'Well & Call',
    },
    {
      index: '04',
      title: 'Street 136 Evening Cocktails',
      category: 'Cocktails & Mixers',
      detail:
        'Stirred classics and citrus-forward house pours built for late-night conversations.',
      priceRange: 'From $5.00',
      tag: 'House Pour',
    },
    {
      index: '05',
      title: 'Fresh Lime & Ginger Sodas',
      category: 'Zero-Proof',
      detail:
        'Pressed Cambodian lime over crushed ice with sparkling soda or spicy ginger beer.',
      priceRange: 'From $1.50',
      tag: 'Zero-Proof',
    },
    {
      index: '06',
      title: 'Botanical Tonic Serves',
      category: 'Zero-Proof',
      detail:
        'Crisp tonic water, bitters-inspired citrus twists, and chilled soft drinks all night.',
      priceRange: 'From $2.00',
      tag: 'Alcohol-Free',
    },
  ] satisfies DrinkHighlight[],
  // Editable placeholders — replace with verified phone, Telegram, and social handles
  contacts: [
    {
      label: 'Phone / WhatsApp',
      value: '+855 (0) 12 000 058',
      href: null,
      note: 'Placeholder — add verified venue number',
    },
    {
      label: 'Telegram',
      value: '@kangaroobar136',
      href: null,
      note: 'Placeholder — link active Telegram handle',
    },
    {
      label: 'Instagram / Facebook',
      value: '@kangaroobar.phnompenh',
      href: null,
      note: 'Placeholder — link verified social profile',
    },
  ] satisfies ContactChannel[],
} as const;

export function buildVenueJsonLd(baseUrl: string): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BarOrPub',
    name: VENUE.name,
    description: VENUE.seo.description,
    url: baseUrl,
    image: [VENUE.images.hero.src, VENUE.images.band.src],
    hasMap: VENUE.mapsUrl,
    priceRange: '$$',
    servesCuisine: 'Drinks & Cocktails',
    address: {
      '@type': 'PostalAddress',
      streetAddress: `${VENUE.streetNumber}, ${VENUE.streetName}`,
      addressLocality: VENUE.city,
      addressRegion: VENUE.city,
      addressCountry: VENUE.countryCode,
    },
    openingHoursSpecification: VENUE.hours.map((row) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: row.schemaDays,
      opens: row.opens,
      closes: row.closes,
    })),
  };
}
