# Find Musicians (`MUSFIND`)

A modern, responsive music marketplace inspired by Grab's on-demand discovery model and styled directly after the dark studio-green reference design (`Initial reference.png`).

Customers can discover and book local bands, solo performers, and freelance instrumentalists. Bands can showcase live performances, manage members, and post urgent replacement musician opportunities for independent performers.

> **Configurable App Name:** Change the platform name and poster wordmark anytime using `NEXT_PUBLIC_APP_NAME` and `NEXT_PUBLIC_APP_WORDMARK` (or edit defaults in [`src/config/site.ts`](src/config/site.ts)).

## Tech Stack

- **Framework:** Next.js 16 (App Router) + TypeScript
- **Styling:** Tailwind CSS v4 (custom dark studio & `#1DB954` emerald tokens)
- **Icons:** Lucide React
- **Validation:** Zod v4
- **Database, Auth & Storage:** Supabase (PostgreSQL + RLS + Supabase Auth + Storage buckets)
- **Hosting & CI/CD:** GitHub + Vercel automatic deployments

## Design System (from `Initial reference.png`)

- **Palette:** Vivid green `#1DB954`, obsidian canvas `#0C100E`, elevated surfaces `#121814` / `#171D19`, muted sage media cards `#64776B`, pill audio player `#E3E5E4`.
- **Typography:** `Space Grotesk` (tight bold display wordmark & headings) + `JetBrains Mono` (audio signal telemetry, timecodes, metadata).
- **Signature Layouts:** Split-screen green waveform poster on `/login` and `/signup`; glowing green fade header, circular avatar, mono stats, `+` add media trigger, and sage-green media cards on `/artists/[slug]`.

## Key Features

- **Configurable Branding:** Single source of truth in `src/config/site.ts`.
- **Three Account Types:** Customer, Independent Musician, and Band.
- **Real Cloud Authentication:** Email/password signup, login, forgot/reset password, and Google OAuth PKCE callback.
- **Discovery & Search (`/discover`):** Filter by keyword, city, act type (band/musician), instrument, genre, event type, maximum starting rate, and availability date.
- **Artist & Band Profiles (`/artists/[slug]`):** Glowing profile header, follow/unfollow, bio, specialties, rates, blocked dates, band members roster, portfolio gallery/player, reviews, and booking modal.
- **Portfolio Uploads:** Real uploads to Supabase Storage (`avatars` & `portfolio-media` buckets) plus YouTube/Vimeo embeds and inline audio/video playback.
- **Booking System:** Customers submit event title, type, date, time, venue, city, duration, budget, and requirements. Performers accept, decline, or mark bookings completed.
- **Replacement Musician Board (`/gigs`):** Bands post open paid subbing gigs; musicians apply with cover message, proposed rate, and demo link; bands accept one applicant atomically via the `accept_gig_application` RPC.
- **Role-Aware Dashboard (`/dashboard`) & Settings (`/settings`):** Manage bookings, portfolio, band roster, unavailable dates, replacement gigs, applications, and followed artists.

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy environment template:
   ```bash
   cp .env.example .env.local
   ```
3. Configure Supabase credentials in `.env.local` (see [SUPABASE_SETUP.md](SUPABASE_SETUP.md)).
4. Start the dev server:
   ```bash
   npm run dev
   ```
5. Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev` — Start local development server
- `npm run build` — Production build
- `npm run start` — Serve production build
- `npm run typecheck` — Run TypeScript type check
