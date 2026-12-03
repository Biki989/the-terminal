export interface TerminalEvent {
  slug: string;
  title: string;
  category: "Food Festival" | "Live Music & Culture" | "Launch Showcase" | "Night Market";
  dateLabel: string;
  timeWindow: string;
  locationZone: string;
  summary: string;
  editorialBody: string[];
  highlights: string[];
  image: string;
  isIllustrative: true;
}

export const TERMINAL_EVENTS: TerminalEvent[] = [
  {
    slug: "brahmaputra-night-table",
    title: "The Brahmaputra Midnight Table",
    category: "Food Festival",
    dateLabel: "Conceptual Seasonal Series · Fridays",
    timeWindow: "21:00 – 02:00",
    locationZone: "Central Atrium Commons & Cultural Deck",
    summary: "An evening-long tasting promenade pairing smoky bamboo grills, steamed momo platters, and hand-brewed Assam infusions.",
    editorialBody: [
      "Inspired by the bustle of late-night railway junctions where travellers pause over hot tea and shared plates, The Brahmaputra Midnight Table transforms the central skylight hall into a warm lantern-lit dining gallery.",
      "Participating illustrative kitchens curate limited three-course sampler flights designed for easy standing conversations or communal long-table gatherings.",
    ],
    highlights: ["Communal 250-seat dining layout", "Live acoustic folk-fusion interludes", "Zero-proof botanical beverage pairings"],
    image: "/media/lifestyle/night-dining-atrium.png",
    isIllustrative: true,
  },
  {
    slug: "lines-to-life-architecture-walk",
    title: "From Lines to Life: Heritage Pavilion Walk",
    category: "Launch Showcase",
    dateLabel: "Conceptual Opening Programme · Weekends",
    timeWindow: "17:00 – 19:00",
    locationZone: "Five-Gable Front Veranda & Foyer",
    summary: "A twilight design walk tracing how five classic railway-station gables inspired our timber trusses, sandstone plinth, and terracotta tiles.",
    editorialBody: [
      "Guided architectural storytelling sessions explore the transition from early architectural line elevations to tactile brickwork, antique brass lanterns, and stepped dining concourses.",
      "Guests conclude at Platform Nine Roasters for a single-estate Upper Assam sunset tasting.",
    ],
    highlights: ["Front elevation & lantern lighting ceremony", "Timber truss craftsmanship showcase", "Complimentary Assam leaf tea flight (concept)"],
    image: "/media/lifestyle/terminal-night-lounge.jpg",
    isIllustrative: true,
  },
  {
    slug: "gamosa-craft-and-coffee-market",
    title: "Weaves, Clay & Roast Sunday Social",
    category: "Night Market",
    dateLabel: "Conceptual Monthly Market · First Sundays",
    timeWindow: "11:00 – 22:00",
    locationZone: "East & West Arcades",
    summary: "Handloom artisans, ceramicists, and specialty coffee roasters gather beneath the sunlit clerestory skylight.",
    editorialBody: [
      "Connecting local Northeastern craftsmanship with specialty roasteries inside the concourse, this daytime showcase celebrates woven geometric patterns, hand-thrown terracotta cups, and small-batch beans.",
    ],
    highlights: ["14 artisan showcase tables", "V60 pour-over workshops", "Family-friendly afternoon acoustic sets"],
    image: "/media/lifestyle/artisan-market.png",
    isIllustrative: true,
  },
  {
    slug: "broad-gauge-acoustic-sessions",
    title: "Broad-Gauge Acoustic Sessions",
    category: "Live Music & Culture",
    dateLabel: "Conceptual Weekly Residency · Saturdays",
    timeWindow: "19:30 – 23:00",
    locationZone: "The Concourse Cultural Deck",
    summary: "Intimate unplugged indie, jazz, and regional folk performances staged at the heart of the 250-seat atrium.",
    editorialBody: [
      "Designed for natural acoustic resonance beneath timber trusses without overwhelming dining conversations, Saturday evenings highlight emerging storytellers and instrumentalists.",
    ],
    highlights: ["Unplugged warm acoustic staging", "Table-side bites from 40+ kitchens", "Open late-evening seating"],
    image: "/media/lifestyle/acoustic-deck.png",
    isIllustrative: true,
  },
  {
    slug: "dawn-chai-and-bakehouse-hour",
    title: "First-Light Chai & Bakehouse Hour",
    category: "Food Festival",
    dateLabel: "Conceptual Daily Ritual · 24×7 Cycle",
    timeWindow: "05:30 – 09:00",
    locationZone: "Pavilion Foyer & East Arcade",
    summary: "Steaming kulhad masala chai, crisp croissants, and morning filter coffee as sunlight first touches the terracotta roof.",
    editorialBody: [
      "Celebrating the quiet magic of 24×7 hospitality, the early-morning concourse welcomes commuters, joggers, and early risers with warm oven bakes and single-estate tea.",
    ],
    highlights: ["Fresh morning croissant & pitha bakes", "24×7 illuminated veranda access", "Complimentary commuter reading tables"],
    image: "/media/food/assam-chai.png",
    isIllustrative: true,
  },
];

export function getEventBySlug(slug: string): TerminalEvent | undefined {
  return TERMINAL_EVENTS.find((e) => e.slug === slug);
}
