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

export type GalleryCategory = 'All' | 'Cocktail Menu' | 'Recent Events';

export const GALLERY_CATEGORIES: readonly GalleryCategory[] = [
  'All',
  'Cocktail Menu',
  'Recent Events',
] as const;

export interface GalleryItem {
  id: string;
  index: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  subtitle: string;
  caption: string;
  src: string;
  alt: string;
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
  // Editable placeholders — replace with verified venue event & menu photography
  gallery: [
    {
      id: 'gallery-negroni-citrus',
      index: '01',
      title: 'Street 136 House Negroni & Citrus',
      category: 'Cocktail Menu',
      subtitle: 'Signature Pour · $5.00',
      caption:
        'Small-batch gin, bitter aperitivo, and fresh Kampot citrus peel stirred over hand-cut ice.',
      src: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?auto=format&fit=crop&w=1400&q=85',
      alt: 'Chilled craft cocktails garnished with citrus on a dimly lit bar counter',
    },
    {
      id: 'gallery-friday-sessions',
      index: '02',
      title: 'Friday Night Acoustic & Vinyl Sets',
      category: 'Recent Events',
      subtitle: 'Recent Event · Street 136',
      caption:
        'Warm lighting, packed barstools, and late-evening sets drifting out onto Street 136.',
      src: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=1400&q=85',
      alt: 'Guests gathered at an evening bar event under warm ambient lighting',
    },
    {
      id: 'gallery-lime-highballs',
      index: '03',
      title: 'Kampot Lime & Ginger Highballs',
      category: 'Cocktail Menu',
      subtitle: 'House Mixers · From $3.50',
      caption:
        'Crisp crushed-ice highballs built with fresh Cambodian lime and spicy ginger beer.',
      src: 'https://images.unsplash.com/photo-1536935338788-846bb9981813?auto=format&fit=crop&w=1400&q=85',
      alt: 'Two tall highball cocktails with fresh lime garnish on a dark tabletop',
    },
    {
      id: 'gallery-riverside-meetup',
      index: '04',
      title: 'Riverside Weekend Gatherings',
      category: 'Recent Events',
      subtitle: 'Recent Event · Daun Penh',
      caption:
        'Pre-midnight catchups, cold rounds at the corner tables, and easygoing Street 136 hospitality.',
      src: 'https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=1400&q=85',
      alt: 'Friends clinking glasses over cocktails during an evening bar gathering',
    },
    {
      id: 'gallery-tap-pours',
      index: '05',
      title: 'Frost-Cold Draught & Local Lagers',
      category: 'Cocktail Menu',
      subtitle: 'On Tap · From $1.50',
      caption:
        'Chilled glasses and crisp local lagers poured straight from the tap from 17:00 onward.',
      src: 'https://images.unsplash.com/photo-1575037614876-c38a4d44f5b8?auto=format&fit=crop&w=1400&q=85',
      alt: 'Cold draught beer glasses lined up along a warmly lit wooden bar',
    },
    {
      id: 'gallery-late-pour-bar',
      index: '06',
      title: 'Late-Hours Counter Service',
      category: 'Recent Events',
      subtitle: 'Recent Event · After 22:00',
      caption:
        'Behind the bar at No. 58 as the second wave of Riverside regulars rolls in.',
      src: 'https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1400&q=85',
      alt: 'Bartender pouring a cocktail across a moody glowing bar counter at night',
    },
  ] satisfies GalleryItem[],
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
