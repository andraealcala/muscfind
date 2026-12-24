"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Camera, CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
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
}

function toggleItem(list: string[], item: string): string[] {
  return list.includes(item) ? list.filter((i) => i !== item) : [...list, item];
}

export function ProfileSettingsForm({
  profile,
  welcome,
}: ProfileSettingsFormProps) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(profile.display_name);
  const [username, setUsername] = useState(profile.username);
  const [accountType, setAccountType] = useState<AccountType>(
    profile.account_type
  );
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
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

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
      {welcome && (
        <div className="rounded-xl border border-[#1DB954]/35 bg-[#1DB954]/10 p-4 text-sm text-[#B7F4CA]">
          Welcome to {siteConfig.name}! Complete your profile details below so
          customers and bands can discover you.
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-xs text-red-200">
          {error}
        </div>
      )}

      {saved && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1DB954]/35 bg-[#1DB954]/10 px-4 py-3 text-xs text-[#9DF0B8]">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#1DB954]" />
            Profile saved successfully.
          </span>
          <Link
            href={`/artists/${username.toLowerCase()}`}
            className="inline-flex items-center gap-1 font-semibold text-[#1DB954] hover:underline"
          >
            View public profile <ExternalLink className="h-3 w-3" />
          </Link>
        </div>
      )}

      {/* Avatar Upload Card */}
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-[#222C25] bg-[#121814] p-6">
        <Avatar src={avatarUrl} name={displayName} size="lg" />
        <div className="flex-1 min-w-[200px]">
          <h2 className="font-bold text-[#F3F6F4]">Profile photo</h2>
          <p className="text-xs text-[#98A59C]">
            Square JPG, PNG, or WebP up to 5 MB. Stored securely in Supabase Storage.
          </p>
        </div>
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[#2E3C32] bg-[#171D19] px-4 py-2 text-xs font-semibold text-[#F3F6F4] hover:border-[#1DB954] transition-colors">
          {uploadingAvatar ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#1DB954]" />
          ) : (
            <Camera className="h-4 w-4 text-[#1DB954]" />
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
        <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-6 space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
            Basic information
          </h2>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="set-name">Display / band name</Label>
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
              <p className="mt-1 font-mono text-[10px] text-[#7D8B81]">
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
            <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-6 space-y-4">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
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

            <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-6 space-y-5">
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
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
                            ? "border-[#1DB954] bg-[#1DB954]/15 text-[#7FE2A1]"
                            : "border-[#253028] bg-[#171D19] text-[#98A59C] hover:border-[#3A4C3F]"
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
                            ? "border-[#1DB954] bg-[#1DB954]/15 text-[#7FE2A1]"
                            : "border-[#253028] bg-[#171D19] text-[#98A59C] hover:border-[#3A4C3F]"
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
                            ? "border-[#1DB954] bg-[#1DB954]/15 text-[#7FE2A1]"
                            : "border-[#253028] bg-[#171D19] text-[#98A59C] hover:border-[#3A4C3F]"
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
        <div className="rounded-2xl border border-[#222C25] bg-[#121814] p-6 space-y-4">
          <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#1DB954]">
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
            className="text-sm text-[#98A59C] hover:text-[#1DB954]"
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
