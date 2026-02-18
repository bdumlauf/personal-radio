# Personal Radio — Setup Guide

## 1. Spotify Developer App

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Click **Create App**
3. Fill in:
   - App name: `Personal Radio`
   - App description: anything
   - Redirect URI: `http://localhost:3000/auth/callback`
   - Which API/SDKs: **Web API**
4. Click **Save**
5. Go to **Settings** and copy your **Client ID** and **Client Secret**

## 2. Supabase Project

1. Go to [Supabase Dashboard](https://supabase.com/dashboard)
2. Click **New Project**
3. Once created, go to **Settings → API** and copy:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - **service_role secret key** → `SUPABASE_SERVICE_ROLE_KEY`

### Run the database migration

4. Go to **SQL Editor** in your Supabase dashboard
5. Paste the contents of `supabase/migration.sql` and click **Run**

### Create the storage bucket

6. Go to **Storage** in the Supabase dashboard
7. Click **New Bucket**
8. Name: `voice-drops`
9. Toggle **Public bucket** → ON
10. Click **Create**

## 3. Environment Variables

Copy `.env.local.example` to `.env.local` and fill in:

```bash
cp .env.local.example .env.local
```

```
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
NEXT_PUBLIC_APP_URL=http://localhost:3000
SESSION_SECRET=any-random-string-at-least-32-chars
```

Generate a session secret:
```bash
openssl rand -hex 16
```

## 4. Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## 5. Deploy to Vercel

1. Push to GitHub
2. Import in [Vercel](https://vercel.com/new)
3. Add all env vars from `.env.local`
4. Update `NEXT_PUBLIC_APP_URL` to your Vercel domain
5. Add your Vercel domain to Spotify redirect URIs:
   - Go to Spotify Dashboard → Your App → Settings
   - Add: `https://your-app.vercel.app/auth/callback`
