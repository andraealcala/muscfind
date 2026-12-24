"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CalendarCheck, CheckCircle2, Loader2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { bookingSchema } from "@/lib/validation/schemas";
import {
  Button,
  Input,
  Label,
  Modal,
  Select,
  Textarea,
} from "@/components/ui/primitives";

interface BookingModalProps {
  open: boolean;
  onClose: () => void;
  artistId: string;
  artistName: string;
  defaultRate?: number | null;
  currentUserId: string | null;
  blockedDates: string[];
}

export function BookingModal({
  open,
  onClose,
  artistId,
  artistName,
  defaultRate,
  currentUserId,
  blockedDates,
}: BookingModalProps) {
  const router = useRouter();
  const [eventTitle, setEventTitle] = useState("");
  const [eventType, setEventType] = useState<string>(siteConfig.eventTypes[0]);
  const [eventDate, setEventDate] = useState("");
  const [eventTime, setEventTime] = useState("18:00");
  const [venueName, setVenueName] = useState("");
  const [venueCity, setVenueCity] = useState<string>(siteConfig.cities[0]);
  const [durationHours, setDurationHours] = useState("3");
  const [budget, setBudget] = useState(defaultRate ? String(defaultRate) : "15000");
  const [requirements, setRequirements] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const isDateBlocked = eventDate && blockedDates.includes(eventDate);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!currentUserId) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (isDateBlocked) {
      setError("The artist marked this date unavailable. Please choose another date.");
      return;
    }

    const parsed = bookingSchema.safeParse({
      artist_id: artistId,
      event_title: eventTitle,
      event_type: eventType,
      event_date: eventDate,
      event_time: eventTime || null,
      venue_name: venueName,
      venue_city: venueCity,
      duration_hours: Number(durationHours),
      budget: Number(budget),
      additional_requirements: requirements || null,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your booking details.");
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("bookings").insert({
        customer_id: currentUserId,
        artist_id: parsed.data.artist_id,
        event_title: parsed.data.event_title,
        event_type: parsed.data.event_type,
        event_date: parsed.data.event_date,
        event_time: parsed.data.event_time,
        venue_name: parsed.data.venue_name,
        venue_city: parsed.data.venue_city,
        duration_hours: parsed.data.duration_hours,
        budget: parsed.data.budget,
        additional_requirements: parsed.data.additional_requirements,
        status: "pending",
      });

      if (dbError) {
        setError(dbError.message);
        return;
      }

      setSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not submit booking request.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={() => {
        setSubmitted(false);
        onClose();
      }}
      title={`Book ${artistName}`}
      subtitle="Submit your event details. Track responses in your dashboard."
    >
      {submitted ? (
        <div className="py-6 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[#DFB6B2]" />
          <h3 className="mt-3 text-lg font-bold text-[#FBE4D8]">
            Booking request sent!
          </h3>
          <p className="mt-1 text-sm text-[#DFB6B2]">
            {artistName} will see your event details and respond directly from their dashboard.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button
              variant="secondary"
              onClick={() => {
                setSubmitted(false);
                onClose();
              }}
            >
              Close
            </Button>
            <Button onClick={() => router.push("/dashboard")}>
              <CalendarCheck className="h-4 w-4" /> View my bookings
            </Button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-lg border border-red-400/35 bg-red-500/15 px-3.5 py-2.5 text-xs text-red-100">
              {error}
            </div>
          )}

          <div>
            <Label htmlFor="bk-title">Event title</Label>
            <Input
              id="bk-title"
              placeholder="e.g. Santos–Reyes Wedding Reception"
              value={eventTitle}
              onChange={(e) => setEventTitle(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bk-type">Event type</Label>
              <Select
                id="bk-type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                {siteConfig.eventTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="bk-date">Event date</Label>
              <Input
                id="bk-date"
                type="date"
                min={new Date().toISOString().slice(0, 10)}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
              {isDateBlocked && (
                <p className="mt-1 text-[11px] text-[#DFB6B2]">
                  Artist marked this date unavailable.
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="bk-venue">Venue name</Label>
              <Input
                id="bk-venue"
                placeholder="e.g. The Peninsula Manila"
                value={venueName}
                onChange={(e) => setVenueName(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="bk-city">City / location</Label>
              <Select
                id="bk-city"
                value={venueCity}
                onChange={(e) => setVenueCity(e.target.value)}
              >
                {siteConfig.cities.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="bk-time">Call / start time</Label>
              <Input
                id="bk-time"
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="bk-duration">Duration (hours)</Label>
              <Input
                id="bk-duration"
                type="number"
                min={0.5}
                max={48}
                step={0.5}
                value={durationHours}
                onChange={(e) => setDurationHours(e.target.value)}
                required
              />
            </div>
            <div>
              <Label htmlFor="bk-budget">Budget ({siteConfig.currency.symbol})</Label>
              <Input
                id="bk-budget"
                type="number"
                min={0}
                step={500}
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                required
              />
            </div>
          </div>

          <div>
            <Label htmlFor="bk-notes">Additional requirements / song requests</Label>
            <Textarea
              id="bk-notes"
              rows={3}
              placeholder="Sound system availability, dress code, special songs, load-in notes..."
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading || Boolean(isDateBlocked)}>
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Sending...
                </>
              ) : (
                "Send booking request"
              )}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
