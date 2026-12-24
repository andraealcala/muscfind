import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserProfile } from "@/lib/supabase/queries";
import { GigDetailActions } from "@/components/gigs/GigDetailActions";
import type { ApplicationWithDetails, GigWithBand } from "@/lib/types/database";
import { Avatar } from "@/components/ui/primitives";
import { cn, formatCurrency, formatDate, getStatusBadgeStyle } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function GigDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createServerSupabaseClient();
  if (!supabase) notFound();

  const { data: gigData } = await supabase
    .from("replacement_gigs")
    .select(
      "*, band:profiles!replacement_gigs_band_id_fkey(id, username, display_name, avatar_url, city, is_verified)"
    )
    .eq("id", id)
    .maybeSingle();

  if (!gigData) notFound();
  const gig = gigData as GigWithBand;

  const { user } = await getCurrentUserProfile();
  const isBandOwner = user?.id === gig.band_id;

  let applications: ApplicationWithDetails[] = [];
  let existingApplication: ApplicationWithDetails | null = null;

  if (isBandOwner) {
    const { data: appRows } = await supabase
      .from("gig_applications")
      .select(
        "*, applicant:profiles!gig_applications_applicant_id_fkey(id, username, display_name, avatar_url, city, instruments, genres, experience_years)"
      )
      .eq("gig_id", gig.id)
      .order("created_at", { ascending: false });
    applications = (appRows as ApplicationWithDetails[]) ?? [];
  } else if (user) {
    const { data: ownApp } = await supabase
      .from("gig_applications")
      .select("*")
      .eq("gig_id", gig.id)
      .eq("applicant_id", user.id)
      .maybeSingle();
    existingApplication = (ownApp as ApplicationWithDetails | null) ?? null;
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/gigs"
        className="mb-6 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.14em] text-[#DFB6B2] hover:text-[#FBE4D8]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to replacement gigs
      </Link>

      <div className="rounded-2xl border border-[#522B5B] bg-[#2B124C] p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-[#522B5B] px-2.5 py-1 font-mono text-xs font-semibold text-[#FBE4D8]">
              {gig.instrument_needed}
            </span>
            <span className="rounded-md bg-[#190019]/50 px-2.5 py-1 text-xs text-[#DFB6B2]">
              {gig.genre}
            </span>
            <span
              className={cn(
                "rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase",
                getStatusBadgeStyle(gig.status)
              )}
            >
              {gig.status}
            </span>
          </div>

          <div className="text-right">
            <div className="font-mono text-2xl font-bold text-[#FBE4D8]">
              {formatCurrency(gig.compensation)}
            </div>
            <div className="font-mono text-[10px] uppercase tracking-wider text-[#DFB6B2]/80">
              {gig.compensation_type.replace("_", " ")}
            </div>
          </div>
        </div>

        <h1 className="mt-4 text-3xl font-bold tracking-tight text-[#FBE4D8]">
          {gig.title}
        </h1>

        <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#DFB6B2]">
          <span className="flex items-center gap-1.5">
            <Calendar className="h-4 w-4 text-[#DFB6B2]" />
            {formatDate(gig.gig_date)}
            {gig.call_time ? ` at ${gig.call_time}` : ""}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-[#DFB6B2]" />
            {gig.duration_hours} hours
          </span>
          <span className="flex items-center gap-1.5">
            <MapPin className="h-4 w-4 text-[#DFB6B2]" />
            {gig.venue_name ? `${gig.venue_name}, ` : ""}
            {gig.location_city}
          </span>
        </div>

        {gig.band && (
          <Link
            href={`/artists/${gig.band.username}`}
            className="mt-6 inline-flex items-center gap-3 rounded-xl border border-[#522B5B] bg-[#190019]/50 px-4 py-2.5 hover:border-[#DFB6B2] transition-colors"
          >
            <Avatar
              src={gig.band.avatar_url}
              name={gig.band.display_name}
              size="sm"
            />
            <div>
              <p className="text-sm font-bold text-[#FBE4D8]">
                {gig.band.display_name}
              </p>
              <p className="font-mono text-[10px] text-[#DFB6B2]">
                View band profile →
              </p>
            </div>
          </Link>
        )}

        <div className="mt-6 space-y-4 border-t border-[#522B5B] pt-6">
          <div>
            <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
              Details
            </h2>
            <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#FBE4D8]/90">
              {gig.description}
            </p>
          </div>
          {gig.requirements && (
            <div>
              <h2 className="font-mono text-xs uppercase tracking-[0.14em] text-[#DFB6B2]">
                Requirements
              </h2>
              <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-[#FBE4D8]/85">
                {gig.requirements}
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-8">
        <GigDetailActions
          gig={gig}
          currentUserId={user?.id ?? null}
          isBandOwner={isBandOwner}
          existingApplication={existingApplication}
          applications={applications}
        />
      </div>
    </div>
  );
}
