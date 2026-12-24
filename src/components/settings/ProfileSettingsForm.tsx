"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  ExternalLink,
  Loader2,
  Mic2,
  Users,
} from "lucide-react";
import { siteConfig, type AccountType } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { profileUpdateSchema } from "@/lib/validation/schemas";
import type { AvailabilityStatus, Profile, RateUnit } from "@/lib/types/database";
import { cn } from "@/lib/utils";
import {
  Avatar,
  Button,
  Input,
  Label,
  Select,
  Textarea,
} from "@/components/ui/primitives";

interface ProfileSettingsFormProps {
  profile: Profile;
  welcome?: boolean;
  suggestedRole?: "musician" | "band";
}

function toggleItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function ProfileSettingsForm({
  profile,
  welcome,
  suggestedRole,
}: ProfileSettingsFormProps) {
  const router = useRouter();
  const initialRole: AccountType =
    profile.account_type === "customer" && suggestedRole
      ? suggestedRole
      : profile.account_type;

  const [displayName, setDisplayName] = useState(profile.display_name);
  const [username, setUsername] = useState(profile.username);
  const [accountType, setAccountType] = useState<AccountType>(initialRole);
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url);
  const [headline, setHeadline] = useState(profile.headline ?? "");
  const [bio, setBio] = useState(profile.bio ?? "");
  const [city, setCity] = useState(profile.city ?? siteConfig.cities[0]);
  const [genres, setGenres] = useState<string[]>(profile.genres ?? []);
  const [instruments, setInstruments] = useState<string[]>(
    profile.instruments ?? []
  );
  const [eventTypes, setEventTypes] = useState<string[]>(
    profile.event_types ?? []
  );
  const [experienceYears, setExperienceYears] = useState(
    String(profile.experience_years ?? 0)
  );
  const [rateMin, setRateMin] = useState(
    profile.rate_min != null ? String(profile.rate_min) : ""
  );
  const [rateMax, setRateMax] = useState(
    profile.rate_max != null ? String(profile.rate_max) : ""
  );
  const [rateUnit, setRateUnit] = useState<RateUnit>(
    profile.rate_unit ?? "event"
  );
  const [availability, setAvailability] = useState<AvailabilityStatus>(
    profile.availability_status ?? "available"
  );
  const [instagram, setInstagram] = useState(
    profile.social_links?.instagram ?? ""
  );
  const [youtube, setYoutube] = useState(profile.social_links?.youtube ?? "");
  const [facebook, setFacebook] = useState(profile.social_links?.facebook ?? "");
  const [spotify, setSpotify] = useState(profile.social_links?.spotify ?? "");

  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [upgradingRole, setUpgradingRole] = useState<"musician" | "band" | null>(
    null
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const handleQuickUpgrade = async (targetRole: "musician" | "band") => {
    setError(null);
    setSaved(false);
    setUpgradingRole(targetRole);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("profiles")
        .update({ account_type: targetRole })
        .eq("id", profile.id);

      if (dbError) {
        setError(dbError.message);
        return;
      }

      setAccountType(targetRole);
      setSaved(true);
      router.refresh();
    } finally {
      setUpgradingRole(null);
    }
  };

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError("Avatar image must be 5 MB or smaller.");
      return;
    }

    setError(null);
    setUploadingAvatar(true);
    try {
      const supabase = createClient();
      const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
      const path = `${profile.id}/avatar-${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("avatars")
        .upload(path, file, { upsert: true, contentType: file.type });

      if (uploadError) {
        setError(`Avatar upload failed: ${uploadError.message}`);
        return;
      }

      const { data: pub } = supabase.storage.from("avatars").getPublicUrl(path);
      const { error: updateErr } = await supabase
        .from("profiles")
        .update({ avatar_url: pub.publicUrl })
        .eq("id", profile.id);

      if (updateErr) {
        setError(updateErr.message);
        return;
      }

      setAvatarUrl(pub.publicUrl);
      router.refresh();
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    const parsed = profileUpdateSchema.safeParse({
      display_name: displayName,
      username: username.toLowerCase(),
      account_type: accountType,
      headline: headline || null,
      bio: bio || null,
      city: city || null,
      region: profile.region ?? null,
      genres,
      instruments,
      event_types: eventTypes,
      experience_years: Number(experienceYears) || 0,
      rate_min: rateMin !== "" ? Number(rateMin) : null,
      rate_max: rateMax !== "" ? Number(rateMax) : null,
      rate_unit: rateUnit,
      availability_status: availability,
      social_links: {
        instagram: instagram.trim() || undefined,
        youtube: youtube.trim() || undefined,
        facebook: facebook.trim() || undefined,
        spotify: spotify.trim() || undefined,
      },
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your profile details.");
      return;
    }

    setSaving(true);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase
        .from("profiles")
        .update(parsed.data)
        .eq("id", profile.id);

      if (dbError) {
        setError(
          dbError.code === "23505"
            ? "That username is already taken. Try another."
            : dbError.message
        );
        return;
      }

      setSaved(true);
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  const isPerformer = accountType === "musician" || accountType === "band";

  return (
    <div className="space-y-6">
      {/* Welcome / Optional Performer Upgrade Banner */}
      {(welcome || accountType === "customer") && (
        <div className="rounded-2xl border border-[#DFB6B2]/40 bg-gradient-to-br from-[#2B124C] via-[#522B5B]/75 to-[#2B124C] p-6 shadow-xl">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#DFB6B2]">
            {welcome ? `Welcome, @${profile.username}` : "Optional upgrade"}
          </p>
          <h2 className="mt-1.5 text-xl font-bold text-[#FBE4D8]">
            {accountType === "customer"
              ? "Your account is ready to browse and book!"
              : `You're registered as a ${
                  accountType === "band" ? "Band" : "Musician"
                }!`}
          </h2>
          <p className="mt-1.5 max-w-2xl text-sm text-[#FBE4D8]/85">
            {accountType === "customer"
              ? "Want to showcase your music, accept event bookings, or join replacement gigs? Register as a Musician or Band below — completely optional."
              : "Complete your performer details below so event clients and bands can discover you."}
          </p>

          {accountType === "customer" && (
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                disabled={upgradingRole !== null}
                onClick={() => handleQuickUpgrade("musician")}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#DFB6B2]/35 bg-[#190019]/55 p-4 text-left transition-all hover:border-[#FBE4D8] hover:bg-[#522B5B] cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#DFB6B2] text-[#190019]">
                    {upgradingRole === "musician" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Mic2 className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#FBE4D8]">
                      Register as a Musician
                    </p>
                    <p className="text-xs text-[#DFB6B2]">
                      Solo portfolio &amp; subbing gigs
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#DFB6B2] transition-transform group-hover:translate-x-0.5 group-hover:text-[#FBE4D8]" />
              </button>

              <button
                type="button"
                disabled={upgradingRole !== null}
                onClick={() => handleQuickUpgrade("band")}
                className="group flex items-center justify-between gap-3 rounded-xl border border-[#DFB6B2]/35 bg-[#190019]/55 p-4 text-left transition-all hover:border-[#FBE4D8] hover:bg-[#522B5B] cursor-pointer disabled:opacity-60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#DFB6B2] text-[#190019]">
                    {upgradingRole === "band" ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Users className="h-5 w-5" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#FBE4D8]">
                      Register a Band
                    </p>
                    <p className="text-xs text-[#DFB6B2]">
                      Lineup, demos &amp; post sub gigs
                    </p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[#DFB6B2] transition-transform group-hover:translate-x-0.5 group-hover:text-[#FBE4D8]" />
              </button>
            </div>
          )}

          {welcome && accountType === "customer" && (
            <div className="mt-4">
              <Link
                href="/discover"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#DFB6B2] hover:text-[#FBE4D8]"
              >
                Skip for now &amp; continue as a Customer{" "}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-400/35 bg-red-500/15 px-4 py-3 text-xs text-red-100">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#DFB6B2]/45 bg-[#522B5B]/70 px-4 py-3 text-xs text-[#FBE4D8]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#DFB6B2]" />
            Profile saved successfully.
          </span>
          <Link
            href={`/artists/${username.toLowerCase()}`}
            className="inline-flex items-center gap-1 font-semibold text-[#FBE4D8] hover:underline"
          >
            View public profile <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* Avatar Upload Card */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6">
        <Avatar src={avatarUrl} name={displayName} size="lg" />
        <div className="flex-1 min-w-[200px]">
          <h2 className="font-bold text-[#FBE4D8]">Profile photo</h2>
          <p className="text-xs text-[#DFB6B2]">
            Square JPG, PNG, or WebP up to 5 MB. Stored securely in Supabase Storage.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#522B5B] bg-[#190019]/70 px-4 py-2 text-xs font-semibold text-[#FBE4D8] hover:border-[#DFB6B2] hover:bg-[#522B5B] transition-colors">
          {uploadingAvatar ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#DFB6B2]" />
          ) : (
            <Camera className="h-4 w-4 text-[#DFB6B2]" />
          )}
          {uploadingAvatar ? "Uploading..." : "Upload photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif"
            className="sr-only"
            onChange={handleAvatarUpload}
            disabled={uploadingAvatar}
          />
        </label>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Core Info */}
        <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
            Basic information
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-name">
                {accountType === "band"
                  ? "Band name"
                  : accountType === "musician"
                  ? "Artist / stage name"
                  : "Display name"}
              </Label>
              <Input
                id="set-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="set-username">Profile URL username</Label>
              <Input
                id="set-username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value.toLowerCase().replace(/\s+/g, "-"))
                }
                required
              />
              <p className="mt-1 font-mono text-[10px] text-[#DFB6B2]/75">
                /artists/{username || "your-name"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="set-role">Account type</Label>
              <Select
                id="set-role"
                value={accountType}
                onChange={(e) => setAccountType(e.target.value as AccountType)}
              >
                <option value="customer">Customer</option>
                <option value="musician">Independent Musician</option>
                <option value="band">Band</option>
              </Select>
            </div>
            <div>
              <Label htmlFor="set-city">City / base location</Label>
              <Select
                id="set-city"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              >
                {siteConfig.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="set-avail">Availability status</Label>
              <Select
                id="set-avail"
                value={availability}
                onChange={(e) =>
                  setAvailability(e.target.value as AvailabilityStatus)
                }
              >
                <option value="available">Available</option>
                <option value="busy">Busy / Limited</option>
                <option value="unavailable">Unavailable</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="set-headline">Short headline</Label>
            <Input
              id="set-headline"
              placeholder="e.g. Soul & acoustic wedding trio based in Makati City"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
            />
          </div>

          <div>
            <Label htmlFor="set-bio">Biography</Label>
            <Textarea
              id="set-bio"
              rows={4}
              placeholder="Tell clients and bands about your background, repertoire, live setups, and notable venues."
              value={bio}
              onChange={(e) => setBio(e.target.value)}
            />
          </div>
        </div>

        {/* Performer details */}
        {isPerformer && (
          <>
            <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                Rates &amp; experience
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
                <div>
                  <Label htmlFor="set-rmin">
                    Min rate ({siteConfig.currency.symbol})
                  </Label>
                  <Input
                    id="set-rmin"
                    type="number"
                    min={0}
                    step={500}
                    placeholder="8000"
                    value={rateMin}
                    onChange={(e) => setRateMin(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="set-rmax">
                    Max rate ({siteConfig.currency.symbol})
                  </Label>
                  <Input
                    id="set-rmax"
                    type="number"
                    min={0}
                    step={500}
                    placeholder="25000"
                    value={rateMax}
                    onChange={(e) => setRateMax(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="set-runit">Per unit</Label>
                  <Select
                    id="set-runit"
                    value={rateUnit}
                    onChange={(e) => setRateUnit(e.target.value as RateUnit)}
                  >
                    <option value="event">Per event</option>
                    <option value="set">Per set</option>
                    <option value="hour">Per hour</option>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="set-exp">Years experience</Label>
                  <Input
                    id="set-exp"
                    type="number"
                    min={0}
                    max={80}
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                  />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 space-y-5">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                Musical specialties
              </h2>

              <div>
                <Label>Genres (select up to 12)</Label>
                <div className="flex flex-wrap gap-2">
                  {siteConfig.genres.map((g) => {
                    const active = genres.includes(g);
                    return (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setGenres(toggleItem(genres, g))}
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#DFB6B2] bg-[#DFB6B2] text-[#190019]"
                            : "border-[#522B5B] bg-[#190019]/50 text-[#DFB6B2] hover:border-[#854F6C] hover:text-[#FBE4D8]"
                        )}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label>Instruments</Label>
                <div className="flex flex-wrap gap-2">
                  {siteConfig.instruments.map((inst) => {
                    const active = instruments.includes(inst);
                    return (
                      <button
                        key={inst}
                        type="button"
                        onClick={() =>
                          setInstruments(toggleItem(instruments, inst))
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#DFB6B2] bg-[#DFB6B2] text-[#190019]"
                            : "border-[#522B5B] bg-[#190019]/50 text-[#DFB6B2] hover:border-[#854F6C] hover:text-[#FBE4D8]"
                        )}
                      >
                        {inst}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <Label>Event types</Label>
                <div className="flex flex-wrap gap-2">
                  {siteConfig.eventTypes.map((ev) => {
                    const active = eventTypes.includes(ev);
                    return (
                      <button
                        key={ev}
                        type="button"
                        onClick={() =>
                          setEventTypes(toggleItem(eventTypes, ev))
                        }
                        className={cn(
                          "rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer",
                          active
                            ? "border-[#DFB6B2] bg-[#DFB6B2] text-[#190019]"
                            : "border-[#522B5B] bg-[#190019]/50 text-[#DFB6B2] hover:border-[#854F6C] hover:text-[#FBE4D8]"
                        )}
                      >
                        {ev}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* Social Links */}
        <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
            Social &amp; streaming links
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="s-ig">Instagram</Label>
              <Input
                id="s-ig"
                placeholder="https://instagram.com/..."
                value={instagram}
                onChange={(e) => setInstagram(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="s-yt">YouTube</Label>
              <Input
                id="s-yt"
                placeholder="https://youtube.com/@..."
                value={youtube}
                onChange={(e) => setYoutube(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="s-fb">Facebook</Label>
              <Input
                id="s-fb"
                placeholder="https://facebook.com/..."
                value={facebook}
                onChange={(e) => setFacebook(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="s-sp">Spotify</Label>
              <Input
                id="s-sp"
                placeholder="https://open.spotify.com/artist/..."
                value={spotify}
                onChange={(e) => setSpotify(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href={`/artists/${profile.username}`}
            className="text-sm text-[#DFB6B2] hover:text-[#FBE4D8]"
          >
            Preview public profile →
          </Link>
          <Button type="submit" size="lg" disabled={saving}>
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Save changes
          </Button>
        </div>
      </form>
    </div>
  );
}
