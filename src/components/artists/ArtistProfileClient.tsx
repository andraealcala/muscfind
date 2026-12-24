"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BadgeCheck,
  CalendarCheck,
  Clock,
  ExternalLink,
  Music,
  Plus,
  Settings,
  Users,
} from "lucide-react";
import type {
  BandMember,
  PortfolioItem,
  Profile,
  ReviewWithReviewer,
} from "@/lib/types/database";
import {
  accountTypeLabel,
  cn,
  formatDate,
  formatRateRange,
  getStatusBadgeStyle,
  isValidHttpUrl,
} from "@/lib/utils";
import { Avatar, Button } from "@/components/ui/primitives";
import { FollowButton } from "./FollowButton";
import { PortfolioCard } from "./PortfolioCard";
import { PortfolioUploadModal } from "./PortfolioUploadModal";
import { BookingModal } from "./BookingModal";
import { ReviewSection } from "./ReviewSection";

interface ArtistProfileClientProps {
  profile: Profile;
  initialPortfolio: PortfolioItem[];
  members: BandMember[];
  reviews: ReviewWithReviewer[];
  initialFollowerCount: number;
  followingCount: number;
  initialFollowing: boolean;
  currentUserId: string | null;
  blockedDates: string[];
}

/**
 * Public artist/band profile faithfully recreating the 3rd frame
 * ("Artist Profile") of Initial reference.png:
 * vivid glowing green header fading to deep obsidian, centered circular avatar,
 * crisp mono location & stats, centered rounded-square "+" action button,
 * and muted sage-green media cards with light-grey pill player bar.
 */
export function ArtistProfileClient({
  profile,
  initialPortfolio,
  members,
  reviews,
  initialFollowerCount,
  followingCount,
  initialFollowing,
  currentUserId,
  blockedDates,
}: ArtistProfileClientProps) {
  const isOwner = currentUserId === profile.id;
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [followerCount, setFollowerCount] = useState(initialFollowerCount);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [tab, setTab] = useState<"portfolio" | "about" | "members" | "reviews">(
    "portfolio"
  );

  const isPerformer =
    profile.account_type === "musician" || profile.account_type === "band";

  return (
    <div className="min-h-screen bg-[#0C100E] pb-20">
      {/* SIGNATURE GLOWING GREEN HEADER */}
      <div className="relative overflow-hidden artist-hero-glow">
        <div className="artist-hero-vignette absolute inset-0 pointer-events-none" />

        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-10 text-center sm:px-6">
          {/* Top-right settings gear (reference fidelity!) */}
          {isOwner && (
            <Link
              href="/settings"
              title="Edit profile settings"
              aria-label="Edit profile settings"
              className="absolute right-4 top-6 rounded-full bg-[#0C100E]/20 p-2 text-[#0C100E] hover:bg-[#0C100E]/40 hover:text-white transition-colors sm:right-6"
            >
              <Settings className="h-5 w-5" />
            </Link>
          )}

          {/* Centered Circular Avatar */}
          <div className="flex flex-col items-center">
            <Avatar
              src={profile.avatar_url}
              name={profile.display_name}
              size="xl"
              className="shadow-2xl ring-4 ring-[#0C100E]/20"
            />
            {isOwner && (
              <Link
                href="/settings"
                className="mt-2 font-mono text-xs font-semibold text-white/90 underline-offset-4 hover:underline"
              >
                Edit
              </Link>
            )}
          </div>

          {/* Artist Name & Badge */}
          <div className="mt-3 flex items-center justify-center gap-2">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
              {profile.display_name}
            </h1>
            {profile.is_verified && (
              <BadgeCheck
                className="h-5 w-5 text-white drop-shadow"
                aria-label="Verified"
              />
            )}
          </div>

          {/* Location line (matching "Located in  Makati City") */}
          <p className="mt-1.5 text-sm text-white/95">
            <span className="text-xs font-medium text-white/80 mr-2">
              Located in
            </span>
            <span className="font-mono font-semibold">
              {profile.city || "Philippines"}
            </span>
          </p>

          {/* Followers & Following row (matching reference) */}
          <div className="mt-6 flex items-center justify-center gap-12 sm:gap-16">
            <div>
              <div className="font-mono text-xl font-bold text-white sm:text-2xl">
                {followerCount}
              </div>
              <div className="text-xs font-medium text-white/85">Followers</div>
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-white sm:text-2xl">
                {followingCount}
              </div>
              <div className="text-xs font-medium text-white/85">Following</div>
            </div>
          </div>

          {/* Action pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span
              className={cn(
                "rounded-full border px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider bg-[#0C100E]/40 text-white border-white/25"
              )}
            >
              {accountTypeLabel(profile.account_type)}
            </span>

            {isPerformer && (
              <span className="rounded-full bg-[#0C100E]/45 px-3 py-1 font-mono text-[11px] font-semibold text-white">
                {formatRateRange(
                  profile.rate_min,
                  profile.rate_max,
                  profile.rate_unit
                )}
              </span>
            )}

            {!isOwner && (
              <>
                <FollowButton
                  targetProfileId={profile.id}
                  currentUserId={currentUserId}
                  initialFollowing={initialFollowing}
                  onCountChange={(d) => setFollowerCount((c) => Math.max(0, c + d))}
                />
                {isPerformer && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => setBookingOpen(true)}
                    className="bg-[#0C100E] text-[#1DB954] hover:bg-[#171D19]"
                  >
                    <CalendarCheck className="h-3.5 w-3.5" /> Request Booking
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Centered Rounded-Square "+" Portfolio Button matching reference transition */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {isOwner && isPerformer && (
          <div className="-mt-6 mb-8 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              aria-label="Add portfolio item"
              title="Add audio, video, or photo to portfolio"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#4D5F53] bg-[#121814] text-[#D7E2DA] shadow-lg transition-all hover:border-[#1DB954] hover:text-[#1DB954] hover:scale-105 cursor-pointer"
            >
              <Plus className="h-5 w-5" />
            </button>
            <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#7D8B81]">
              Add media
            </span>
          </div>
        )}

        {/* Headline */}
        {profile.headline && (
          <p className="mb-6 text-center text-sm text-[#B4C0B8] max-w-2xl mx-auto">
            {profile.headline}
          </p>
        )}

        {/* Tabs */}
        <div className="mb-8 flex items-center justify-center gap-1 overflow-x-auto border-b border-[#1E2721] pb-px">
          {(
            [
              { id: "portfolio", label: `Portfolio (${portfolio.length})` },
              { id: "about", label: "About & Rates" },
              ...(profile.account_type === "band"
                ? [{ id: "members", label: `Members (${members.length})` }]
                : []),
              { id: "reviews", label: `Reviews (${reviews.length})` },
            ] as Array<{ id: typeof tab; label: string }>
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={cn(
                "whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition-colors cursor-pointer",
                tab === t.id
                  ? "border-[#1DB954] text-[#1DB954]"
                  : "border-transparent text-[#8D9B91] hover:text-[#F3F6F4]"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* PORTFOLIO TAB */}
        {tab === "portfolio" && (
          <div>
            {portfolio.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/60 px-6 py-14 text-center">
                <Music className="mx-auto h-10 w-10 text-[#64776B]" />
                <p className="mt-3 text-sm font-semibold text-[#F3F6F4]">
                  No portfolio media yet
                </p>
                <p className="mt-1 text-xs text-[#8D9B91]">
                  {isOwner
                    ? "Click the + button above to upload audio demos, performance videos, or photos."
                    : "This performer hasn't uploaded media clips yet."}
                </p>
                {isOwner && isPerformer && (
                  <Button
                    className="mt-5"
                    size="sm"
                    onClick={() => setUploadOpen(true)}
                  >
                    <Plus className="h-4 w-4" /> Upload first item
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                {portfolio.map((item) => (
                  <PortfolioCard
                    key={item.id}
                    item={item}
                    isOwner={isOwner}
                    onDeleted={(id) =>
                      setPortfolio((prev) => prev.filter((p) => p.id !== id))
                    }
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ABOUT TAB */}
        {tab === "about" && (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="md:col-span-2 space-y-6 rounded-2xl border border-[#222C25] bg-[#121814] p-6">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
                  Biography
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#D0D9D2]">
                  {profile.bio || "No biography provided yet."}
                </p>
              </div>

              {profile.genres.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#98A59C]">
                    Genres
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.genres.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-[#1DB954]/12 px-3 py-1 text-xs font-medium text-[#7FE2A1]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.instruments.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#98A59C]">
                    Instruments & Specialties
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.instruments.map((i) => (
                      <span
                        key={i}
                        className="rounded-full border border-[#253028] bg-[#171D19] px-3 py-1 text-xs text-[#D5DDD7]"
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.event_types.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#98A59C]">
                    Ideal Event Types
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.event_types.map((ev) => (
                      <span
                        key={ev}
                        className="rounded-full bg-white/5 px-3 py-1 text-xs text-[#C4CFC7]"
                      >
                        {ev}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-5 space-y-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D9B91]">
                    Availability
                  </p>
                  <span
                    className={cn(
                      "mt-1.5 inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] uppercase",
                      getStatusBadgeStyle(profile.availability_status)
                    )}
                  >
                    {profile.availability_status}
                  </span>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D9B91]">
                    Standard Rate
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#F3F6F4]">
                    {formatRateRange(
                      profile.rate_min,
                      profile.rate_max,
                      profile.rate_unit
                    )}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D9B91]">
                    Experience
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#D5DDD7]">
                    <Clock className="h-3.5 w-3.5 text-[#1DB954]" />
                    {profile.experience_years} year
                    {profile.experience_years === 1 ? "" : "s"}
                  </p>
                </div>

                {blockedDates.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D9B91]">
                      Upcoming Unavailable Dates
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {blockedDates.slice(0, 6).map((d) => (
                        <span
                          key={d}
                          className="rounded bg-zinc-800 px-2 py-0.5 font-mono text-[10px] text-zinc-300"
                        >
                          {formatDate(d)}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {profile.social_links &&
                  Object.entries(profile.social_links).some(([, v]) =>
                    isValidHttpUrl(v)
                  ) && (
                    <div>
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#8D9B91]">
                        Links
                      </p>
                      <div className="mt-2 flex flex-col gap-1.5">
                        {Object.entries(profile.social_links)
                          .filter(([, v]) => isValidHttpUrl(v))
                          .map(([key, url]) => (
                            <a
                              key={key}
                              href={url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 text-xs capitalize text-[#1DB954] hover:underline"
                            >
                              <ExternalLink className="h-3 w-3" /> {key}
                            </a>
                          ))}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        )}

        {/* BAND MEMBERS TAB */}
        {tab === "members" && (
          <div>
            {members.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center">
                <Users className="mx-auto h-9 w-9 text-[#64776B]" />
                <p className="mt-3 text-sm text-[#98A59C]">
                  No band members listed yet.
                </p>
                {isOwner && (
                  <Link href="/dashboard">
                    <Button size="sm" variant="outline" className="mt-4">
                      Manage roster in Dashboard
                    </Button>
                  </Link>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {members.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-start gap-4 rounded-2xl border border-[#222C25] bg-[#121814] p-5"
                  >
                    <Avatar src={m.avatar_url} name={m.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-[#F3F6F4]">{m.name}</h3>
                      <p className="text-xs font-medium text-[#1DB954]">
                        {m.role} • {m.instrument}
                      </p>
                      {m.joined_year && (
                        <p className="mt-0.5 font-mono text-[10px] text-[#7D8B81]">
                          Since {m.joined_year}
                        </p>
                      )}
                      {m.bio && (
                        <p className="mt-2 text-xs text-[#A8B4AC]">{m.bio}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* REVIEWS TAB */}
        {tab === "reviews" && (
          <ReviewSection
            artistId={profile.id}
            reviews={reviews}
            currentUserId={currentUserId}
          />
        )}
      </div>

      {/* Modals */}
      {isOwner && (
        <PortfolioUploadModal
          open={uploadOpen}
          onClose={() => setUploadOpen(false)}
          profileId={profile.id}
          onUploaded={(item) => setPortfolio((prev) => [item, ...prev])}
        />
      )}

      {!isOwner && (
        <BookingModal
          open={bookingOpen}
          onClose={() => setBookingOpen(false)}
          artistId={profile.id}
          artistName={profile.display_name}
          defaultRate={profile.rate_min}
          currentUserId={currentUserId}
          blockedDates={blockedDates}
        />
      )}
    </div>
  );
}
