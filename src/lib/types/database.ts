export type AccountType = "customer" | "musician" | "band";
export type AvailabilityStatus = "available" | "busy" | "unavailable";
export type MediaType = "audio" | "video" | "photo";
export type BookingStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "cancelled"
  | "completed";
export type GigStatus = "open" | "filled" | "closed";
export type ApplicationStatus =
  | "pending"
  | "accepted"
  | "declined"
  | "withdrawn";
export type RateUnit = "hour" | "set" | "event";
export type CompensationType = "flat" | "per_set" | "per_hour";

export interface SocialLinks {
  instagram?: string;
  facebook?: string;
  youtube?: string;
  spotify?: string;
  tiktok?: string;
  website?: string;
}

export interface Profile {
  id: string;
  username: string;
  display_name: string;
  account_type: AccountType;
  avatar_url: string | null;
  cover_url: string | null;
  headline: string | null;
  bio: string | null;
  city: string | null;
  region: string | null;
  genres: string[];
  instruments: string[];
  event_types: string[];
  experience_years: number;
  rate_min: number | null;
  rate_max: number | null;
  rate_unit: RateUnit;
  availability_status: AvailabilityStatus;
  is_featured: boolean;
  is_verified: boolean;
  social_links: SocialLinks;
  created_at: string;
  updated_at: string;
}

export interface BandMember {
  id: string;
  band_id: string;
  member_profile_id: string | null;
  name: string;
  role: string;
  instrument: string;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
  joined_year: number | null;
  created_at: string;
}

export interface PortfolioItem {
  id: string;
  profile_id: string;
  title: string;
  description: string | null;
  media_type: MediaType;
  media_url: string;
  storage_path: string | null;
  thumbnail_url: string | null;
  duration_seconds: number | null;
  genre: string | null;
  recorded_at: string | null;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
}

export interface Follow {
  follower_id: string;
  following_id: string;
  created_at: string;
}

export interface ArtistUnavailability {
  id: string;
  profile_id: string;
  blocked_date: string;
  note: string | null;
  created_at: string;
}

export interface Booking {
  id: string;
  customer_id: string;
  artist_id: string;
  event_title: string;
  event_type: string;
  event_date: string;
  event_time: string | null;
  venue_name: string;
  venue_city: string;
  duration_hours: number;
  budget: number;
  additional_requirements: string | null;
  status: BookingStatus;
  artist_response_note: string | null;
  created_at: string;
  updated_at: string;
}

export interface Review {
  id: string;
  artist_id: string;
  reviewer_id: string;
  booking_id: string | null;
  rating: number;
  comment: string;
  event_type: string | null;
  created_at: string;
  updated_at: string;
}

export interface ReplacementGig {
  id: string;
  band_id: string;
  title: string;
  description: string;
  instrument_needed: string;
  genre: string;
  location_city: string;
  venue_name: string | null;
  gig_date: string;
  call_time: string | null;
  duration_hours: number;
  compensation: number;
  compensation_type: CompensationType;
  requirements: string | null;
  status: GigStatus;
  created_at: string;
  updated_at: string;
}

export interface GigApplication {
  id: string;
  gig_id: string;
  applicant_id: string;
  cover_message: string;
  proposed_rate: number | null;
  portfolio_link: string | null;
  status: ApplicationStatus;
  band_note: string | null;
  created_at: string;
  updated_at: string;
}

/** Enriched marketplace artist card view model */
export interface ArtistSummary extends Profile {
  follower_count: number;
  avg_rating: number | null;
  review_count: number;
  portfolio_count: number;
  sample_audio_url?: string | null;
}

export interface ReviewWithReviewer extends Review {
  reviewer?: Pick<Profile, "id" | "username" | "display_name" | "avatar_url"> | null;
}

export interface BookingWithProfiles extends Booking {
  customer?: Pick<Profile, "id" | "username" | "display_name" | "avatar_url" | "city"> | null;
  artist?: Pick<Profile, "id" | "username" | "display_name" | "avatar_url" | "city" | "account_type"> | null;
}

export interface GigWithBand extends ReplacementGig {
  band?: Pick<Profile, "id" | "username" | "display_name" | "avatar_url" | "city" | "is_verified"> | null;
  application_count?: number;
}

export interface ApplicationWithDetails extends GigApplication {
  applicant?: Pick<
    Profile,
    "id" | "username" | "display_name" | "avatar_url" | "city" | "instruments" | "genres" | "experience_years"
  > | null;
  gig?: Pick<
    ReplacementGig,
    "id" | "title" | "instrument_needed" | "location_city" | "gig_date" | "compensation" | "status" | "band_id"
  > & {
    band?: Pick<Profile, "id" | "username" | "display_name" | "avatar_url"> | null;
  };
}
