import type { StaticImageData } from 'next/image';
import type { BarIconName } from '@/components/BarIcon';
import heroVelvetLoungeImg from '@/src/assets/images/hero_velvet_lounge_1796566272633.jpg';
import bandBrassPourImg from '@/src/assets/images/band_brass_pour_1796566272965.jpg';
import galleryCoupeCitrusImg from '@/src/assets/images/gallery_coupe_citrus_1796566272620.jpg';
import gallerySmokyOldFashionedImg from '@/src/assets/images/gallery_smoky_old_fashioned_1796566273635.jpg';
import galleryAperitivoHighballImg from '@/src/assets/images/gallery_aperitivo_highball_1796566274619.jpg';
import galleryMidnightJazzCornerImg from '@/src/assets/images/gallery_midnight_jazz_corner_1796566274573.jpg';

export interface VenueHoursRow {
  days: string;
  hours: string;
  schemaDays: string[];
  opens: string;
  closes: string;
}

export type FlavorProfile =
  | 'All'
  | 'Spirit-Forward'
  | 'Citrus & Bright'
  | 'Smoky'
  | 'Zero-Proof';

export const DRINK_PROFILES: readonly FlavorProfile[] = [
  'All',
  'Spirit-Forward',
  'Citrus & Bright',
  'Smoky',
  'Zero-Proof',
] as const;

export type GlasswareIconName = Extract<
  BarIconName,
  'coupe' | 'rocks' | 'nick-nora' | 'highball'
>;

export interface CocktailEntry {
  index: string;
  title: string;
  profile: Exclude<FlavorProfile, 'All'>;
  abv: string;
  price: string;
  glassware: GlasswareIconName;
  glasswareLabel: string;
  spiritBase: string;
  iceFormat: string;
  detail: string;
  pairingNotes: string;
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
  asset: StaticImageData;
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
      'Mid-century velvet cocktail lounge and aperitivo bar at No. 58, Street 136 in Phnom Penh. Stirred classics, bright citrus highballs, and late-night vinyl near the Riverside.',
    keywords: [
      'Kangaroo Bar',
      'Kangaroo Bar Phnom Penh',
      'Street 136 Phnom Penh',
      'Phnom Penh cocktail bar',
      'Riverside bar Phnom Penh',
      'No. 58 Street 136',
      'Daun Penh cocktail lounge',
      'Cambodia bars',
    ],
  },
  images: {
    hero: {
      asset: heroVelvetLoungeImg,
      src: heroVelvetLoungeImg.src,
      alt: 'Candlelit velvet booths and brushed brass cocktail bar inside Kangaroo Bar at No. 58 Street 136',
      captionLeft: 'After Hours on Street 136',
      captionRight: 'No. 58 · Phnom Penh',
    },
    band: {
      asset: bandBrassPourImg,
      src: bandBrassPourImg.src,
      alt: 'Bartender pouring an amber spirit through a brass julep strainer over a hand-cut ice sphere',
      caption: 'Kangaroo Bar · Hand-Cut Ice & Brushed Brass Service',
    },
  },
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
  aperitivoWindow: 'Daily 17:00 – 19:30 · Aperitivo spritz & brass-rail snacks',
  drinks: [
    {
      index: '01',
      title: 'Brass Compass Negroni',
      profile: 'Spirit-Forward',
      abv: '23.5% ABV',
      price: '$9.50',
      glassware: 'rocks',
      glasswareLabel: 'Old Fashioned Rocks',
      spiritBase: 'Small-Batch Dry Gin · Red Vermouth · Bitter Aperitivo',
      iceFormat: 'Hand-Carved Clear Sphere',
      detail:
        'Steeped with toasted Kampot black peppercorn and bitter orange peel, stirred over slow-melting crystal ice.',
      pairingNotes:
        'Expressed pink grapefruit oils; pairs naturally with salted green olives and spiced cashews.',
    },
    {
      index: '02',
      title: 'Street 136 Amber Manhattan',
      profile: 'Spirit-Forward',
      abv: '28.0% ABV',
      price: '$10.50',
      glassware: 'nick-nora',
      glasswareLabel: 'Nick & Nora',
      spiritBase: 'High-Rye Bourbon · Carpano Antica · Walnut Bitters',
      iceFormat: 'Double-Strained · Neat',
      detail:
        'Velvety spiced rye layered with dark cherry vermouth, aromatic cacao bitters, and an expressed mandarin coin.',
      pairingNotes:
        'Best ordered after 21:00 alongside dark roast salted almonds or roasted sesame crisps.',
    },
    {
      index: '03',
      title: 'Kampot Pomelo & Yuzu Coupe',
      profile: 'Citrus & Bright',
      abv: '14.5% ABV',
      price: '$9.00',
      glassware: 'coupe',
      glasswareLabel: 'Crystal Coupe',
      spiritBase: 'Artisanal London Dry · Fresh Pomelo · Yuzu Cordial',
      iceFormat: 'Chilled Stemware · No Ice',
      detail:
        'Snap-cold botanical gin shaken hard with ruby Kampot pomelo juice, fragrant yuzu, and orange blossom honey.',
      pairingNotes:
        'Finished with a sculpted lemon peel twist; bright enough to open the evening before dinner.',
    },
    {
      index: '04',
      title: 'Riverside Aperitivo Highball',
      profile: 'Citrus & Bright',
      abv: '11.5% ABV',
      price: '$8.50',
      glassware: 'highball',
      glasswareLabel: 'Tall Highball',
      spiritBase: 'White Vermouth · Bergamot Liqueur · Dry Soda',
      iceFormat: 'Clear Hand-Cut Spear',
      detail:
        'Crisp bergamot and white vermouth lengthened with high-pressure sparkling mineral water and a sprig of kaffir lime leaf.',
      pairingNotes:
        'Built for golden-hour Aperitivo sessions (17:00–19:30); light effervescence keeps the palate clean.',
    },
    {
      index: '05',
      title: 'Charred Palm Old Fashioned',
      profile: 'Smoky',
      abv: '27.0% ABV',
      price: '$11.00',
      glassware: 'rocks',
      glasswareLabel: 'Old Fashioned Rocks',
      spiritBase: 'Aged Cane Rum · Smoked Palm Sugar · Angostura',
      iceFormat: 'Hand-Carved Clear Sphere',
      detail:
        'Slow-stirred dark rum sweetened with toasted Cambodian palm sugar and finished under charred cinnamon bark smoke.',
      pairingNotes:
        'Rich molasses aroma with dry oak spice; ask the bartender for a side of orange zest.',
    },
    {
      index: '06',
      title: 'Velvet Mezcal & Tamarind',
      profile: 'Smoky',
      abv: '19.0% ABV',
      price: '$10.00',
      glassware: 'coupe',
      glasswareLabel: 'Crystal Coupe',
      spiritBase: 'Espadín Mezcal · Roasted Tamarind · Lime',
      iceFormat: 'Chilled Stemware · Salt Rim',
      detail:
        'Earthy agave smoke balanced by tart Cambodian tamarind reduction, fresh lime, and a whisper of sea salt.',
      pairingNotes:
        'Dusting of toasted chili-lime salt along half the rim lets you modulate smoke and acidity.',
    },
    {
      index: '07',
      title: 'Ginger & Lemongrass Collins',
      profile: 'Zero-Proof',
      abv: '0.0% ABV',
      price: '$5.50',
      glassware: 'highball',
      glasswareLabel: 'Tall Highball',
      spiritBase: 'Pressed Young Ginger · Lemongrass Syrup · Soda',
      iceFormat: 'Cracked Cube Stack',
      detail:
        'Fiery house-pressed ginger root layered with bruised lemongrass, fresh Kampot lime, and crisp soda water.',
      pairingNotes:
        'Zero alcohol, full bite—garnished with candied ginger and a ribbon of lime zest.',
    },
    {
      index: '08',
      title: 'Night-Blooming Jasmine Tonic',
      profile: 'Zero-Proof',
      abv: '0.0% ABV',
      price: '$6.00',
      glassware: 'nick-nora',
      glasswareLabel: 'Nick & Nora',
      spiritBase: 'Cold-Brewed Jasmine · Botanical Distillate · Tonic',
      iceFormat: 'Single Clear Cube',
      detail:
        'Delicate cold-steeped jasmine green tea lifted with gentian bitter notes, quinine tonic, and expressed grapefruit.',
      pairingNotes:
        'Dry, floral finish crafted for guests pacing a long night on Street 136.',
    },
  ] satisfies CocktailEntry[],
  gallery: [
    {
      id: 'gallery-coupe-citrus',
      index: '01',
      title: 'Kampot Pomelo & Yuzu Coupe',
      category: 'Cocktail Menu',
      subtitle: 'Citrus & Bright · 14.5% ABV',
      caption:
        'Chilled crystal coupe poured under warm brass sconces, garnished with freshly expressed citrus peel.',
      asset: galleryCoupeCitrusImg,
      src: galleryCoupeCitrusImg.src,
      alt: 'Chilled coupe cocktail garnished with a citrus twist on a dark marble bar counter',
    },
    {
      id: 'gallery-smoky-old-fashioned',
      index: '02',
      title: 'Charred Palm Old Fashioned',
      category: 'Cocktail Menu',
      subtitle: 'Smoky · 27.0% ABV',
      caption:
        'Slow-melting clear ice sphere gently smoking over toasted palm sugar, aged cane spirit, and orange peel.',
      asset: gallerySmokyOldFashionedImg,
      src: gallerySmokyOldFashionedImg.src,
      alt: 'Smoky Old Fashioned cocktail over a clear ice sphere with orange peel on dark walnut',
    },
    {
      id: 'gallery-aperitivo-highball',
      index: '03',
      title: 'Golden Hour Aperitivo Service',
      category: 'Recent Events',
      subtitle: 'Aperitivo · 17:00 – 19:30',
      caption:
        'Late afternoon sunlight hitting travertine tables and crisp bergamot highballs as Street 136 wakes up.',
      asset: galleryAperitivoHighballImg,
      src: galleryAperitivoHighballImg.src,
      alt: 'Sunlit highball cocktail with lime garnish beside travertine and brass bar fixtures',
    },
    {
      id: 'gallery-midnight-jazz-corner',
      index: '04',
      title: 'Late-Night Velvet Corner & Vinyl',
      category: 'Recent Events',
      subtitle: 'After Hours · No. 58',
      caption:
        'Deep velvet banquettes, warm brass table lamps, and unhurried vinyl sessions running past midnight.',
      asset: galleryMidnightJazzCornerImg,
      src: galleryMidnightJazzCornerImg.src,
      alt: 'Intimate mid-century velvet lounge corner lit by a warm brass lamp at night',
    },
  ] satisfies GalleryItem[],
  contacts: [
    {
      label: 'Phone / WhatsApp',
      value: '+855 (0) 12 000 058',
      href: null,
      note: 'Concierge & late-night table holds',
    },
    {
      label: 'Telegram',
      value: '@kangaroobar136',
      href: null,
      note: 'Direct message for group seating',
    },
    {
      label: 'Instagram',
      value: '@kangaroobar.phnompenh',
      href: null,
      note: 'Seasonal pours & vinyl schedule',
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
    servesCuisine: 'Cocktails & Aperitivo',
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
