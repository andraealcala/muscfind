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
    <div className="min-h-screen bg-[#190019] pb-20">
      {/* SIGNATURE GLOWING PURPLE & MAUVE HEADER */}
      <div className="relative overflow-hidden artist-hero-glow">
        <div className="artist-hero-vignette absolute inset-0 pointer-events-none" />

        <div className="relative mx-auto max-w-4xl px-4 pb-20 pt-10 text-center sm:px-6">
          {/* Top-right settings gear */}
          {isOwner && (
            <Link
              href="/settings"
              title="Edit profile settings"
              aria-label="Edit profile settings"
              className="absolute right-4 top-6 rounded-full bg-[#190019]/40 p-2 text-[#FBE4D8] hover:bg-[#190019]/70 transition-colors sm:right-6"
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
              className="shadow-2xl ring-4 ring-[#DFB6B2]/45"
            />
            {isOwner && (
              <Link
                href="/settings"
                className="mt-2 font-mono text-xs font-semibold text-[#FBE4D8] underline-offset-4 hover:underline"
              >
                Edit
              </Link>
            )}
          </div>

          {/* Artist Name & Badge */}
          <div className="mt-3 flex items-center justify-center gap-2">
            <h1 className="font-mono text-2xl font-bold tracking-tight text-[#FBE4D8] sm:text-3xl">
              {profile.display_name}
            </h1>
            {profile.is_verified && (
              <BadgeCheck
                className="h-5 w-5 text-[#DFB6B2] drop-shadow"
                aria-label="Verified"
              />
            )}
          </div>

          {/* Location line */}
          <p className="mt-1.5 text-sm text-[#FBE4D8]">
            <span className="text-xs font-medium text-[#DFB6B2] mr-2">
              Located in
            </span>
            <span className="font-mono font-semibold">
              {profile.city || "Philippines"}
            </span>
          </p>

          {/* Followers & Following row */}
          <div className="mt-6 flex items-center justify-center gap-12 sm:gap-16">
            <div>
              <div className="font-mono text-xl font-bold text-[#FBE4D8] sm:text-2xl">
                {followerCount}
              </div>
              <div className="text-xs font-medium text-[#DFB6B2]">Followers</div>
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-[#FBE4D8] sm:text-2xl">
                {followingCount}
              </div>
              <div className="text-xs font-medium text-[#DFB6B2]">Following</div>
            </div>
          </div>

          {/* Action pills */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <span className="rounded-full border border-[#DFB6B2]/45 bg-[#190019]/50 px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#FBE4D8]">
              {accountTypeLabel(profile.account_type)}
            </span>

            {isPerformer && (
              <span className="rounded-full bg-[#190019]/55 px-3 py-1 font-mono text-[11px] font-semibold text-[#FBE4D8]">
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
                  >
                    <CalendarCheck className="h-3.5 w-3.5" /> Request Booking
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Centered Rounded-Square "+" Portfolio Button */}
      <div className="mx-auto max-w-4xl px-4 sm:px-6">
        {isOwner && isPerformer && (
          <div className="-mt-6 mb-8 flex flex-col items-center">
            <button
              type="button"
              onClick={() => setUploadOpen(true)}
              aria-label="Add portfolio item"
              title="Add audio, video, or photo to portfolio"
              className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#DFB6B2]/60 bg-[#2B124C] text-[#FBE4D8] shadow-lg transition-all hover:border-[#FBE4D8] hover:bg-[#522B5B] hover:scale-105 cursor-pointer"
            >
              <Plus className="h-5 w-5" />
            </button>
            <span className="mt-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
              Add media
            </span>
          </div>
        )}

        {/* Headline */}
        {profile.headline && (
          <p className="mb-6 text-center text-sm text-[#DFB6B2] max-w-2xl mx-auto">
            {profile.headline}
          </p>
        )}

        {/* Tabs */}
        <div className="mb-8 flex items-center justify-center gap-1 overflow-x-auto border-b border-[#522B5B] pb-px">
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
                  ? "border-[#DFB6B2] text-[#FBE4D8]"
                  : "border-transparent text-[#DFB6B2]/75 hover:text-[#FBE4D8]"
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
              <div className="rounded-2xl border border-dashed border-[#522B5B] bg-[#2B124C]/70 px-6 py-14 text-center">
                <Music className="mx-auto h-10 w-10 text-[#854F6C]" />
                <p className="mt-3 text-sm font-semibold text-[#FBE4D8]">
                  No portfolio media yet
                </p>
                <p className="mt-1 text-xs text-[#DFB6B2]">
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
            <div className="md:col-span-2 space-y-6 rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6">
              <div>
                <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                  Biography
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#FBE4D8]/90">
                  {profile.bio || "No biography provided yet."}
                </p>
              </div>

              {profile.genres.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                    Genres
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.genres.map((g) => (
                      <span
                        key={g}
                        className="rounded-full bg-[#522B5B] px-3 py-1 text-xs font-medium text-[#FBE4D8]"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.instruments.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                    Instruments & Specialties
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.instruments.map((i) => (
                      <span
                        key={i}
                        className="rounded-full border border-[#522B5B] bg-[#190019]/50 px-3 py-1 text-xs text-[#FBE4D8]"
                      >
                        {i}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {profile.event_types.length > 0 && (
                <div>
                  <h3 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                    Ideal Event Types
                  </h3>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {profile.event_types.map((ev) => (
                      <span
                        key={ev}
                        className="rounded-full bg-[#854F6C]/35 px-3 py-1 text-xs text-[#FBE4D8]"
                      >
                        {ev}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-5 space-y-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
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
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
                    Standard Rate
                  </p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#FBE4D8]">
                    {formatRateRange(
                      profile.rate_min,
                      profile.rate_max,
                      profile.rate_unit
                    )}
                  </p>
                </div>

                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
                    Experience
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-sm text-[#FBE4D8]">
                    <Clock className="h-3.5 w-3.5 text-[#DFB6B2]" />
                    {profile.experience_years} year
                    {profile.experience_years === 1 ? "" : "s"}
                  </p>
                </div>

                {blockedDates.length > 0 && (
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
                      Upcoming Unavailable Dates
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {blockedDates.slice(0, 6).map((d) => (
                        <span
                          key={d}
                          className="rounded bg-[#190019]/70 px-2 py-0.5 font-mono text-[10px] text-[#DFB6B2]"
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
                      <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#DFB6B2]">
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
                              className="inline-flex items-center gap-1.5 text-xs capitalize text-[#DFB6B2] hover:text-[#FBE4D8] hover:underline"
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
              <div className="rounded-2xl border border-dashed border-[#522B5B] bg-[#2B124C]/60 p-10 text-center">
                <Users className="mx-auto h-9 w-9 text-[#854F6C]" />
                <p className="mt-3 text-sm text-[#DFB6B2]">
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
                    className="flex items-start gap-4 rounded-2xl border border-[#522B5B] bg-[#2B124C] p-5"
                  >
                    <Avatar src={m.avatar_url} name={m.name} size="md" />
                    <div className="min-w-0 flex-1">
                      <h3 className="font-bold text-[#FBE4D8]">{m.name}</h3>
                      <p className="text-xs font-medium text-[#DFB6B2]">
                        {m.role} • {m.instrument}
                      </p>
                      {m.joined_year && (
                        <p className="mt-0.5 font-mono text-[10px] text-[#DFB6B2]/75">
                          Since {m.joined_year}
                        </p>
                      )}
                      {m.bio && (
                        <p className="mt-2 text-xs text-[#FBE4D8]/85">{m.bio}</p>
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
