import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getSpotifyToken, searchTracks } from "@/lib/spotify";

export async function GET(request: NextRequest) {
  const creatorId = await getSession();
  if (!creatorId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = request.nextUrl.searchParams.get("q");
  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  try {
    const token = await getSpotifyToken(creatorId);
    const tracks = await searchTracks(query, token);
    return NextResponse.json({
      tracks: tracks.map((t) => ({
        spotify_track_id: t.id,
        track_name: t.name,
        artist_name: t.artists.map((a) => a.name).join(", "),
        album_art_url: t.album.images[0]?.url || null,
        preview_url: t.preview_url,
        spotify_uri: t.uri,
      })),
    });
  } catch {
    return NextResponse.json({ error: "Search failed" }, { status: 500 });
  }
}
