"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  Calendar,
  CalendarOff,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Music,
  Plus,
  Radio,
  Settings,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { bandMemberSchema } from "@/lib/validation/schemas";
import type {
  ApplicationWithDetails,
  ArtistUnavailability,
  BandMember,
  BookingWithProfiles,
  PortfolioItem,
  Profile,
  ReplacementGig,
} from "@/lib/types/database";
import {
  accountTypeLabel,
  cn,
  formatCurrency,
  formatDate,
  getStatusBadgeStyle,
} from "@/lib/utils";
import {
  Avatar,
  Button,
  Input,
  Label,
  Textarea,
} from "@/components/ui/primitives";
import { PortfolioCard } from "@/components/artists/PortfolioCard";
import { PortfolioUploadModal } from "@/components/artists/PortfolioUploadModal";
import { PostGigButton } from "@/components/gigs/PostGigButton";

interface DashboardClientProps {
  profile: Profile;
  incomingBookings: BookingWithProfiles[];
  outgoingBookings: BookingWithProfiles[];
  portfolio: PortfolioItem[];
  members: BandMember[];
  myGigs: ReplacementGig[];
  myApplications: ApplicationWithDetails[];
  blockedDates: ArtistUnavailability[];
  savedArtists: Pick<
    Profile,
    "id" | "username" | "display_name" | "avatar_url" | "city" | "account_type"
  >[];
}

export function DashboardClient({
  profile,
  incomingBookings,
  outgoingBookings,
  portfolio: initialPortfolio,
  members: initialMembers,
  myGigs,
  myApplications,
  blockedDates: initialBlocked,
  savedArtists,
}: DashboardClientProps) {
  const router = useRouter();
  const isPerformer =
    profile.account_type === "musician" || profile.account_type === "band";
  const isBand = profile.account_type === "band";

  const [tab, setTab] = useState<
    "bookings" | "portfolio" | "members" | "gigs" | "availability" | "saved"
  >("bookings");
  const [portfolio, setPortfolio] = useState(initialPortfolio);
  const [members, setMembers] = useState(initialMembers);
  const [blocked, setBlocked] = useState(initialBlocked);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Add band member form
  const [mName, setMName] = useState("");
  const [mRole, setMRole] = useState("");
  const [mInst, setMInst] = useState("");
  const [mBio, setMBio] = useState("");
  const [mYear, setMYear] = useState("");
  const [addingMember, setAddingMember] = useState(false);

  // Add unavailable date
  const [blockDate, setBlockDate] = useState("");
  const [blockNote, setBlockNote] = useState("");
  const [addingBlock, setAddingBlock] = useState(false);

  const updateBookingStatus = async (
    bookingId: string,
    status: "accepted" | "declined" | "completed" | "cancelled"
  ) => {
    setError(null);
    setBusyId(bookingId);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("bookings")
        .update({ status })
        .eq("id", bookingId);
      if (dbError) {
        setError(dbError.message);
        return;
      }
      router.refresh();
    } finally {
      setBusyId(null);
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsed = bandMemberSchema.safeParse({
      name: mName,
      role: mRole,
      instrument: mInst,
      bio: mBio || null,
      joined_year: mYear ? Number(mYear) : null,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check member details.");
      return;
    }

    setAddingMember(true);
    try {
      const supabase = createClient();
      const { data, error: dbError } = await supabase
        .from("band_members")
        .insert({ band_id: profile.id, ...parsed.data })
        .select("*")
        .single();
      if (dbError) {
        setError(dbError.message);
        return;
      }
      setMembers((prev) => [...prev, data as BandMember]);
      setMName("");
      setMRole("");
      setMInst("");
      setMBio("");
      setMYear("");
      router.refresh();
    } finally {
      setAddingMember(false);
    }
  };

  const handleRemoveMember = async (id: string) => {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("band_members")
        .delete()
        .eq("id", id);
      if (!dbError) {
        setMembers((prev) => prev.filter((m) => m.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleAddBlockedDate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blockDate) return;
    setError(null);
    setAddingBlock(true);
    try {
      const supabase = createClient();
      const { data, error: dbError } = await supabase
        .from("artist_unavailability")
        .insert({
          profile_id: profile.id,
          blocked_date: blockDate,
          note: blockNote.trim() || null,
        })
        .select("*")
        .single();
      if (dbError) {
        setError(
          dbError.code === "23505"
            ? "That date is already blocked."
            : dbError.message
        );
        return;
      }
      setBlocked((prev) =>
        [...prev, data as ArtistUnavailability].sort((a, b) =>
          a.blocked_date.localeCompare(b.blocked_date)
        )
      );
      setBlockDate("");
      setBlockNote("");
      router.refresh();
    } finally {
      setAddingBlock(false);
    }
  };

  const handleRemoveBlockedDate = async (id: string) => {
    setBusyId(id);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("artist_unavailability")
        .delete()
        .eq("id", id);
      if (!dbError) {
        setBlocked((prev) => prev.filter((b) => b.id !== id));
        router.refresh();
      }
    } finally {
      setBusyId(null);
    }
  };

  const tabs: Array<{ id: typeof tab; label: string }> = [
    {
      id: "bookings",
      label: `Bookings (${incomingBookings.length + outgoingBookings.length})`,
    },
    ...(isPerformer
      ? [
          { id: "portfolio" as const, label: `Portfolio (${portfolio.length})` },
          {
            id: "availability" as const,
            label: `Availability (${blocked.length})`,
          },
        ]
      : []),
    ...(isBand
      ? [
          { id: "members" as const, label: `Members (${members.length})` },
          { id: "gigs" as const, label: `My Gigs (${myGigs.length})` },
        ]
      : profile.account_type === "musician"
      ? [
          {
            id: "gigs" as const,
            label: `Applications (${myApplications.length})`,
          },
        ]
      : []),
    { id: "saved", label: `Following (${savedArtists.length})` },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#253028] bg-[#121814] p-6">
        <div className="flex items-center gap-4">
          <Avatar
            src={profile.avatar_url}
            name={profile.display_name}
            size="lg"
          />
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#1DB954]">
              {accountTypeLabel(profile.account_type)} Dashboard
            </p>
            <h1 className="text-2xl font-bold text-[#F3F6F4]">
              {profile.display_name}
            </h1>
            <p className="text-xs text-[#98A59C]">
              {profile.city || "Location not set"} • @{profile.username}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={`/artists/${profile.username}`}>
            <Button variant="secondary" size="sm">
              <ExternalLink className="h-3.5 w-3.5" /> Public profile
            </Button>
          </Link>
          <Link href="/settings">
            <Button variant="outline" size="sm">
              <Settings className="h-3.5 w-3.5" /> Edit profile
            </Button>
          </Link>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {/* Tabs */}
      <div className="mb-8 flex items-center gap-1 overflow-x-auto border-b border-[#1E2721]">
        {tabs.map((t) => (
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

      {/* BOOKINGS TAB */}
      {tab === "bookings" && (
        <div className="space-y-8">
          {isPerformer && (
            <section className="space-y-4">
              <h2 className="text-lg font-bold text-[#F3F6F4]">
                Incoming booking requests ({incomingBookings.length})
              </h2>
              {incomingBookings.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-8 text-center text-sm text-[#8D9B91]">
                  No incoming booking requests yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {incomingBookings.map((b) => (
                    <div
                      key={b.id}
                      className="rounded-2xl border border-[#222C25] bg-[#121814] p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-bold text-[#F3F6F4]">
                              {b.event_title}
                            </h3>
                            <span
                              className={cn(
                                "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                                getStatusBadgeStyle(b.status)
                              )}
                            >
                              {b.status}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#98A59C]">
                            From {b.customer?.display_name ?? "Customer"} •{" "}
                            {b.event_type} • {formatDate(b.event_date)}
                            {b.event_time ? ` at ${b.event_time}` : ""}
                          </p>
                          <p className="mt-1 text-xs text-[#B4C0B8]">
                            {b.venue_name}, {b.venue_city} • {b.duration_hours} hrs
                          </p>
                        </div>
                        <span className="font-mono text-lg font-bold text-[#1DB954]">
                          {formatCurrency(b.budget)}
                        </span>
                      </div>

                      {b.additional_requirements && (
                        <p className="mt-3 rounded-lg bg-[#171D19] p-3 text-xs text-[#C4CFC7]">
                          {b.additional_requirements}
                        </p>
                      )}

                      {b.status === "pending" && (
                        <div className="mt-4 flex flex-wrap gap-2 border-t border-[#1E2721] pt-4">
                          <Button
                            size="sm"
                            disabled={busyId === b.id}
                            onClick={() => updateBookingStatus(b.id, "accepted")}
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" /> Accept
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            disabled={busyId === b.id}
                            onClick={() => updateBookingStatus(b.id, "declined")}
                          >
                            <XCircle className="h-3.5 w-3.5" /> Decline
                          </Button>
                        </div>
                      )}

                      {b.status === "accepted" && (
                        <div className="mt-4 border-t border-[#1E2721] pt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busyId === b.id}
                            onClick={() => updateBookingStatus(b.id, "completed")}
                          >
                            Mark completed
                          </Button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-[#F3F6F4]">
                My sent booking requests ({outgoingBookings.length})
              </h2>
              <Link href="/discover">
                <Button size="sm" variant="outline">
                  Find musicians
                </Button>
              </Link>
            </div>
            {outgoingBookings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-8 text-center text-sm text-[#8D9B91]">
                You haven&apos;t requested any bookings yet.
              </div>
            ) : (
              <div className="space-y-4">
                {outgoingBookings.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-2xl border border-[#222C25] bg-[#121814] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold text-[#F3F6F4]">
                            {b.event_title}
                          </h3>
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                              getStatusBadgeStyle(b.status)
                            )}
                          >
                            {b.status}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#98A59C]">
                          Artist:{" "}
                          <Link
                            href={
                              b.artist?.username
                                ? `/artists/${b.artist.username}`
                                : "#"
                            }
                            className="text-[#1DB954] hover:underline"
                          >
                            {b.artist?.display_name ?? "Artist"}
                          </Link>{" "}
                          • {formatDate(b.event_date)} • {b.venue_name}, {b.venue_city}
                        </p>
                      </div>
                      <span className="font-mono text-lg font-bold text-[#F3F6F4]">
                        {formatCurrency(b.budget)}
                      </span>
                    </div>

                    {b.status === "pending" && (
                      <div className="mt-4 border-t border-[#1E2721] pt-4">
                        <Button
                          size="sm"
                          variant="danger"
                          disabled={busyId === b.id}
                          onClick={() => updateBookingStatus(b.id, "cancelled")}
                        >
                          Cancel request
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* PORTFOLIO TAB */}
      {tab === "portfolio" && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F3F6F4]">
              Portfolio media ({portfolio.length})
            </h2>
            <Button size="sm" onClick={() => setUploadOpen(true)}>
              <Plus className="h-4 w-4" /> Add media
            </Button>
          </div>
          {portfolio.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-12 text-center">
              <Music className="mx-auto h-9 w-9 text-[#64776B]" />
              <p className="mt-3 text-sm text-[#98A59C]">
                Upload audio demos, performance videos, or photos to win more bookings.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
              {portfolio.map((item) => (
                <PortfolioCard
                  key={item.id}
                  item={item}
                  isOwner
                  onDeleted={(id) =>
                    setPortfolio((prev) => prev.filter((p) => p.id !== id))
                  }
                />
              ))}
            </div>
          )}
          <PortfolioUploadModal
            open={uploadOpen}
            onClose={() => setUploadOpen(false)}
            profileId={profile.id}
            onUploaded={(item) => setPortfolio((prev) => [item, ...prev])}
          />
        </div>
      )}

      {/* BAND MEMBERS TAB */}
      {tab === "members" && isBand && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddMember}
              className="rounded-2xl border border-[#222C25] bg-[#121814] p-5 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
                Add band member
              </h2>
              <div>
                <Label htmlFor="bm-name">Name</Label>
                <Input
                  id="bm-name"
                  value={mName}
                  onChange={(e) => setMName(e.target.value)}
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label htmlFor="bm-role">Role</Label>
                  <Input
                    id="bm-role"
                    placeholder="Lead Vocalist"
                    value={mRole}
                    onChange={(e) => setMRole(e.target.value)}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="bm-inst">Instrument</Label>
                  <Input
                    id="bm-inst"
                    placeholder="Vocals / Guitar"
                    value={mInst}
                    onChange={(e) => setMInst(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="bm-year">Joined year (optional)</Label>
                <Input
                  id="bm-year"
                  type="number"
                  min={1950}
                  max={2100}
                  placeholder="2022"
                  value={mYear}
                  onChange={(e) => setMYear(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="bm-bio">Short bio (optional)</Label>
                <Textarea
                  id="bm-bio"
                  rows={2}
                  value={mBio}
                  onChange={(e) => setMBio(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={addingMember}>
                {addingMember && <Loader2 className="h-4 w-4 animate-spin" />}
                Add member
              </Button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {members.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center">
                <Users className="mx-auto h-9 w-9 text-[#64776B]" />
                <p className="mt-2 text-sm text-[#98A59C]">
                  Add your current band members so event clients know your lineup.
                </p>
              </div>
            ) : (
              members.map((m) => (
                <div
                  key={m.id}
                  className="flex items-start justify-between gap-4 rounded-2xl border border-[#222C25] bg-[#121814] p-4"
                >
                  <div className="flex items-start gap-3">
                    <Avatar src={m.avatar_url} name={m.name} size="md" />
                    <div>
                      <h3 className="font-bold text-[#F3F6F4]">{m.name}</h3>
                      <p className="text-xs font-medium text-[#1DB954]">
                        {m.role} • {m.instrument}
                      </p>
                      {m.bio && (
                        <p className="mt-1 text-xs text-[#A8B4AC]">{m.bio}</p>
                      )}
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Remove member"
                    disabled={busyId === m.id}
                    onClick={() => handleRemoveMember(m.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-300" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* GIGS / APPLICATIONS TAB */}
      {tab === "gigs" && isBand && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F3F6F4]">
              My posted replacement gigs ({myGigs.length})
            </h2>
            <PostGigButton
              bandId={profile.id}
              accountType={profile.account_type}
            />
          </div>
          {myGigs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center">
              <Radio className="mx-auto h-9 w-9 text-[#64776B]" />
              <p className="mt-2 text-sm text-[#98A59C]">
                Need a temporary sub? Post a gig to receive musician applications.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {myGigs.map((g) => (
                <Link
                  key={g.id}
                  href={`/gigs/${g.id}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#222C25] bg-[#121814] p-5 hover:border-[#1DB954]/50 transition-colors"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] uppercase text-[#1DB954]">
                        {g.instrument_needed}
                      </span>
                      <span
                        className={cn(
                          "rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase",
                          getStatusBadgeStyle(g.status)
                        )}
                      >
                        {g.status}
                      </span>
                    </div>
                    <h3 className="mt-1 font-bold text-[#F3F6F4]">{g.title}</h3>
                    <p className="text-xs text-[#98A59C]">
                      {g.location_city} • {formatDate(g.gig_date)}
                    </p>
                  </div>
                  <span className="font-mono text-base font-bold text-[#1DB954]">
                    {formatCurrency(g.compensation)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "gigs" && profile.account_type === "musician" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#F3F6F4]">
              My gig applications ({myApplications.length})
            </h2>
            <Link href="/gigs">
              <Button size="sm" variant="outline">
                Browse open gigs
              </Button>
            </Link>
          </div>
          {myApplications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center text-sm text-[#8D9B91]">
              You haven&apos;t applied to any replacement gigs yet.
            </div>
          ) : (
            <div className="space-y-3">
              {myApplications.map((app) => (
                <Link
                  key={app.id}
                  href={`/gigs/${app.gig_id}`}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#222C25] bg-[#121814] p-5 hover:border-[#1DB954]/50 transition-colors"
                >
                  <div>
                    <h3 className="font-bold text-[#F3F6F4]">
                      {app.gig?.title ?? "Replacement gig"}
                    </h3>
                    <p className="text-xs text-[#98A59C]">
                      {app.gig?.instrument_needed} • {app.gig?.location_city} •{" "}
                      {formatDate(app.gig?.gig_date)}
                    </p>
                  </div>
                  <span
                    className={cn(
                      "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                      getStatusBadgeStyle(app.status)
                    )}
                  >
                    {app.status}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {/* AVAILABILITY TAB */}
      {tab === "availability" && isPerformer && (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <div className="md:col-span-5">
            <form
              onSubmit={handleAddBlockedDate}
              className="rounded-2xl border border-[#222C25] bg-[#121814] p-5 space-y-4"
            >
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
                Block unavailable date
              </h2>
              <div>
                <Label htmlFor="blk-date">Date</Label>
                <Input
                  id="blk-date"
                  type="date"
                  min={new Date().toISOString().slice(0, 10)}
                  value={blockDate}
                  onChange={(e) => setBlockDate(e.target.value)}
                  required
                />
              </div>
              <div>
                <Label htmlFor="blk-note">Note (optional)</Label>
                <Input
                  id="blk-note"
                  placeholder="Private gig / out of town"
                  value={blockNote}
                  onChange={(e) => setBlockNote(e.target.value)}
                />
              </div>
              <Button type="submit" className="w-full" disabled={addingBlock}>
                {addingBlock && <Loader2 className="h-4 w-4 animate-spin" />}
                Mark unavailable
              </Button>
            </form>
          </div>

          <div className="md:col-span-7 space-y-3">
            {blocked.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center">
                <Calendar className="mx-auto h-9 w-9 text-[#1DB954]" />
                <p className="mt-2 text-sm text-[#98A59C]">
                  Your calendar is completely open. Block dates when you&apos;re booked.
                </p>
              </div>
            ) : (
              blocked.map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between rounded-xl border border-[#222C25] bg-[#121814] px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    <CalendarOff className="h-4 w-4 text-amber-300" />
                    <div>
                      <p className="font-mono text-sm font-semibold text-[#F3F6F4]">
                        {formatDate(b.blocked_date)}
                      </p>
                      {b.note && (
                        <p className="text-xs text-[#98A59C]">{b.note}</p>
                      )}
                    </div>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    aria-label="Remove blocked date"
                    disabled={busyId === b.id}
                    onClick={() => handleRemoveBlockedDate(b.id)}
                  >
                    <Trash2 className="h-4 w-4 text-red-300" />
                  </Button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* FOLLOWING / SAVED ARTISTS TAB */}
      {tab === "saved" && (
        <div>
          {savedArtists.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#253028] bg-[#121814]/50 p-10 text-center text-sm text-[#8D9B91]">
              You aren&apos;t following any musicians or bands yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {savedArtists.map((a) => (
                <Link
                  key={a.id}
                  href={`/artists/${a.username}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#222C25] bg-[#121814] p-4 hover:border-[#1DB954]/50 transition-colors"
                >
                  <Avatar src={a.avatar_url} name={a.display_name} size="md" />
                  <div className="min-w-0">
                    <h3 className="truncate font-bold text-[#F3F6F4]">
                      {a.display_name}
                    </h3>
                    <p className="font-mono text-[10px] text-[#98A59C]">
                      {accountTypeLabel(a.account_type)}
                      {a.city ? ` • ${a.city}` : ""}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
