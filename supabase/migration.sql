-- Personal Radio — Database Schema
-- Run this in the Supabase SQL Editor (https://supabase.com/dashboard → SQL Editor)

-- 1. Creators table
create table if not exists creators (
  id uuid primary key default gen_random_uuid(),
  spotify_id text unique not null,
  display_name text not null,
  avatar_url text,
  access_token text not null,
  refresh_token text not null,
  token_expires_at timestamptz not null,
  created_at timestamptz default now()
);

-- 2. Stations table
create table if not exists stations (
  id uuid primary key default gen_random_uuid(),
  creator_id uuid references creators(id) on delete cascade not null,
  title text not null default 'My Station',
  slug text unique not null,
  description text,
  cover_image_url text,
  no_skip boolean default true,
  is_published boolean default false,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- 3. Station tracks table
create table if not exists station_tracks (
  id uuid primary key default gen_random_uuid(),
  station_id uuid references stations(id) on delete cascade not null,
  spotify_track_id text not null,
  track_name text not null,
  artist_name text not null,
  album_art_url text,
  preview_url text,
  spotify_uri text,
  position integer not null,
  voice_drop_url text,
  voice_drop_duration real,
  created_at timestamptz default now()
);

-- 4. Indexes
create index if not exists idx_stations_slug on stations(slug);
create index if not exists idx_stations_creator on stations(creator_id);
create index if not exists idx_station_tracks_station on station_tracks(station_id);

-- 5. Row Level Security
alter table creators enable row level security;
alter table stations enable row level security;
alter table station_tracks enable row level security;

-- Public read for published stations (the service role key bypasses RLS for creator writes)
create policy "Public can view published stations"
  on stations for select
  using (is_published = true);

create policy "Public can view tracks of published stations"
  on station_tracks for select
  using (
    exists (
      select 1 from stations
      where stations.id = station_tracks.station_id
      and stations.is_published = true
    )
  );

-- 6. Storage bucket for voice drops
-- Run this separately or create via Supabase Dashboard → Storage
-- insert into storage.buckets (id, name, public) values ('voice-drops', 'voice-drops', true);
