import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase-server";

export async function GET() {
  const creatorId = await getSession();
  if (!creatorId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();
  const { data: station } = await supabase
    .from("stations")
    .select("*")
    .eq("creator_id", creatorId)
    .limit(1)
    .single();

  if (!station) {
    return NextResponse.json({ station: null });
  }

  const { data: tracks } = await supabase
    .from("station_tracks")
    .select("*")
    .eq("station_id", station.id)
    .order("position", { ascending: true });

  return NextResponse.json({ station, tracks: tracks || [] });
}

export async function PUT(request: NextRequest) {
  const creatorId = await getSession();
  if (!creatorId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const supabase = createServiceClient();

  // Get the creator's station
  const { data: station } = await supabase
    .from("stations")
    .select("id")
    .eq("creator_id", creatorId)
    .limit(1)
    .single();

  if (!station) {
    return NextResponse.json({ error: "No station found" }, { status: 404 });
  }

  // Update station metadata
  if (body.title !== undefined || body.slug !== undefined || body.description !== undefined || body.no_skip !== undefined || body.is_published !== undefined) {
    const updates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (body.title !== undefined) updates.title = body.title;
    if (body.slug !== undefined) updates.slug = body.slug;
    if (body.description !== undefined) updates.description = body.description;
    if (body.no_skip !== undefined) updates.no_skip = body.no_skip;
    if (body.is_published !== undefined) updates.is_published = body.is_published;

    const { error } = await supabase
      .from("stations")
      .update(updates)
      .eq("id", station.id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
  }

  // Update tracks if provided
  if (body.tracks) {
    // Delete existing tracks and re-insert with new positions
    await supabase.from("station_tracks").delete().eq("station_id", station.id);

    if (body.tracks.length > 0) {
      const rows = body.tracks.map((t: Record<string, unknown>, i: number) => ({
        station_id: station.id,
        spotify_track_id: t.spotify_track_id,
        track_name: t.track_name,
        artist_name: t.artist_name,
        album_art_url: t.album_art_url,
        preview_url: t.preview_url,
        spotify_uri: t.spotify_uri,
        position: i,
        voice_drop_url: t.voice_drop_url || null,
        voice_drop_duration: t.voice_drop_duration || null,
      }));

      const { error } = await supabase.from("station_tracks").insert(rows);
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 });
      }
    }
  }

  // Return updated station
  const { data: updated } = await supabase
    .from("stations")
    .select("*")
    .eq("id", station.id)
    .single();

  const { data: tracks } = await supabase
    .from("station_tracks")
    .select("*")
    .eq("station_id", station.id)
    .order("position", { ascending: true });

  return NextResponse.json({ station: updated, tracks: tracks || [] });
}
