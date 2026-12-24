-- ==============================================================================
-- Find Musicians Marketplace - Initial Supabase PostgreSQL Schema
-- Includes: Enums, Tables, Indexes, Triggers, RLS Policies, and Storage Buckets
-- ==============================================================================

-- Enable required extensions
create extension if not exists "pgcrypto";

-- ==============================================================================
-- 1. ENUMS
-- ==============================================================================
do $$ begin
  create type public.account_type as enum ('customer', 'musician', 'band');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.availability_status as enum ('available', 'busy', 'unavailable');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.media_type as enum ('audio', 'video', 'photo');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.booking_status as enum ('pending', 'accepted', 'declined', 'cancelled', 'completed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.gig_status as enum ('open', 'filled', 'closed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.application_status as enum ('pending', 'accepted', 'declined', 'withdrawn');
exception when duplicate_object then null; end $$;

-- ==============================================================================
-- 2. TABLES
-- ==============================================================================

-- Public marketplace profiles (1:1 with auth.users; intentionally omits private email)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  display_name text not null,
  account_type public.account_type not null default 'customer',
  avatar_url text,
  cover_url text,
  headline text,
  bio text,
  city text,
  region text,
  genres text[] not null default '{}',
  instruments text[] not null default '{}',
  event_types text[] not null default '{}',
  experience_years integer not null default 0 check (experience_years >= 0 and experience_years <= 80),
  rate_min integer check (rate_min is null or rate_min >= 0),
  rate_max integer check (rate_max is null or rate_max >= 0),
  rate_unit text not null default 'event' check (rate_unit in ('hour', 'set', 'event')),
  availability_status public.availability_status not null default 'available',
  is_featured boolean not null default false,
  is_verified boolean not null default false,
  social_links jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint rate_range_valid check (rate_max is null or rate_min is null or rate_max >= rate_min),
  constraint username_format check (username ~ '^[a-z0-9][a-z0-9_-]{2,39}$')
);

create index if not exists idx_profiles_account_type on public.profiles(account_type);
create index if not exists idx_profiles_city on public.profiles(lower(city));
create index if not exists idx_profiles_featured on public.profiles(is_featured) where is_featured = true;
create index if not exists idx_profiles_genres on public.profiles using gin(genres);
create index if not exists idx_profiles_instruments on public.profiles using gin(instruments);
create index if not exists idx_profiles_event_types on public.profiles using gin(event_types);

-- Band members roster
create table if not exists public.band_members (
  id uuid primary key default gen_random_uuid(),
  band_id uuid not null references public.profiles(id) on delete cascade,
  member_profile_id uuid references public.profiles(id) on delete set null,
  name text not null,
  role text not null,
  instrument text not null,
  bio text,
  avatar_url text,
  is_active boolean not null default true,
  joined_year integer check (joined_year is null or (joined_year >= 1950 and joined_year <= 2100)),
  created_at timestamptz not null default now()
);

create index if not exists idx_band_members_band_id on public.band_members(band_id);

-- Portfolio items (photos, audio tracks, video clips / embeds)
create table if not exists public.portfolio_items (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text,
  media_type public.media_type not null,
  media_url text not null,
  storage_path text,
  thumbnail_url text,
  duration_seconds integer check (duration_seconds is null or duration_seconds >= 0),
  genre text,
  recorded_at date,
  is_featured boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_portfolio_profile_id on public.portfolio_items(profile_id, created_at desc);

-- Followers / Saved Artists
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  constraint no_self_follow check (follower_id <> following_id)
);

create index if not exists idx_follows_following on public.follows(following_id);

-- Date-level unavailability calendar for musicians and bands
create table if not exists public.artist_unavailability (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  blocked_date date not null,
  note text,
  created_at timestamptz not null default now(),
  unique (profile_id, blocked_date)
);

create index if not exists idx_unavailability_date on public.artist_unavailability(blocked_date, profile_id);

-- Booking requests
create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  artist_id uuid not null references public.profiles(id) on delete cascade,
  event_title text not null,
  event_type text not null,
  event_date date not null,
  event_time text,
  venue_name text not null,
  venue_city text not null,
  duration_hours numeric(4,1) not null default 2 check (duration_hours > 0 and duration_hours <= 48),
  budget integer not null check (budget >= 0),
  additional_requirements text,
  status public.booking_status not null default 'pending',
  artist_response_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_self_booking check (customer_id <> artist_id)
);

create index if not exists idx_bookings_customer on public.bookings(customer_id, created_at desc);
create index if not exists idx_bookings_artist on public.bookings(artist_id, created_at desc);
create index if not exists idx_bookings_event_date on public.bookings(event_date);

-- Reviews
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  artist_id uuid not null references public.profiles(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete cascade,
  booking_id uuid references public.bookings(id) on delete set null,
  rating integer not null check (rating between 1 and 5),
  comment text not null check (char_length(comment) >= 5),
  event_type text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint no_self_review check (artist_id <> reviewer_id)
);

create unique index if not exists idx_reviews_unique_booking
  on public.reviews(booking_id) where booking_id is not null;
create index if not exists idx_reviews_artist on public.reviews(artist_id, created_at desc);

-- Replacement musician gigs posted by bands
create table if not exists public.replacement_gigs (
  id uuid primary key default gen_random_uuid(),
  band_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  description text not null,
  instrument_needed text not null,
  genre text not null,
  location_city text not null,
  venue_name text,
  gig_date date not null,
  call_time text,
  duration_hours numeric(4,1) not null default 3 check (duration_hours > 0 and duration_hours <= 48),
  compensation integer not null check (compensation >= 0),
  compensation_type text not null default 'flat' check (compensation_type in ('flat', 'per_set', 'per_hour')),
  requirements text,
  status public.gig_status not null default 'open',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_gigs_status_date on public.replacement_gigs(status, gig_date);
create index if not exists idx_gigs_band_id on public.replacement_gigs(band_id);
create index if not exists idx_gigs_instrument on public.replacement_gigs(lower(instrument_needed));
create index if not exists idx_gigs_city on public.replacement_gigs(lower(location_city));

-- Applications for replacement musician gigs
create table if not exists public.gig_applications (
  id uuid primary key default gen_random_uuid(),
  gig_id uuid not null references public.replacement_gigs(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  cover_message text not null,
  proposed_rate integer check (proposed_rate is null or proposed_rate >= 0),
  portfolio_link text,
  status public.application_status not null default 'pending',
  band_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (gig_id, applicant_id)
);

create index if not exists idx_applications_gig on public.gig_applications(gig_id, created_at desc);
create index if not exists idx_applications_applicant on public.gig_applications(applicant_id, created_at desc);

-- ==============================================================================
-- 3. HELPER FUNCTIONS & TRIGGERS
-- ==============================================================================

-- Auto-update updated_at column
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
  before update on public.bookings
  for each row execute function public.set_updated_at();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

drop trigger if exists trg_gigs_updated_at on public.replacement_gigs;
create trigger trg_gigs_updated_at
  before update on public.replacement_gigs
  for each row execute function public.set_updated_at();

drop trigger if exists trg_applications_updated_at on public.gig_applications;
create trigger trg_applications_updated_at
  before update on public.gig_applications
  for each row execute function public.set_updated_at();

-- Prevent non-service-role users from modifying privileged flags
create or replace function public.protect_profile_flags()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if current_setting('request.jwt.claim.role', true) is distinct from 'service_role' then
    if tg_op = 'INSERT' then
      new.is_verified := false;
      new.is_featured := false;
    elsif tg_op = 'UPDATE' then
      new.is_verified := old.is_verified;
      new.is_featured := old.is_featured;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists trg_protect_profile_flags on public.profiles;
create trigger trg_protect_profile_flags
  before insert or update on public.profiles
  for each row execute function public.protect_profile_flags();

-- Auto-create profile row when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  raw_name text;
  raw_username text;
  clean_username text;
  final_username text;
  raw_role text;
  resolved_role public.account_type;
  suffix int := 0;
begin
  raw_name := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'display_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'name'), ''),
    split_part(coalesce(new.email, 'user'), '@', 1)
  );

  raw_username := coalesce(
    nullif(trim(new.raw_user_meta_data ->> 'username'), ''),
    raw_name
  );

  clean_username := lower(regexp_replace(raw_username, '[^a-zA-Z0-9_-]+', '-', 'g'));
  clean_username := trim(both '-_' from clean_username);
  if char_length(clean_username) < 3 then
    clean_username := 'artist-' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  clean_username := left(clean_username, 34);

  final_username := clean_username;
  while exists (select 1 from public.profiles where username = final_username) loop
    suffix := suffix + 1;
    final_username := left(clean_username, 30) || '-' || suffix::text;
  end loop;

  raw_role := lower(coalesce(new.raw_user_meta_data ->> 'account_type', 'customer'));
  if raw_role in ('customer', 'musician', 'band') then
    resolved_role := raw_role::public.account_type;
  else
    resolved_role := 'customer';
  end if;

  insert into public.profiles (id, username, display_name, account_type, avatar_url, city)
  values (
    new.id,
    final_username,
    left(raw_name, 80),
    resolved_role,
    nullif(trim(new.raw_user_meta_data ->> 'avatar_url'), ''),
    nullif(trim(new.raw_user_meta_data ->> 'city'), '')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Convenience RPC: accept one gig application and mark gig filled safely
create or replace function public.accept_gig_application(p_application_id uuid, p_note text default null)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_gig_id uuid;
  v_band_id uuid;
begin
  select ga.gig_id, rg.band_id
  into v_gig_id, v_band_id
  from public.gig_applications ga
  join public.replacement_gigs rg on rg.id = ga.gig_id
  where ga.id = p_application_id;

  if v_gig_id is null then
    raise exception 'Application not found';
  end if;

  if v_band_id <> auth.uid() then
    raise exception 'Not authorized to accept this application';
  end if;

  update public.gig_applications
  set status = 'accepted',
      band_note = coalesce(p_note, band_note)
  where id = p_application_id;

  update public.gig_applications
  set status = 'declined'
  where gig_id = v_gig_id
    and id <> p_application_id
    and status = 'pending';

  update public.replacement_gigs
  set status = 'filled'
  where id = v_gig_id;
end;
$$;

revoke all on function public.accept_gig_application(uuid, text) from public;
grant execute on function public.accept_gig_application(uuid, text) to authenticated;

-- ==============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ==============================================================================

alter table public.profiles enable row level security;
alter table public.band_members enable row level security;
alter table public.portfolio_items enable row level security;
alter table public.follows enable row level security;
alter table public.artist_unavailability enable row level security;
alter table public.bookings enable row level security;
alter table public.reviews enable row level security;
alter table public.replacement_gigs enable row level security;
alter table public.gig_applications enable row level security;

-- profiles
drop policy if exists "Profiles are viewable by everyone" on public.profiles;
create policy "Profiles are viewable by everyone"
  on public.profiles for select using (true);

drop policy if exists "Users can insert own profile" on public.profiles;
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);

drop policy if exists "Users can update own profile" on public.profiles;
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- band_members
drop policy if exists "Band members viewable by everyone" on public.band_members;
create policy "Band members viewable by everyone"
  on public.band_members for select using (true);

drop policy if exists "Band owners manage own members" on public.band_members;
create policy "Band owners manage own members"
  on public.band_members for all
  using (auth.uid() = band_id)
  with check (auth.uid() = band_id);

-- portfolio_items
drop policy if exists "Portfolio items viewable by everyone" on public.portfolio_items;
create policy "Portfolio items viewable by everyone"
  on public.portfolio_items for select using (true);

drop policy if exists "Owners manage own portfolio items" on public.portfolio_items;
create policy "Owners manage own portfolio items"
  on public.portfolio_items for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- follows
drop policy if exists "Follows viewable by everyone" on public.follows;
create policy "Follows viewable by everyone"
  on public.follows for select using (true);

drop policy if exists "Users can follow others" on public.follows;
create policy "Users can follow others"
  on public.follows for insert
  with check (auth.uid() = follower_id and follower_id <> following_id);

drop policy if exists "Users can unfollow others" on public.follows;
create policy "Users can unfollow others"
  on public.follows for delete
  using (auth.uid() = follower_id);

-- artist_unavailability
drop policy if exists "Unavailability viewable by everyone" on public.artist_unavailability;
create policy "Unavailability viewable by everyone"
  on public.artist_unavailability for select using (true);

drop policy if exists "Artists manage own unavailability" on public.artist_unavailability;
create policy "Artists manage own unavailability"
  on public.artist_unavailability for all
  using (auth.uid() = profile_id)
  with check (auth.uid() = profile_id);

-- bookings
drop policy if exists "Participants can view own bookings" on public.bookings;
create policy "Participants can view own bookings"
  on public.bookings for select
  using (auth.uid() = customer_id or auth.uid() = artist_id);

drop policy if exists "Customers can create pending bookings" on public.bookings;
create policy "Customers can create pending bookings"
  on public.bookings for insert
  with check (
    auth.uid() = customer_id
    and customer_id <> artist_id
    and status = 'pending'
  );

drop policy if exists "Participants can update booking status" on public.bookings;
create policy "Participants can update booking status"
  on public.bookings for update
  using (auth.uid() = customer_id or auth.uid() = artist_id)
  with check (
    (auth.uid() = customer_id and status in ('pending', 'cancelled'))
    or (auth.uid() = artist_id and status in ('pending', 'accepted', 'declined', 'completed'))
  );

-- reviews
drop policy if exists "Reviews viewable by everyone" on public.reviews;
create policy "Reviews viewable by everyone"
  on public.reviews for select using (true);

drop policy if exists "Authenticated users can leave reviews" on public.reviews;
create policy "Authenticated users can leave reviews"
  on public.reviews for insert
  with check (auth.uid() = reviewer_id and reviewer_id <> artist_id);

drop policy if exists "Reviewers can update own reviews" on public.reviews;
create policy "Reviewers can update own reviews"
  on public.reviews for update
  using (auth.uid() = reviewer_id)
  with check (auth.uid() = reviewer_id);

drop policy if exists "Reviewers can delete own reviews" on public.reviews;
create policy "Reviewers can delete own reviews"
  on public.reviews for delete
  using (auth.uid() = reviewer_id);

-- replacement_gigs
drop policy if exists "Replacement gigs viewable by everyone" on public.replacement_gigs;
create policy "Replacement gigs viewable by everyone"
  on public.replacement_gigs for select using (true);

drop policy if exists "Bands can create replacement gigs" on public.replacement_gigs;
create policy "Bands can create replacement gigs"
  on public.replacement_gigs for insert
  with check (
    auth.uid() = band_id
    and exists (
      select 1 from public.profiles p
      where p.id = auth.uid() and p.account_type = 'band'
    )
  );

drop policy if exists "Bands can update own gigs" on public.replacement_gigs;
create policy "Bands can update own gigs"
  on public.replacement_gigs for update
  using (auth.uid() = band_id)
  with check (auth.uid() = band_id);

drop policy if exists "Bands can delete own gigs" on public.replacement_gigs;
create policy "Bands can delete own gigs"
  on public.replacement_gigs for delete
  using (auth.uid() = band_id);

-- gig_applications
drop policy if exists "Applicants and gig owners can view applications" on public.gig_applications;
create policy "Applicants and gig owners can view applications"
  on public.gig_applications for select
  using (
    auth.uid() = applicant_id
    or exists (
      select 1 from public.replacement_gigs rg
      where rg.id = gig_id and rg.band_id = auth.uid()
    )
  );

drop policy if exists "Musicians can apply to open gigs" on public.gig_applications;
create policy "Musicians can apply to open gigs"
  on public.gig_applications for insert
  with check (
    auth.uid() = applicant_id
    and status = 'pending'
    and exists (
      select 1 from public.replacement_gigs rg
      where rg.id = gig_id
        and rg.status = 'open'
        and rg.band_id <> auth.uid()
    )
  );

drop policy if exists "Applicants and bands can update application status" on public.gig_applications;
create policy "Applicants and bands can update application status"
  on public.gig_applications for update
  using (
    auth.uid() = applicant_id
    or exists (
      select 1 from public.replacement_gigs rg
      where rg.id = gig_id and rg.band_id = auth.uid()
    )
  )
  with check (
    (auth.uid() = applicant_id and status in ('pending', 'withdrawn'))
    or (
      exists (
        select 1 from public.replacement_gigs rg
        where rg.id = gig_id and rg.band_id = auth.uid()
      )
      and status in ('pending', 'accepted', 'declined')
    )
  );

-- ==============================================================================
-- 5. STORAGE BUCKETS & POLICIES
-- ==============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'avatars',
  'avatars',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  52428800, -- 50 MB
  array[
    'image/jpeg', 'image/png', 'image/webp', 'image/gif',
    'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/x-wav', 'audio/mp4', 'audio/m4a', 'audio/ogg', 'audio/aac',
    'video/mp4', 'video/webm', 'video/quicktime'
  ]
)
on conflict (id) do nothing;

-- Public read access for avatars and portfolio media
drop policy if exists "Public read avatars" on storage.objects;
create policy "Public read avatars"
  on storage.objects for select
  using (bucket_id = 'avatars');

drop policy if exists "Users upload own avatar" on storage.objects;
create policy "Users upload own avatar"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users update own avatar" on storage.objects;
create policy "Users update own avatar"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own avatar" on storage.objects;
create policy "Users delete own avatar"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Public read portfolio media" on storage.objects;
create policy "Public read portfolio media"
  on storage.objects for select
  using (bucket_id = 'portfolio-media');

drop policy if exists "Users upload own portfolio media" on storage.objects;
create policy "Users upload own portfolio media"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'portfolio-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users update own portfolio media" on storage.objects;
create policy "Users update own portfolio media"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users delete own portfolio media" on storage.objects;
create policy "Users delete own portfolio media"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'portfolio-media'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
