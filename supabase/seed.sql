-- ==============================================================================
-- Optional Seed Reference Notes for Find Musicians
-- ==============================================================================
-- Because `public.profiles.id` references `auth.users(id)` for real Supabase
-- Auth integrity, sample artists/bands should be created as real Supabase Auth
-- users (or inserted via Supabase Dashboard / Admin API), NOT orphaned fake rows.
--
-- Recommended quick way to populate realistic test accounts after linking Supabase:
--   1. Run `supabase/migrations/20261224000001_initial_schema.sql` in SQL Editor.
--   2. Sign up 3 real accounts in the app:
--        - A Customer account (e.g., "wedding.planner@example.com")
--        - An Independent Musician (e.g., "jane.doe@example.com", Makati City)
--        - A Band account (e.g., "sunset.signals@example.com", Taguig (BGC))
--   3. Optionally mark a band/musician featured from SQL Editor (service role):
--
--      update public.profiles
--      set is_featured = true, is_verified = true
--      where username in ('jane-doe', 'sunset-signals');
--
--   4. Optionally insert sample portfolio items or replacement gigs using the
--      real profile UUIDs, or simply create them through the live UI!
-- ==============================================================================

-- Example read-only check after creating accounts:
select id, username, display_name, account_type, city, is_featured, is_verified
from public.profiles
order by created_at desc;
