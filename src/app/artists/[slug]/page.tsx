import { notFound } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import {
  fetchArtistByIdentifier,
  getCurrentUserProfile,
} from "@/lib/supabase/queries";
import { ArtistProfileClient } from "@/components/artists/ArtistProfileClient";

export const dynamic = "force-dynamic";

interface ArtistPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ArtistPageProps) {
  const { slug } = await params;
  const data = await fetchArtistByIdentifier(slug);
  if (!data) return { title: "Artist not found" };
  return {
    title: data.profile.display_name,
    description:
      data.profile.headline ||
      `${data.profile.display_name} — ${data.profile.city ?? "Local performer"}`,
  };
}

export default async function ArtistProfilePage({ params }: ArtistPageProps) {
  const { slug } = await params;
  const [data, { user }] = await Promise.all([
    fetchArtistByIdentifier(slug),
    getCurrentUserProfile(),
  ]);

  if (!data) notFound();

  let initialFollowing = false;
  if (user && user.id !== data.profile.id) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      const { data: followRow } = await supabase
        .from("follows")
        .select("follower_id")
        .eq("follower_id", user.id)
        .eq("following_id", data.profile.id)
        .maybeSingle();
      initialFollowing = Boolean(followRow);
    }
  }

  return (
    <ArtistProfileClient
      profile={data.profile}
      initialPortfolio={data.portfolio}
      members={data.members}
      reviews={data.reviews}
      initialFollowerCount={data.followerCount}
      followingCount={data.followingCount}
      initialFollowing={initialFollowing}
      currentUserId={user?.id ?? null}
      blockedDates={data.blockedDates}
    />
  );
}
