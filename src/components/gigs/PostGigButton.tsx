"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { gigSchema } from "@/lib/validation/schemas";
import type { CompensationType } from "@/lib/types/database";
import {
  Button,
  Input,
  Label,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

interface PostGigButtonProps {
  bandId: string | null;
  accountType: string | null;
}

export function PostGigButton({ bandId, accountType }: PostGigButtonProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [instrumentNeeded, setInstrumentNeeded] = useState<string>(
    siteConfig.instruments[4]
  );
  const [genre, setGenre] = useState<string>(siteConfig.genres[0]);
  const [locationCity, setLocationCity] = useState<string>(siteConfig.cities[0]);
  const [venueName, setVenueName] = useState("");
  const [gigDate, setGigDate] = useState("");
  const [callTime, setCallTime] = useState("18:00");
  const [durationHours, setDurationHours] = useState("3");
  const [compensation, setCompensation] = useState("3500");
  const [compensationType, setCompensationType] =
    useState<CompensationType>("flat");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleOpen = () => {
    if (!bandId) {
      router.push("/login?next=/gigs");
      return;
    }
    if (accountType !== "band") {
      router.push("/settings?role=band");
      return;
    }
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!bandId) return;

    const parsed = gigSchema.safeParse({
      title,
      description,
      instrument_needed: instrumentNeeded,
      genre,
      location_city: locationCity,
      venue_name: venueName || null,
      gig_date: gigDate,
      call_time: callTime || null,
      duration_hours: Number(durationHours),
      compensation: Number(compensation),
      compensation_type: compensationType,
      requirements: requirements || null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check gig details.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { data, error: dbError } = await supabase
        .from("replacement_gigs")
        .insert({
          band_id: bandId,
          ...parsed.data,
          status: "open",
        })
        .select("id")
        .single();

      if (dbError) {
        setError(dbError.message);
        return;
      }

      setOpen(false);
      router.push(`/gigs/${data.id}`);
      router.refresh();
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button onClick={handleOpen}>
        <Plus className="h-4 w-4" />
        {accountType === "band" || !bandId
          ? "Post replacement gig"
          : "Register a Band to post"}
      </Button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Post a replacement musician opportunity"
        subtitle="Specify the instrument, genre, date, location, and compensation."
      >
        {error && (
          <div className="mb-4 rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="gig-title">Gig title</Label>
            <Input
              id="gig-title"
              placeholder="e.g. Urgent Sub Drummer for Makati Wedding"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="gig-inst">Instrument needed</Label>
              <Select
                id="gig-inst"
                value={instrumentNeeded}
                onChange={(e) => setInstrumentNeeded(e.target.value)}
              >
                {siteConfig.instruments.map((inst) => (
                  <option key={inst} value={inst}>
                    {inst}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="gig-genre">Genre</Label>
              <Select
                id="gig-genre"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              >
                {siteConfig.genres.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="gig-city">City / location</Label>
              <Select
                id="gig-city"
                value={locationCity}
                onChange={(e) => setLocationCity(e.target.value)}
              >
                {siteConfig.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="gig-venue">Venue (optional)</Label>
              <Input
                id="gig-venue"
                placeholder="e.g. Ayala Triangle Courtyard"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="gig-date">Date</Label>
              <Input
                id="gig-date"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={gigDate}
                onChange={(e) => setGigDate(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="gig-time">Call time</Label>
              <Input
                id="gig-time"
                type="time"
                value={callTime}
                onChange={(e) => setCallTime(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="gig-dur">Duration (hrs)</Label>
              <Input
                id="gig-dur"
                type="number"
                min={0.5}
                max={48}
                step={0.5}
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="gig-comp">
                Compensation ({siteConfig.currency.symbol})
              </Label>
              <Input
                id="gig-comp"
                type="number"
                min={0}
                step={250}
                value={compensation}
                onChange={(e) => setCompensation(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="gig-comp-type">Payment basis</Label>
              <Select
                id="gig-comp-type"
                value={compensationType}
                onChange={(e) =>
                  setCompensationType(e.target.value as CompensationType)
                }
              >
                <option value="flat">Flat fee</option>
                <option value="per_set">Per set</option>
                <option value="per_hour">Per hour</option>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="gig-desc">Description &amp; setlist notes</Label>
            <Textarea
              id="gig-desc"
              rows={3}
              placeholder="Explain the event, number of sets, rehearsal expectations..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div>
            <Label htmlFor="gig-req">Gear / dress code requirements (optional)</Label>
            <Textarea
              id="gig-req"
              rows={2}
              placeholder="e.g. Bring own snare & breakables, smart casual attire."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Publish gig
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
