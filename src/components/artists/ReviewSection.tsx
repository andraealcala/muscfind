"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Star } from "lucide-react";
import { siteConfig } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { reviewSchema } from "@/lib/validation/schemas";
import type { ReviewWithReviewer } from "@/lib/types/database";
import { cn, formatDate } from "@/lib/utils";
import {
  Avatar,
  Button,
  Label,
  Select,
  Textarea,
} from "@/components/ui/primitives";

interface ReviewSectionProps {
  artistId: string;
  reviews: ReviewWithReviewer[];
  currentUserId: string | null;
}

export function ReviewSection({
  artistId,
  reviews,
  currentUserId,
}: ReviewSectionProps) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [eventType, setEventType] = useState<string>(siteConfig.eventTypes[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
      : null;

  const canReview = currentUserId && currentUserId !== artistId;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentUserId) return;

    const parsed = reviewSchema.safeParse({
      artist_id: artistId,
      rating,
      comment,
      event_type: eventType,
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your review.");
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createClient();
      const { error: dbError } = await supabase.from("reviews").insert({
        artist_id: artistId,
        reviewer_id: currentUserId,
        rating: parsed.data.rating,
        comment: parsed.data.comment,
        event_type: parsed.data.event_type,
      });

      if (dbError) {
        setError(dbError.message);
        return;
      }
      setComment("");
      setShowForm(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#FBE4D8]">Reviews</h2>
          <p className="text-xs text-[#DFB6B2]">
            {avgRating ? (
              <>
                <span className="font-mono font-semibold text-[#FBE4D8]">
                  {avgRating} / 5.0
                </span>{" "}
                from {reviews.length} review{reviews.length === 1 ? "" : "s"}
              </>
            ) : (
              "No reviews yet."
            )}
          </p>
        </div>

        {canReview && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowForm((s) => !s)}
          >
            {showForm ? "Cancel" : "Write a review"}
          </Button>
        )}
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-5 space-y-4"
        >
          {error && (
            <div className="rounded-lg border border-red-400/35 bg-red-500/15 px-3 py-2 text-xs text-red-100">
              {error}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-6">
            <div>
              <Label>Rating</Label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onClick={() => setRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={cn(
                        "h-5 w-5",
                        star <= rating
                          ? "fill-[#DFB6B2] text-[#DFB6B2]"
                          : "text-[#854F6C]"
                      )}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="min-w-[180px]">
              <Label htmlFor="rev-event">Event type</Label>
              <Select
                id="rev-event"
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
          </div>

          <div>
            <Label htmlFor="rev-comment">Your review</Label>
            <Textarea
              id="rev-comment"
              rows={3}
              placeholder="Share how they performed, punctuality, energy, and communication."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
            />
          </div>

          <Button type="submit" size="sm" disabled={submitting}>
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Post review
          </Button>
        </form>
      )}

      {reviews.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#522B5B] bg-[#2B124C]/60 p-8 text-center text-sm text-[#DFB6B2]">
          Be the first to share a review after booking this performer.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <Avatar
                    src={rev.reviewer?.avatar_url}
                    name={rev.reviewer?.display_name}
                    size="sm"
                  />
                  <div>
                    <p className="text-sm font-semibold text-[#FBE4D8]">
                      {rev.reviewer?.display_name ?? "Verified client"}
                    </p>
                    <p className="font-mono text-[10px] text-[#DFB6B2]/80">
                      {formatDate(rev.created_at)}
                      {rev.event_type ? ` • ${rev.event_type}` : ""}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={cn(
                        "h-3.5 w-3.5",
                        s <= rev.rating
                          ? "fill-[#DFB6B2] text-[#DFB6B2]"
                          : "text-[#522B5B]"
                      )}
                    />
                  ))}
                </div>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-[#FBE4D8]/90">
                {rev.comment}
              </p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
