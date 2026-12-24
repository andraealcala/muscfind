import Link from "next/link";
import { Calendar, Clock, MapPin, Radio, Search } from "lucide-react";
import { siteConfig } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { fetchGigs, getCurrentUserProfile } from "@/lib/supabase/queries";
import { PostGigButton } from "@/components/gigs/PostGigButton";
import { Avatar, Button } from "@/components/ui/primitives";
import { cn, formatCurrency, formatDate, getStatusBadgeStyle } from "@/lib/utils";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Replacement Musician Gigs",
};

interface GigsPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

function getParam(
  params: Record<string, string | string[] | undefined>,
  key: string
): string | undefined {
  const v = params[key];
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

export default async function GigsPage({ searchParams }: GigsPageProps) {
  const sp = await searchParams;
  const instrument = getParam(sp, "instrument");
  const genre = getParam(sp, "genre");
  const city = getParam(sp, "city");
  const status = getParam(sp, "status") ?? "open";

  const configured = isSupabaseConfigured();
  const [gigs, { profile }] = configured
    ? await Promise.all([
        fetchGigs({ instrument, genre, city, status: status === "all" ? undefined : status }),
        getCurrentUserProfile(),
      ])
    : [[], { profile: null }];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#522B5B] pb-6">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#DFB6B2]">
            {siteConfig.signalCode} // SUB BOARD
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#FBE4D8]">
            Replacement musician gigs
          </h1>
          <p className="mt-1.5 max-w-xl text-sm text-[#DFB6B2]">
            Find temporary paid subbing calls posted by local bands — or post an open
            slot when a band member is unavailable.
          </p>
        </div>

        <PostGigButton
          bandId={profile?.id ?? null}
          accountType={profile?.account_type ?? null}
        />
      </div>

      {/* Filter Bar */}
      <form
        action="/gigs"
        method="GET"
        className="mb-8 grid grid-cols-1 gap-3 rounded-2xl border border-[#522B5B] bg-[#2B124C] p-4 sm:grid-cols-2 lg:grid-cols-5"
      >
        <select
          name="instrument"
          defaultValue={instrument ?? ""}
          className="h-10 rounded-md border border-[#522B5B] bg-[#190019] px-3 text-sm text-[#FBE4D8] focus:border-[#DFB6B2] focus:outline-none"
        >
          <option value="">All instruments</option>
          {siteConfig.instruments.map((i) => (
            <option key={i} value={i}>
              {i}
            </option>
          ))}
        </select>

        <select
          name="genre"
          defaultValue={genre ?? ""}
          className="h-10 rounded-md border border-[#522B5B] bg-[#190019] px-3 text-sm text-[#FBE4D8] focus:border-[#DFB6B2] focus:outline-none"
        >
          <option value="">All genres</option>
          {siteConfig.genres.map((g) => (
            <option key={g} value={g}>
              {g}
            </option>
          ))}
        </select>

        <select
          name="city"
          defaultValue={city ?? ""}
          className="h-10 rounded-md border border-[#522B5B] bg-[#190019] px-3 text-sm text-[#FBE4D8] focus:border-[#DFB6B2] focus:outline-none"
        >
          <option value="">All cities</option>
          {siteConfig.cities.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          name="status"
          defaultValue={status}
          className="h-10 rounded-md border border-[#522B5B] bg-[#190019] px-3 text-sm text-[#FBE4D8] focus:border-[#DFB6B2] focus:outline-none"
        >
          <option value="open">Open only</option>
          <option value="all">All statuses</option>
          <option value="filled">Filled</option>
          <option value="closed">Closed</option>
        </select>

        <Button type="submit" className="w-full">
          <Search className="h-4 w-4" /> Filter
        </Button>
      </form>

      {gigs.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {gigs.map((gig) => (
            <Link
              key={gig.id}
              href={`/gigs/${gig.id}`}
              className="group flex flex-col justify-between rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 transition-all hover:border-[#DFB6B2]"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-[#522B5B] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#FBE4D8]">
                      {gig.instrument_needed}
                    </span>
                    <span className="rounded-md bg-[#190019]/50 px-2.5 py-0.5 text-[11px] text-[#DFB6B2]">
                      {gig.genre}
                    </span>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                      getStatusBadgeStyle(gig.status)
                    )}
                  >
                    {gig.status}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold text-[#FBE4D8] group-hover:text-[#DFB6B2] transition-colors">
                  {gig.title}
                </h2>
                <p className="mt-2 line-clamp-2 text-sm text-[#DFB6B2]/90">
                  {gig.description}
                </p>

                <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-[#FBE4D8]/85">
                  <span className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-[#DFB6B2]" />
                    {gig.venue_name ? `${gig.venue_name}, ` : ""}
                    {gig.location_city}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#DFB6B2]" />
                    {formatDate(gig.gig_date)}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-[#DFB6B2]" />
                    {gig.duration_hours} hrs
                  </span>
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[#522B5B] pt-4">
                <div className="flex items-center gap-2.5">
                  <Avatar
                    src={gig.band?.avatar_url}
                    name={gig.band?.display_name}
                    size="sm"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#FBE4D8]">
                      {gig.band?.display_name ?? "Local Band"}
                    </p>
                    <p className="font-mono text-[10px] text-[#DFB6B2]/75">
                      Posted by band
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-lg font-bold text-[#FBE4D8]">
                    {formatCurrency(gig.compensation)}
                  </p>
                  <p className="font-mono text-[10px] uppercase text-[#DFB6B2]/75">
                    {gig.compensation_type.replace("_", " ")}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-[#522B5B] bg-[#2B124C] p-12 text-center">
          <Radio className="mx-auto h-10 w-10 text-[#854F6C]" />
          <h2 className="mt-3 text-lg font-bold text-[#FBE4D8]">
            {configured
              ? "No replacement gigs match your filters"
              : "Connect Supabase to view open gigs"}
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-[#DFB6B2]">
            {configured
              ? "Bands can post new replacement musician opportunities anytime."
              : "Once your Supabase project is linked, bands can post real opportunities and musicians can apply."}
          </p>
        </div>
      )}
    </div>
  );
}
