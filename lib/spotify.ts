import { createServiceClient } from "./supabase-server";

const SPOTIFY_AUTH_URL = "https://accounts.spotify.com/authorize";
const SPOTIFY_TOKEN_URL = "https://accounts.spotify.com/api/token";
const SPOTIFY_API_URL = "https://api.spotify.com/v1";

export function getSpotifyAuthUrl() {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: process.env.SPOTIFY_CLIENT_ID!,
    scope: "user-read-email user-read-private",
    redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    show_dialog: "true",
  });
  return `${SPOTIFY_AUTH_URL}?${params}`;
}

export async function exchangeCodeForTokens(code: string) {
  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(
        `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
      ).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "authorization_code",
      code,
      redirect_uri: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback`,
    }),
  });
  if (!res.ok) throw new Error("Failed to exchange code for tokens");
  return res.json() as Promise<{
    access_token: string;
    refresh_token: string;
    expires_in: number;
  }>;
}

export async function refreshAccessToken(refreshToken: string) {
  const res = await fetch(SPOTIFY_TOKEN_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Authorization: `Basic ${Buffer.from(
        `${process.env.SPOTIFY_CLIENT_ID}:${process.env.SPOTIFY_CLIENT_SECRET}`
      ).toString("base64")}`,
    },
    body: new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }),
  });
  if (!res.ok) throw new Error("Failed to refresh token");
  return res.json() as Promise<{
    access_token: string;
    expires_in: number;
    refresh_token?: string;
  }>;
}

export async function getSpotifyToken(creatorId: string): Promise<string> {
  const supabase = createServiceClient();
  const { data: creator } = await supabase
    .from("creators")
    .select("access_token, refresh_token, token_expires_at")
    .eq("id", creatorId)
    .single();

  if (!creator) throw new Error("Creator not found");

  // Check if token is expired (with 5 min buffer)
  const expiresAt = new Date(creator.token_expires_at).getTime();
  if (Date.now() < expiresAt - 5 * 60 * 1000) {
    return creator.access_token;
  }

  // Refresh the token
  const tokens = await refreshAccessToken(creator.refresh_token);
  const newExpiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();

  await supabase
    .from("creators")
    .update({
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token || creator.refresh_token,
      token_expires_at: newExpiresAt,
    })
    .eq("id", creatorId);

  return tokens.access_token;
}

export async function getSpotifyProfile(accessToken: string) {
  const res = await fetch(`${SPOTIFY_API_URL}/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Failed to get Spotify profile");
  return res.json() as Promise<{
    id: string;
    display_name: string;
    images: { url: string }[];
  }>;
}

export interface SpotifyTrack {
  id: string;
  name: string;
  artists: { name: string }[];
  album: { images: { url: string; width: number }[] };
  preview_url: string | null;
  uri: string;
}

export async function searchTracks(query: string, accessToken: string) {
  const params = new URLSearchParams({
    q: query,
    type: "track",
    limit: "20",
  });
  const res = await fetch(`${SPOTIFY_API_URL}/search?${params}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error("Failed to search tracks");
  const data = await res.json();
  return data.tracks.items as SpotifyTrack[];
}
