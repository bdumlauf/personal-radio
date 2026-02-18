import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { createServiceClient } from "@/lib/supabase-server";

export async function POST(request: NextRequest) {
  const creatorId = await getSession();
  if (!creatorId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const file = formData.get("audio") as File | null;
  const trackId = formData.get("trackId") as string | null;
  const stationId = formData.get("stationId") as string | null;
  const duration = formData.get("duration") as string | null;

  if (!file || !trackId || !stationId) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const supabase = createServiceClient();

  // Verify ownership
  const { data: station } = await supabase
    .from("stations")
    .select("id")
    .eq("id", stationId)
    .eq("creator_id", creatorId)
    .single();

  if (!station) {
    return NextResponse.json({ error: "Station not found" }, { status: 404 });
  }

  const filePath = `${stationId}/${trackId}.webm`;
  const arrayBuffer = await file.arrayBuffer();

  const { error: uploadError } = await supabase.storage
    .from("voice-drops")
    .upload(filePath, arrayBuffer, {
      contentType: "audio/webm",
      upsert: true,
    });

  if (uploadError) {
    return NextResponse.json({ error: uploadError.message }, { status: 500 });
  }

  const { data: publicUrl } = supabase.storage
    .from("voice-drops")
    .getPublicUrl(filePath);

  // Update the track with voice drop URL
  await supabase
    .from("station_tracks")
    .update({
      voice_drop_url: publicUrl.publicUrl,
      voice_drop_duration: duration ? parseFloat(duration) : null,
    })
    .eq("id", trackId)
    .eq("station_id", stationId);

  return NextResponse.json({ url: publicUrl.publicUrl });
}

export async function DELETE(request: NextRequest) {
  const creatorId = await getSession();
  if (!creatorId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { trackId, stationId } = await request.json();

  const supabase = createServiceClient();

  // Verify ownership
  const { data: station } = await supabase
    .from("stations")
    .select("id")
    .eq("id", stationId)
    .eq("creator_id", creatorId)
    .single();

  if (!station) {
    return NextResponse.json({ error: "Station not found" }, { status: 404 });
  }

  const filePath = `${stationId}/${trackId}.webm`;
  await supabase.storage.from("voice-drops").remove([filePath]);

  await supabase
    .from("station_tracks")
    .update({ voice_drop_url: null, voice_drop_duration: null })
    .eq("id", trackId)
    .eq("station_id", stationId);

  return NextResponse.json({ ok: true });
}
