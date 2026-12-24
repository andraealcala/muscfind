# Supabase Setup Guide

Follow these steps to connect **Find Musicians** to a real cloud Supabase PostgreSQL database, Authentication, and Storage.

## 1. Create a Supabase Project

1. Sign in at [https://supabase.com](https://supabase.com) and click **New project**.
2. Choose a region close to your users (e.g., **Southeast Asia / Singapore** for the Philippines).
3. Save your database password securely.

## 2. Run the Database Migration

1. In your Supabase project dashboard, open **SQL Editor** → **New query**.
2. Copy the entire contents of:
   ```
   supabase/migrations/20261224000001_initial_schema.sql
   ```
3. Paste and click **Run**.

This creates:
- All enums (`account_type`, `availability_status`, `media_type`, `booking_status`, `gig_status`, `application_status`)
- All tables (`profiles`, `band_members`, `portfolio_items`, `follows`, `artist_unavailability`, `bookings`, `reviews`, `replacement_gigs`, `gig_applications`)
- Automatic triggers (`handle_new_user`, `set_updated_at`, `protect_profile_flags`)
- Atomic RPC function (`accept_gig_application`)
- Strict Row Level Security (RLS) policies on every table
- Storage buckets (`avatars` 5 MB, `portfolio-media` 50 MB) and folder-scoped upload policies

## 3. Configure Authentication Providers

1. Go to **Authentication** → **URL Configuration**:
   - **Site URL:** `http://localhost:3000` (update to your Vercel production URL after deploying)
   - **Redirect URLs:** Add:
     - `http://localhost:3000/auth/callback`
     - `https://your-domain.vercel.app/auth/callback`
2. Optional — **Google OAuth:**
   - Go to **Authentication** → **Providers** → **Google**.
   - Enable it and paste your Google Cloud OAuth Client ID and Client Secret.

## 4. Add Environment Variables Locally

1. Go to **Project Settings** → **API**.
2. Copy **Project URL** and **anon public** key into `.env.local`:
   ```env
   NEXT_PUBLIC_APP_NAME="Find Musicians"
   NEXT_PUBLIC_APP_WORDMARK="MUSFIND"
   NEXT_PUBLIC_SITE_URL="http://localhost:3000"

   NEXT_PUBLIC_SUPABASE_URL="https://YOUR_PROJECT_REF.supabase.co"
   NEXT_PUBLIC_SUPABASE_ANON_KEY="YOUR_ANON_KEY"
   ```
3. **Never** commit `.env.local` or expose `SUPABASE_SERVICE_ROLE_KEY` in client code.

## 5. Populate Initial Real Accounts

Because `profiles.id` links directly to `auth.users(id)`, sign up real test accounts directly in the app (Customer, Musician, and Band) rather than inserting orphaned rows. See [`supabase/seed.sql`](supabase/seed.sql) for optional SQL examples to mark test accounts as `is_featured = true` or `is_verified = true`.
