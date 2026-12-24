import Link from "next/link";
import { Music2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fetchArtists } from "@/lib/supabase/queries";
import { ArtistCard } from "@/components/artists/ArtistCard";
import { DiscoverFiltersBar } from "@/components/artists/DiscoverFilters";
import { Button } from "@/components/ui/primitives";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Discover Musicians & Bands",
};

interface DiscoverPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const v = params[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export default async function DiscoverPage({ searchParams }: DiscoverPageProps) {
  const sp = await searchParams;
  const filters = {
    q: getParam(sp, "q"),
    city: getParam(sp, "city"),
    type: getParam(sp, "type"),
    genre: getParam(sp, "genre"),
    instrument: getParam(sp, "instrument"),
    eventType: getParam(sp, "eventType"),
    date: getParam(sp, "date"),
    maxRate: getParam(sp, "maxRate"),
  };

  const configured = isSupabaseConfigured();
  const artists = configured
    ? await fetchArtists({
        q: filters.q,
        city: filters.city,
        type: filters.type,
        genre: filters.genre,
        instrument: filters.instrument,
        eventType: filters.eventType,
        date: filters.date,
        maxRate: filters.maxRate ? Number(filters.maxRate) : undefined,
      })
    : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 border-b border-[#522B5B] pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DFB6B2]">
          {siteConfig.signalCode} // DIRECTORY
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#FBE4D8]">
          Discover musicians &amp; bands
        </h1>
        <p className="mt-1.5 text-sm text-[#DFB6B2]">
          Filter by city, instrument, genre, event type, rate, and availability date.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        <aside className="lg:col-span-3">
          <DiscoverFiltersBar initial={filters} />
        </aside>

        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center justify-between text-xs text-[#DFB6B2]">
            <span className="font-mono">
              {artists.length} result{artists.length === 1 ? "" : "s"}
            </span>
            {filters.date && (
              <span className="rounded-full bg-[#522B5B] px-2.5 py-0.5 text-[#FBE4D8]">
                Available on {filters.date}
              </span>
            )}
          </div>

          {artists.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {artists.map((artist) => (
                <ArtistCard key={artist.id} artist={artist} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-[#522B5B] bg-[#2B124C] p-12 text-center">
              <Music2 className="mx-auto h-10 w-10 text-[#854F6C]" />
              <h2 className="mt-3 text-lg font-bold text-[#FBE4D8]">
                {configured
                  ? "No matching performers found"
                  : "Database not connected yet"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md text-sm text-[#DFB6B2]">
                {configured
                  ? "Try clearing a filter or invite local bands and musicians to join."
                  : "Connect your Supabase project in .env.local to query real musicians, bands, rates, and availability."}
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link href="/discover">
                  <Button variant="secondary" size="sm">
                    Clear filters
                  </Button>
                </Link>
                <Link href="/signup?role=musician">
                  <Button size="sm">Register as a Musician</Button>
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
