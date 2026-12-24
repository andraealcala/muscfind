/**
 * Centralized, configurable application settings.
 * Rename the entire platform anytime by changing NEXT_PUBLIC_APP_NAME
 * and NEXT_PUBLIC_APP_WORDMARK in your environment variables (or defaults below).
 */

export const siteConfig = {
  /** Full platform name used in titles, headings, legal copy, and metadata */
  name: process.env.NEXT_PUBLIC_APP_NAME?.trim() || "Find Musicians",
  /** Bold condensed poster wordmark inspired by the reference design */
  wordmark: process.env.NEXT_PUBLIC_APP_WORDMARK?.trim() || "MUSFIND",
  /** Short technical tagline */
  tagline:
    process.env.NEXT_PUBLIC_APP_TAGLINE?.trim() ||
    "Discover, book, and sub in live bands and independent musicians.",
  /** Monospace eyebrow code strip matching the studio-signal visual motif */
  signalCode: "SC / ARTIST TOOLS",
  /** Bottom strip copy on the signature green brand poster */
  posterFooter: "FOR RELEASES, LIVE SHOWS & GIGS",
  /** Canonical base URL */
  url:
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    (process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000"),
  /** Default marketplace currency */
  currency: {
    code: "PHP",
    symbol: "₱",
    locale: "en-PH",
  },
  /** Primary marketplace cities (Philippine music hubs, expandable freely) */
  cities: [
    "Makati City",
    "Taguig (BGC)",
    "Quezon City",
    "Pasig City",
    "Manila",
    "Mandaluyong",
    "Paranaque",
    "Alabang / Muntinlupa",
    "Cebu City",
    "Davao City",
    "Iloilo City",
    "Baguio City",
  ],
  genres: [
    "OPM",
    "Acoustic",
    "Pop",
    "Rock",
    "Indie",
    "Jazz",
    "R&B / Soul",
    "Funk",
    "Blues",
    "Classical",
    "EDM / DJ",
    "Folk",
    "Hip-Hop",
    "Reggae",
    "Gospel",
    "Country",
  ],
  instruments: [
    "Vocals",
    "Acoustic Guitar",
    "Electric Guitar",
    "Bass Guitar",
    "Drums",
    "Keyboard / Piano",
    "Violin",
    "Cello",
    "Saxophone",
    "Trumpet",
    "Percussion",
    "Ukulele",
    "Synthesizer",
    "DJ / Turntables",
    "Flute",
    "Full Band",
  ],
  eventTypes: [
    "Wedding",
    "Corporate Event",
    "Birthday Party",
    "Bar / Lounge Gig",
    "Concert / Festival",
    "Private Dinner",
    "Debut",
    "Proposal / Serenade",
    "Church / Ceremony",
    "Session Recording",
  ],
} as const;

export type AccountType = "customer" | "musician" | "band";
