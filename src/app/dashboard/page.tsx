import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { getCurrentUserProfile } from "@/lib/supabase/queries";
import { DashboardClient } from "@/components/dashboard/DashboardClient";
import type {
  ApplicationWithDetails,
  ArtistUnavailability,
  BandMember,
  BookingWithProfiles,
  PortfolioItem,
  Profile,
  ReplacementGig,
} from "@/lib/types/database";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardPage() {
  if (!isSupabaseConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <h1 className="text-2xl font-bold text-[#F3F6F4]">
          Connect Supabase to access your dashboard
        </h1>
        <p className="mt-2 text-sm text-[#98A59C]">
          Add your Supabase credentials to <code className="font-mono">.env.local</code>{" "}
          and apply the database migration in <code className="font-mono">supabase/migrations/</code>.
        </p>
      </div>
    );
  }

  const { user, profile } = await getCurrentUserProfile();
  if (!user || !profile) redirect("/login?next=/dashboard");

  const supabase = await createServerSupabaseClient();
  if (!supabase) redirect("/login");

  const [
    { data: incomingData },
    { data: outgoingData },
    { data: portfolioData },
    { data: membersData },
    { data: gigsData },
    { data: applicationsData },
    { data: blockedData },
    { data: followData },
  ] = await Promise.all([
    supabase
      .from("bookings")
      .select(
        "*, customer:profiles!bookings_customer_id_fkey(id, username, display_name, avatar_url, city)"
      )
      .eq("artist_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("bookings")
      .select(
        "*, artist:profiles!bookings_artist_id_fkey(id, username, display_name, avatar_url, city, account_type)"
      )
      .eq("customer_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("portfolio_items")
      .select("*")
      .eq("profile_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("band_members")
      .select("*")
      .eq("band_id", profile.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("replacement_gigs")
      .select("*")
      .eq("band_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("gig_applications")
      .select(
        "*, gig:replacement_gigs!gig_applications_gig_id_fkey(id, title, instrument_needed, location_city, gig_date, compensation, status, band_id)"
      )
      .eq("applicant_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("artist_unavailability")
      .select("*")
      .eq("profile_id", profile.id)
      .order("blocked_date", { ascending: true }),
    supabase
      .from("follows")
      .select(
        "following:profiles!follows_following_id_fkey(id, username, display_name, avatar_url, city, account_type)"
      )
      .eq("follower_id", profile.id),
  ]);

  type SavedArtistSummary = Pick<
    Profile,
    "id" | "username" | "display_name" | "avatar_url" | "city" | "account_type"
  >;

  const savedArtists: SavedArtistSummary[] = (followData ?? []).flatMap((row) => {
    const f = (row as { following?: SavedArtistSummary | SavedArtistSummary[] | null })
      .following;
    if (!f) return [];
    return Array.isArray(f) ? f : [f];
  });

  return (
    <DashboardClient
      profile={profile}
      incomingBookings={(incomingData as BookingWithProfiles[]) ?? []}
      outgoingBookings={(outgoingData as BookingWithProfiles[]) ?? []}
      portfolio={(portfolioData as PortfolioItem[]) ?? []}
      members={(membersData as BandMember[]) ?? []}
      myGigs={(gigsData as ReplacementGig[]) ?? []}
      myApplications={(applicationsData as ApplicationWithDetails[]) ?? []}
      blockedDates={(blockedData as ArtistUnavailability[]) ?? []}
      savedArtists={savedArtists}
    />
  );
}
