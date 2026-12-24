import Link from "next/link";
import { BadgeCheck, MapPin, Music2, Star } from "lucide-react";
import type { ArtistSummary } from "@/lib/types/database";
import {
  accountTypeLabel,
  cn,
  formatRateRange,
  getStatusBadgeStyle,
} from "@/lib/utils";
import { Avatar } from "@/components/ui/primitives";

export function ArtistCard({ artist }: { artist: ArtistSummary }) {
  return (
    <Link
      href={`/artists/${artist.username}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#222C25] bg-[#121814] transition-all hover:border-[#1DB954]/55 hover:-translate-y-0.5"
    >
      {/* Signature green glow top strip */}
      <div className="relative h-24 overflow-hidden bg-gradient-to-b from-[#1DB954]/35 via-[#1DB954]/12 to-transparent p-4">
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
              getStatusBadgeStyle(artist.availability_status)
            )}
          >
            {artist.availability_status}
          </span>
          <span className="rounded-full bg-[#0C100E]/60 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#D7E2DA]">
            {accountTypeLabel(artist.account_type)}
          </span>
        </div>
      </div>

      {/* Avatar overlapping header */}
      <div className="-mt-12 px-5 pb-5 flex-1 flex flex-col">
        <div className="flex items-end justify-between gap-3">
          <Avatar
            src={artist.avatar_url}
            name={artist.display_name}
            size="lg"
            className="ring-4 ring-[#121814] group-hover:ring-[#1DB954]/40 transition-all"
          />
          {artist.avg_rating != null && (
            <div className="flex items-center gap-1 rounded-full border border-[#253028] bg-[#171D19] px-2.5 py-1 text-xs font-semibold text-[#F3F6F4]">
              <Star className="h-3.5 w-3.5 fill-[#1DB954] text-[#1DB954]" />
              {artist.avg_rating.toFixed(1)}
              <span className="text-[#7D8B81] font-normal">
                ({artist.review_count})
              </span>
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-lg font-bold text-[#F3F6F4] group-hover:text-[#1DB954] transition-colors">
              {artist.display_name}
            </h3>
            {artist.is_verified && (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#1DB954]" />
            )}
          </div>
          {artist.city && (
            <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#98A59C]">
              <MapPin className="h-3 w-3 text-[#1DB954]" />
              {artist.city}
            </p>
          )}
          {artist.headline && (
            <p className="mt-2 line-clamp-2 text-xs text-[#A8B4AC]">
              {artist.headline}
            </p>
          )}
        </div>

        {/* Genre & instrument tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {artist.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="rounded-md bg-[#1DB954]/10 px-2 py-0.5 text-[11px] font-medium text-[#7FE2A1]"
            >
              {genre}
            </span>
          ))}
          {artist.instruments.slice(0, 2).map((inst) => (
            <span
              key={inst}
              className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-[#C4CFC7]"
            >
              {inst}
            </span>
          ))}
        </div>

        {/* Bottom rate & portfolio count */}
        <div className="mt-auto flex items-center justify-between border-t border-[#1F2922] pt-3.5 text-xs mt-4">
          <span className="font-mono font-semibold text-[#F3F6F4]">
            {formatRateRange(artist.rate_min, artist.rate_max, artist.rate_unit)}
          </span>
          <span className="flex items-center gap-1 text-[#8D9B91]">
            <Music2 className="h-3.5 w-3.5" />
            {artist.portfolio_count} media
          </span>
        </div>
      </div>
    </Link>
  );
}
