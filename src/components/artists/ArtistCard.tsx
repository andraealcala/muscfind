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
      className="group flex flex-col overflow-hidden rounded-2xl border border-[#522B5B] bg-[#2B124C] transition-all hover:border-[#DFB6B2] hover:-translate-y-0.5"
    >
      {/* Signature plum-to-mauve glow top strip */}
      <div className="relative h-24 overflow-hidden bg-gradient-to-b from-[#854F6C]/60 via-[#522B5B]/45 to-transparent p-4">
        <div className="flex items-start justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em]",
              getStatusBadgeStyle(artist.availability_status)
            )}
          >
            {artist.availability_status}
          </span>
          <span className="rounded-full bg-[#190019]/75 px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[#FBE4D8]">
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
            className="ring-4 ring-[#2B124C] group-hover:ring-[#DFB6B2]/60 transition-all"
          />
          {artist.avg_rating != null && (
            <div className="flex items-center gap-1 rounded-full border border-[#522B5B] bg-[#190019]/70 px-2.5 py-1 text-xs font-semibold text-[#FBE4D8]">
              <Star className="h-3.5 w-3.5 fill-[#DFB6B2] text-[#DFB6B2]" />
              {artist.avg_rating.toFixed(1)}
              <span className="text-[#DFB6B2]/75 font-normal">
                ({artist.review_count})
              </span>
            </div>
          )}
        </div>

        <div className="mt-3">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-lg font-bold text-[#FBE4D8] group-hover:text-[#DFB6B2] transition-colors">
              {artist.display_name}
            </h3>
            {artist.is_verified && (
              <BadgeCheck className="h-4 w-4 shrink-0 text-[#DFB6B2]" />
            )}
          </div>
          {artist.city && (
            <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-[#DFB6B2]">
              <MapPin className="h-3 w-3 text-[#DFB6B2]" />
              {artist.city}
            </p>
          )}
          {artist.headline && (
            <p className="mt-2 line-clamp-2 text-xs text-[#FBE4D8]/85">
              {artist.headline}
            </p>
          )}
        </div>

        {/* Genre & instrument tags */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {artist.genres.slice(0, 2).map((genre) => (
            <span
              key={genre}
              className="rounded-md bg-[#522B5B] px-2 py-0.5 text-[11px] font-medium text-[#FBE4D8]"
            >
              {genre}
            </span>
          ))}
          {artist.instruments.slice(0, 2).map((inst) => (
            <span
              key={inst}
              className="rounded-md bg-[#190019]/50 px-2 py-0.5 text-[11px] text-[#DFB6B2]"
            >
              {inst}
            </span>
          ))}
        </div>

        {/* Bottom rate & portfolio count */}
        <div className="mt-auto flex items-center justify-between border-t border-[#522B5B] pt-3.5 text-xs">
          <span className="font-mono font-semibold text-[#FBE4D8]">
            {formatRateRange(artist.rate_min, artist.rate_max, artist.rate_unit)}
          </span>
          <span className="flex items-center gap-1 text-[#DFB6B2]/85">
            <Music2 className="h-3.5 w-3.5" />
            {artist.portfolio_count} media
          </span>
        </div>
      </div>
    </Link>
  );
}
