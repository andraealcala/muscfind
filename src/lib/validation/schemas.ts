import { z } from "zod";

export const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Enter your username or email."),
  password: z.string().min(6, "Password must be at least 6 characters."),
});

export const signupSchema = z.object({
  username: z
    .string()
    .trim()
    .toLowerCase()
    .regex(
      /^[a-z0-9][a-z0-9_-]{2,39}$/,
      "Username must be 3-40 characters using letters, numbers, hyphens, or underscores."
    ),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters.")
    .max(72, "Password is too long."),
  accountType: z.enum(["customer", "musician", "band"]).default("customer"),
  displayName: z
    .string()
    .trim()
    .max(80, "Name must be 80 characters or fewer.")
    .optional(),
  email: z
    .string()
    .trim()
    .email("Enter a valid email address.")
    .optional()
    .or(z.literal("")),
});

export const profileUpdateSchema = z
  .object({
    display_name: z.string().trim().min(2).max(80),
    username: z
      .string()
      .trim()
      .toLowerCase()
      .regex(
        /^[a-z0-9][a-z0-9_-]{2,39}$/,
        "Username must be 3-40 characters using lowercase letters, numbers, hyphens, or underscores."
      ),
    account_type: z.enum(["customer", "musician", "band"]),
    headline: z.string().trim().max(120).optional().nullable(),
    bio: z.string().trim().max(2000).optional().nullable(),
    city: z.string().trim().max(80).optional().nullable(),
    region: z.string().trim().max(80).optional().nullable(),
    genres: z.array(z.string().trim().max(40)).max(12),
    instruments: z.array(z.string().trim().max(40)).max(12),
    event_types: z.array(z.string().trim().max(40)).max(12),
    experience_years: z.number().int().min(0).max(80),
    rate_min: z.number().int().min(0).max(10000000).nullable(),
    rate_max: z.number().int().min(0).max(10000000).nullable(),
    rate_unit: z.enum(["hour", "set", "event"]),
    availability_status: z.enum(["available", "busy", "unavailable"]),
    social_links: z
      .object({
        instagram: z.string().trim().max(255).optional(),
        facebook: z.string().trim().max(255).optional(),
        youtube: z.string().trim().max(255).optional(),
        spotify: z.string().trim().max(255).optional(),
        tiktok: z.string().trim().max(255).optional(),
        website: z.string().trim().max(255).optional(),
      })
      .optional(),
  })
  .refine(
    (data) =>
      data.rate_min == null ||
      data.rate_max == null ||
      data.rate_max >= data.rate_min,
    { message: "Maximum rate must be greater than or equal to minimum rate." }
  );

export const bookingSchema = z.object({
  artist_id: z.string().uuid(),
  event_title: z.string().trim().min(3, "Enter an event title.").max(120),
  event_type: z.string().trim().min(2, "Select an event type.").max(60),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid event date."),
  event_time: z.string().trim().max(20).optional().nullable(),
  venue_name: z.string().trim().min(2, "Enter the venue name.").max(120),
  venue_city: z.string().trim().min(2, "Enter the city or area.").max(80),
  duration_hours: z.number().min(0.5).max(48),
  budget: z.number().int().min(0).max(10000000),
  additional_requirements: z.string().trim().max(1500).optional().nullable(),
});

export const gigSchema = z.object({
  title: z.string().trim().min(4, "Enter a clear gig title.").max(120),
  description: z.string().trim().min(15, "Provide more details about the gig.").max(2000),
  instrument_needed: z.string().trim().min(2, "Specify the instrument needed.").max(60),
  genre: z.string().trim().min(2, "Specify the genre.").max(60),
  location_city: z.string().trim().min(2, "Specify the location.").max(80),
  venue_name: z.string().trim().max(120).optional().nullable(),
  gig_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a valid gig date."),
  call_time: z.string().trim().max(20).optional().nullable(),
  duration_hours: z.number().min(0.5).max(48),
  compensation: z.number().int().min(0).max(10000000),
  compensation_type: z.enum(["flat", "per_set", "per_hour"]),
  requirements: z.string().trim().max(1000).optional().nullable(),
});

export const gigApplicationSchema = z.object({
  gig_id: z.string().uuid(),
  cover_message: z
    .string()
    .trim()
    .min(10, "Tell the band briefly about your experience (at least 10 characters).")
    .max(1500),
  proposed_rate: z.number().int().min(0).max(10000000).nullable().optional(),
  portfolio_link: z.string().trim().max(300).optional().nullable(),
});

export const reviewSchema = z.object({
  artist_id: z.string().uuid(),
  booking_id: z.string().uuid().optional().nullable(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().min(5, "Write a short review (at least 5 characters).").max(1200),
  event_type: z.string().trim().max(60).optional().nullable(),
});

export const bandMemberSchema = z.object({
  name: z.string().trim().min(2, "Enter member name.").max(80),
  role: z.string().trim().min(2, "Enter band role.").max(60),
  instrument: z.string().trim().min(2, "Enter instrument.").max(60),
  bio: z.string().trim().max(500).optional().nullable(),
  joined_year: z.number().int().min(1950).max(2100).nullable().optional(),
});

export const portfolioExternalSchema = z.object({
  title: z.string().trim().min(2, "Enter a title.").max(120),
  description: z.string().trim().max(600).optional().nullable(),
  media_type: z.enum(["audio", "video", "photo"]),
  media_url: z.string().trim().url("Enter a valid URL starting with https://"),
  genre: z.string().trim().max(40).optional().nullable(),
  duration_seconds: z.number().int().min(0).max(36000).optional().nullable(),
});
