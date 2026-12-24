import { createServerSupabaseClient } from "./server";
import type {
  ArtistSummary,
  BandMember,
  GigWithBand,
  PortfolioItem,
  Profile,
  ReviewWithReviewer,
} from "@/lib/types/database";

export async function getCurrentUserProfile(): Promise<{
  user: { id: string; email?: string | null } | null;
  profile: Profile | null;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { user: null, profile: null };

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return { user: null, profile: null };

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return {
    user: { id: user.id, email: user.email },
    profile: (profile as Profile | null) ?? null,
  };
}

export interface DiscoverFilters {
  q?: string;
  city?: string;
  type?: string;
  genre?: string;
  instrument?: string;
  eventType?: string;
  date?: string;
  maxRate?: number;
  featuredOnly?: boolean;
  limit?: number;
}

export async function fetchArtists(
  filters: DiscoverFilters = {}
): Promise<ArtistSummary[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("profiles")
    .select("*")
    .in("account_type", ["musician", "band"])
    .order("is_featured", { ascending: false })
    .order("created_at", { ascending: false });

  if (filters.type === "musician" || filters.type === "band") {
    query = query.eq("account_type", filters.type);
  }
  if (filters.featuredOnly) {
    query = query.eq("is_featured", true);
  }
  if (filters.city) {
    query = query.ilike("city", `%${filters.city}%`);
  }
  if (filters.genre) {
    query = query.contains("genres", [filters.genre]);
  }
  if (filters.instrument) {
    query = query.contains("instruments", [filters.instrument]);
  }
  if (filters.eventType) {
    query = query.contains("event_types", [filters.eventType]);
  }
  if (typeof filters.maxRate === "number" && filters.maxRate > 0) {
    query = query.lte("rate_min", filters.maxRate);
  }
  if (filters.q) {
    const safe = filters.q.replace(/[,()%]/g, " ").trim();
    if (safe) {
      query = query.or(
        `display_name.ilike.%${safe}%,headline.ilike.%${safe}%,bio.ilike.%${safe}%,city.ilike.%${safe}%`
      );
    }
  }
  if (filters.limit) {
    query = query.limit(filters.limit);
  }

  const { data: profilesData, error } = await query;
  if (error || !profilesData || profilesData.length === 0) return [];

  let profiles = profilesData as Profile[];

  // Exclude artists who blocked the requested date
  if (filters.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
    const { data: blockedRows } = await supabase
      .from("artist_unavailability")
      .select("profile_id")
      .eq("blocked_date", filters.date)
      .in(
        "profile_id",
        profiles.map((p) => p.id)
      );

    if (blockedRows && blockedRows.length > 0) {
      const blockedSet = new Set(blockedRows.map((r) => r.profile_id as string));
      profiles = profiles.filter((p) => !blockedSet.has(p.id));
    }
  }

  if (profiles.length === 0) return [];

  const ids = profiles.map((p) => p.id);

  const [{ data: followRows }, { data: reviewRows }, { data: portfolioRows }] =
    await Promise.all([
      supabase.from("follows").select("following_id").in("following_id", ids),
      supabase.from("reviews").select("artist_id, rating").in("artist_id", ids),
      supabase
        .from("portfolio_items")
        .select("profile_id, media_type, media_url")
        .in("profile_id", ids),
    ]);

  const followerCounts = new Map<string, number>();
  (followRows ?? []).forEach((row) => {
    const id = row.following_id as string;
    followerCounts.set(id, (followerCounts.get(id) ?? 0) + 1);
  });

  const reviewStats = new Map<string, { sum: number; count: number }>();
  (reviewRows ?? []).forEach((row) => {
    const id = row.artist_id as string;
    const prev = reviewStats.get(id) ?? { sum: 0, count: 0 };
    reviewStats.set(id, { sum: prev.sum + Number(row.rating), count: prev.count + 1 });
  });

  const portfolioCounts = new Map<string, number>();
  const sampleAudio = new Map<string, string>();
  (portfolioRows ?? []).forEach((row) => {
    const id = row.profile_id as string;
    portfolioCounts.set(id, (portfolioCounts.get(id) ?? 0) + 1);
    if (row.media_type === "audio" && !sampleAudio.has(id)) {
      sampleAudio.set(id, row.media_url as string);
    }
  });

  return profiles.map((p) => {
    const r = reviewStats.get(p.id);
    return {
      ...p,
      follower_count: followerCounts.get(p.id) ?? 0,
      avg_rating: r ? Number((r.sum / r.count).toFixed(1)) : null,
      review_count: r?.count ?? 0,
      portfolio_count: portfolioCounts.get(p.id) ?? 0,
      sample_audio_url: sampleAudio.get(p.id) ?? null,
    };
  });
}

export async function fetchArtistByIdentifier(identifier: string): Promise<{
  profile: Profile;
  portfolio: PortfolioItem[];
  members: BandMember[];
  reviews: ReviewWithReviewer[];
  followerCount: number;
  followingCount: number;
  blockedDates: string[];
} | null> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return null;

  const isUuid =
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      identifier
    );

  const { data: profileData } = await supabase
    .from("profiles")
    .select("*")
    .eq(isUuid ? "id" : "username", isUuid ? identifier : identifier.toLowerCase())
    .maybeSingle();

  if (!profileData) return null;
  const profile = profileData as Profile;

  const [
    { data: portfolioData },
    { data: membersData },
    { data: reviewsData },
    { count: followerCount },
    { count: followingCount },
    { data: blockedData },
  ] = await Promise.all([
    supabase
      .from("portfolio_items")
      .select("*")
      .eq("profile_id", profile.id)
      .order("is_featured", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("band_members")
      .select("*")
      .eq("band_id", profile.id)
      .order("created_at", { ascending: true }),
    supabase
      .from("reviews")
      .select(
        "*, reviewer:profiles!reviews_reviewer_id_fkey(id, username, display_name, avatar_url)"
      )
      .eq("artist_id", profile.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("following_id", profile.id),
    supabase
      .from("follows")
      .select("*", { count: "exact", head: true })
      .eq("follower_id", profile.id),
    supabase
      .from("artist_unavailability")
      .select("blocked_date")
      .eq("profile_id", profile.id)
      .gte("blocked_date", new Date().toISOString().slice(0, 10))
      .order("blocked_date", { ascending: true }),
  ]);

  return {
    profile,
    portfolio: (portfolioData as PortfolioItem[]) ?? [],
    members: (membersData as BandMember[]) ?? [],
    reviews: (reviewsData as ReviewWithReviewer[]) ?? [],
    followerCount: followerCount ?? 0,
    followingCount: followingCount ?? 0,
    blockedDates: (blockedData ?? []).map((b) => b.blocked_date as string),
  };
}

export interface GigFilters {
  instrument?: string;
  genre?: string;
  city?: string;
  status?: string;
  date?: string;
}

export async function fetchGigs(filters: GigFilters = {}): Promise<GigWithBand[]> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return [];

  let query = supabase
    .from("replacement_gigs")
    .select(
      "*, band:profiles!replacement_gigs_band_id_fkey(id, username, display_name, avatar_url, city, is_verified)"
    )
    .order("gig_date", { ascending: true });

  if (filters.status && ["open", "filled", "closed"].includes(filters.status)) {
    query = query.eq("status", filters.status);
  }
  if (filters.instrument) {
    query = query.ilike("instrument_needed", `%${filters.instrument}%`);
  }
  if (filters.genre) {
    query = query.ilike("genre", `%${filters.genre}%`);
  }
  if (filters.city) {
    query = query.ilike("location_city", `%${filters.city}%`);
  }
  if (filters.date && /^\d{4}-\d{2}-\d{2}$/.test(filters.date)) {
    query = query.eq("gig_date", filters.date);
  }

  const { data } = await query;
  return (data as GigWithBand[]) ?? [];
}

export async function fetchMarketplaceStats(): Promise<{
  artists: number;
  bands: number;
  openGigs: number;
  reviews: number;
}> {
  const supabase = await createServerSupabaseClient();
  if (!supabase) return { artists: 0, bands: 0, openGigs: 0, reviews: 0 };

  const [{ count: artists }, { count: bands }, { count: openGigs }, { count: reviews }] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("account_type", "musician"),
      supabase
        .from("profiles")
        .select("*", { count: "exact", head: true })
        .eq("account_type", "band"),
      supabase
        .from("replacement_gigs")
        .select("*", { count: "exact", head: true })
        .eq("status", "open"),
      supabase.from("reviews").select("*", { count: "exact", head: true }),
    ]);

  return {
    artists: artists ?? 0,
    bands: bands ?? 0,
    openGigs: openGigs ?? 0,
    reviews: reviews ?? 0,
  };
}
