import Link from "next/link";
import {
  ArrowRight,
  CalendarCheck,
  Guitar,
  Headphones,
  MapPin,
  Mic2,
  Music2,
  Radio,
  Search,
  Sparkles,
  Users,
} from "lucide-react";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import {
  fetchArtists,
  fetchGigs,
  fetchMarketplaceStats,
} from "@/lib/supabase/queries";
import { Waveform } from "@/components/brand/Waveform";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { Button } from "@/components/ui/primitives";
import { formatCurrency, formatDate } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORY_CARDS = [
  {
    label: "Wedding Bands",
    query: "eventType=Wedding&type=band",
    icon: Sparkles,
    meta: "01 / LIVE SETS",
  },
  {
    label: "Acoustic Duos & Solo",
    query: "genre=Acoustic",
    icon: Guitar,
    meta: "02 / INTIMATE",
  },
  {
    label: "OPM & Pop Acts",
    query: "genre=OPM",
    icon: Mic2,
    meta: "03 / CROWD FAVS",
  },
  {
    label: "Jazz & Lounge",
    query: "genre=Jazz",
    icon: Music2,
    meta: "04 / CORPORATE",
  },
  {
    label: "Session Instrumentalists",
    query: "type=musician",
    icon: Headphones,
    meta: "05 / SUB & STUDIO",
  },
  {
    label: "Replacement Gigs",
    href: "/gigs",
    icon: Radio,
    meta: "06 / OPEN CALLS",
  },
];

export default async function HomePage() {
  const configured = isSupabaseConfigured();
  const [featuredArtists, recentGigs, stats] = configured
    ? await Promise.all([
        fetchArtists({ limit: 6 }),
        fetchGigs({ status: "open" }),
        fetchMarketplaceStats(),
      ])
    : [[], [], { artists: 0, bands: 0, openGigs: 0, reviews: 0 }];

  const openGigsPreview = recentGigs.slice(0, 3);

  return (
    <div className="bg-[#0C100E]">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-[#1E2721] studio-grid-bg">
        {/* Ambient green glow matching Artist Profile reference */}
        <div
          className="pointer-events-none absolute -top-32 left-1/2 h-[420px] w-[820px] -translate-x-1/2 rounded-full bg-[#1DB954]/20 blur-[120px]"
          aria-hidden="true"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 sm:pb-24 sm:pt-20 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1DB954]/30 bg-[#1DB954]/10 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4CE280]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#1DB954]" />
                {siteConfig.signalCode} // LIVE MARKETPLACE
              </div>

              <h1 className="mt-5 text-[clamp(2.6rem,5.8vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.045em] text-[#F3F6F4]">
                Book local bands &amp;{" "}
                <span className="text-[#1DB954]">musicians</span> on demand.
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#A8B4AC] sm:text-lg">
                Planning a wedding in Makati, a corporate night in BGC, or need a
                last-minute drummer for Friday&apos;s set? Browse real portfolios,
                compare rates, and book directly on{" "}
                <span className="font-semibold text-[#F3F6F4]">{siteConfig.name}</span>.
              </p>

              {/* Musician Search Bar */}
              <form
                action="/discover"
                method="GET"
                className="mt-8 grid grid-cols-1 gap-2 rounded-2xl border border-[#2A372E] bg-[#121814]/95 p-2 shadow-2xl sm:grid-cols-12"
              >
                <div className="relative sm:col-span-4">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#7D8B81]" />
                  <input
                    type="text"
                    name="q"
                    placeholder="Artist, band, genre..."
                    className="h-11 w-full rounded-xl bg-transparent pl-9 pr-3 text-sm text-[#F3F6F4] placeholder:text-[#6E7C73] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/50"
                  />
                </div>
                <div className="relative sm:col-span-3 sm:border-l sm:border-[#222C25]">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#1DB954]" />
                  <select
                    name="city"
                    defaultValue=""
                    className="h-11 w-full rounded-xl bg-[#121814] pl-9 pr-3 text-sm text-[#D7E2DA] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/50"
                  >
                    <option value="">All locations</option>
                    {siteConfig.cities.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-3 sm:border-l sm:border-[#222C25]">
                  <select
                    name="instrument"
                    defaultValue=""
                    className="h-11 w-full rounded-xl bg-[#121814] px-3 text-sm text-[#D7E2DA] focus:outline-none focus:ring-1 focus:ring-[#1DB954]/50"
                  >
                    <option value="">Any instrument</option>
                    {siteConfig.instruments.map((inst) => (
                      <option key={inst} value={inst}>
                        {inst}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" className="h-11 w-full rounded-xl">
                    Find
                  </Button>
                </div>
              </form>

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#8D9B91]">
                <span>Popular:</span>
                {["Wedding", "Acoustic", "Jazz", "OPM"].map((tag) => (
                  <Link
                    key={tag}
                    href={
                      tag === "Wedding"
                        ? "/discover?eventType=Wedding"
                        : `/discover?genre=${encodeURIComponent(tag)}`
                    }
                    className="font-mono text-[#C4CFC7] underline-offset-4 hover:text-[#1DB954] hover:underline"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right visual card echoing the iconic green poster from Initial reference.png */}
            <div className="lg:col-span-5">
              <div className="relative overflow-hidden rounded-2xl bg-[#1DB954] p-7 text-[#0C100E] shadow-2xl">
                <div className="flex items-center justify-between font-mono text-[11px] font-semibold uppercase tracking-[0.16em]">
                  <span>FIG. 01 / LIVE SIGNAL</span>
                  <span>{siteConfig.currency.code}</span>
                </div>

                <div className="my-7 text-[clamp(3rem,5vw,4.5rem)] font-bold leading-[0.88] tracking-[-0.06em]">
                  {siteConfig.wordmark}
                </div>

                <div className="flex h-24 items-center py-2">
                  <Waveform inverted bars={38} className="h-full" />
                </div>

                <div className="mt-2 flex items-center justify-between font-mono text-[10px] font-semibold tracking-[0.12em] opacity-80">
                  <span>00:00</span>
                  <span>00:08</span>
                  <span>00:16</span>
                  <span>00:24</span>
                </div>

                <div className="mt-6 grid grid-cols-3 gap-3 border-t border-[#0C100E]/20 pt-5">
                  <div>
                    <div className="font-mono text-2xl font-bold leading-none">
                      {stats.bands}
                    </div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-wider opacity-80">
                      Bands
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-bold leading-none">
                      {stats.artists}
                    </div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-wider opacity-80">
                      Musicians
                    </div>
                  </div>
                  <div>
                    <div className="font-mono text-2xl font-bold leading-none">
                      {stats.openGigs}
                    </div>
                    <div className="mt-1 font-mono text-[10px] uppercase tracking-wider opacity-80">
                      Open Gigs
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* MUSIC CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1DB954]">
              Browse by sound
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F3F6F4] sm:text-3xl">
              Music categories
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1DB954] hover:text-[#22CF60]"
          >
            View all performers <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORY_CARDS.map((cat) => {
            const Icon = cat.icon;
            const href = cat.href ?? `/discover?${cat.query}`;
            return (
              <Link
                key={cat.label}
                href={href}
                className="group flex items-center justify-between rounded-2xl border border-[#222C25] bg-[#121814] p-5 transition-all hover:border-[#1DB954]/50 hover:bg-[#171F1A]"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1DB954]/12 text-[#1DB954] transition-transform group-hover:scale-105">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-mono text-[10px] tracking-[0.14em] text-[#7D8B81]">
                      {cat.meta}
                    </p>
                    <h3 className="text-base font-bold text-[#F3F6F4] group-hover:text-[#1DB954] transition-colors">
                      {cat.label}
                    </h3>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-[#5D6B62] transition-transform group-hover:translate-x-1 group-hover:text-[#1DB954]" />
              </Link>
            );
          })}
        </div>
      </section>

      {/* FEATURED PERFORMERS */}
      <section className="border-y border-[#1E2721] bg-[#0E1310] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1DB954]">
                Live from Supabase
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F3F6F4] sm:text-3xl">
                Featured performers
              </h2>
            </div>
            <Link
              href="/discover"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1DB954] hover:text-[#22CF60]"
            >
              Explore directory <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {featuredArtists.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {featuredArtists.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          ) : (
            <div className="mt-8 rounded-2xl border border-dashed border-[#2A372E] bg-[#121814] p-10 text-center">
              <Music2 className="mx-auto h-10 w-10 text-[#64776B]" />
              <h3 className="mt-3 text-lg font-bold text-[#F3F6F4]">
                {configured
                  ? "No performers registered yet"
                  : "Connect Supabase to display live performers"}
              </h3>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#98A59C]">
                {configured
                  ? "Create a musician or band account to upload audio/video demos and appear first in the marketplace."
                  : "This platform runs on a real Supabase PostgreSQL database with no fake sample listings. Once linked, registered bands and musicians appear here automatically."}
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <Link href="/signup?role=musician">
                  <Button>Join as Musician</Button>
                </Link>
                <Link href="/signup?role=band">
                  <Button variant="secondary">Register a Band</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* REPLACEMENT MUSICIAN SPOTLIGHT */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 rounded-3xl border border-[#253028] bg-[#121814] p-7 sm:p-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-[#1DB954]">
              <Radio className="h-3.5 w-3.5" />
              Replacement Musician Board
            </div>
            <h2 className="mt-3 text-2xl font-bold tracking-tight text-[#F3F6F4] sm:text-3xl">
              Missing a drummer or guitarist this weekend?
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#A8B4AC]">
              Bands can post open subbing calls specifying the instrument, genre,
              location, date, and compensation. Independent musicians browse and
              apply in seconds — never cancel a gig again.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/gigs">
                <Button>Browse Open Gigs</Button>
              </Link>
              <Link href="/signup?role=band">
                <Button variant="secondary">Post as a Band</Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {openGigsPreview.length > 0 ? (
              openGigsPreview.map((gig) => (
                <Link
                  key={gig.id}
                  href={`/gigs/${gig.id}`}
                  className="flex items-center justify-between gap-4 rounded-xl border border-[#222C25] bg-[#171D19] p-4 transition-colors hover:border-[#1DB954]/50"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#1DB954]">
                      {gig.instrument_needed} • {gig.genre}
                    </span>
                    <h3 className="truncate font-bold text-[#F3F6F4]">
                      {gig.title}
                    </h3>
                    <p className="text-xs text-[#98A59C]">
                      {gig.location_city} • {formatDate(gig.gig_date)}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-bold text-[#1DB954]">
                      {formatCurrency(gig.compensation)}
                    </p>
                    <p className="text-[10px] uppercase text-[#7D8B81]">
                      {gig.compensation_type.replace("_", " ")}
                    </p>
                  </div>
                </Link>
              ))
            ) : (
              <div className="flex h-full min-h-[180px] flex-col items-center justify-center rounded-xl border border-dashed border-[#2C3A30] bg-[#0F1511] p-6 text-center">
                <Radio className="h-8 w-8 text-[#64776B]" />
                <p className="mt-2 text-sm font-semibold text-[#F3F6F4]">
                  Open subbing calls show up here
                </p>
                <p className="mt-1 text-xs text-[#8D9B91]">
                  Bands with registered accounts can post urgent replacement gigs anytime.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* REGISTRATION OPTIONS (Customer / Musician / Band) */}
      <section className="border-t border-[#1E2721] bg-[#0E1310] py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#1DB954]">
              Pick your role
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-[#F3F6F4] sm:text-3xl">
              Join {siteConfig.name}
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {[
              {
                role: "customer",
                icon: CalendarCheck,
                title: "Event Customer",
                desc: "Discover local performers, watch demo videos, compare rates, send booking requests, and leave reviews.",
                cta: "Book Musicians",
              },
              {
                role: "musician",
                icon: Mic2,
                title: "Independent Musician",
                desc: "Showcase your audio & video portfolio, manage bookings, and apply to paid replacement gigs posted by bands.",
                cta: "Create Artist Profile",
              },
              {
                role: "band",
                icon: Users,
                title: "Band",
                desc: "Manage your full member roster, share live performance media, accept event bookings, and recruit temp subs.",
                cta: "Register Your Band",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.role}
                  className="flex flex-col rounded-2xl border border-[#222C25] bg-[#121814] p-6"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#1DB954]/12 text-[#1DB954]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[#F3F6F4]">
                    {item.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm text-[#98A59C]">{item.desc}</p>
                  <Link href={`/signup?role=${item.role}`} className="mt-6">
                    <Button
                      variant={item.role === "musician" ? "primary" : "secondary"}
                      className="w-full"
                    >
                      {item.cta}
                    </Button>
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
