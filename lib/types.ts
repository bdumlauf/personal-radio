export interface Track {
  id: string;
  station_id: string;
  spotify_track_id: string;
  track_name: string;
  artist_name: string;
  album_art_url: string | null;
  preview_url: string | null;
  spotify_uri: string | null;
  position: number;
  voice_drop_url: string | null;
  voice_drop_duration: number | null;
  created_at: string;
}

export interface Station {
  id: string;
  creator_id: string;
  title: string;
  slug: string;
  description: string | null;
  cover_image_url: string | null;
  no_skip: boolean;
  is_published: boolean;
  created_at: string;
  updated_at: string;
}

export interface SearchResult {
  spotify_track_id: string;
  track_name: string;
  artist_name: string;
  album_art_url: string | null;
  preview_url: string | null;
  spotify_uri: string;
}
