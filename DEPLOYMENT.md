# GitHub & Vercel Deployment Guide

## 1. Push to GitHub

1. Initialize Git inside `C:\Users\Drei\OneDrive\Documents\Grab Music` (if not already initialized):
   ```powershell
   git init -b main
   git add .
   git commit -m "Initial Find Musicians platform"
   ```
2. Create an empty repository on [https://github.com/new](https://github.com/new) (e.g., `find-musicians`).
3. Confirm `.env.local` is ignored by `.gitignore` before pushing:
   ```powershell
   git status
   ```
4. Link and push:
   ```powershell
   git remote add origin https://github.com/<YOUR_USERNAME>/find-musicians.git
   git push -u origin main
   ```

## 2. Connect Vercel for Automatic Deployments

1. Sign in at [https://vercel.com](https://vercel.com) with your GitHub account.
2. Click **Add New** → **Project** and import your `find-musicians` repository.
3. Framework preset is automatically detected as **Next.js**.
4. Add **Environment Variables** in Vercel Project Settings:
   - `NEXT_PUBLIC_APP_NAME` = `Find Musicians`
   - `NEXT_PUBLIC_APP_WORDMARK` = `MUSFIND`
   - `NEXT_PUBLIC_SITE_URL` = `https://<your-vercel-domain>.vercel.app`
   - `NEXT_PUBLIC_SUPABASE_URL` = your Supabase project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = your Supabase anon public key
5. Click **Deploy**.
6. Every subsequent push to the `main` branch automatically triggers a new production deployment!

## 3. Update Supabase Redirect URLs

After Vercel gives you your live URL, add it to Supabase **Authentication → URL Configuration**:
- **Site URL:** `https://<your-vercel-domain>.vercel.app`
- **Redirect URL:** `https://<your-vercel-domain>.vercel.app/auth/callback`
