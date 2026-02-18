import { NextRequest, NextResponse } from "next/server";
import { exchangeCodeForTokens, getSpotifyProfile } from "@/lib/spotify";
import { createServiceClient } from "@/lib/supabase-server";
import { setSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const code = request.nextUrl.searchParams.get("code");
  const error = request.nextUrl.searchParams.get("error");

  if (error || !code) {
    return NextResponse.redirect(new URL("/?error=auth_failed", request.url));
  }

  try {
    const tokens = await exchangeCodeForTokens(code);
    const profile = await getSpotifyProfile(tokens.access_token);
    const supabase = createServiceClient();

    const expiresAt = new Date(Date.now() + tokens.expires_in * 1000).toISOString();
    const avatarUrl = profile.images?.[0]?.url || null;

    // Upsert creator
    const { data: creator, error: dbError } = await supabase
      .from("creators")
      .upsert(
        {
          spotify_id: profile.id,
          display_name: profile.display_name || "DJ",
          avatar_url: avatarUrl,
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          token_expires_at: expiresAt,
        },
        { onConflict: "spotify_id" }
      )
      .select("id")
      .single();

    if (dbError || !creator) {
      console.error("DB error:", dbError);
      return NextResponse.redirect(new URL("/?error=db_error", request.url));
    }

    // Create default station if creator doesn't have one
    const { data: existing } = await supabase
      .from("stations")
      .select("id")
      .eq("creator_id", creator.id)
      .limit(1)
      .single();

    if (!existing) {
      const slug = `station-${Date.now().toString(36)}`;
      await supabase.from("stations").insert({
        creator_id: creator.id,
        title: "My Station",
        slug,
      });
    }

    await setSession(creator.id);
    return NextResponse.redirect(new URL("/studio", request.url));
  } catch (err) {
    console.error("Auth callback error:", err);
    return NextResponse.redirect(new URL("/?error=auth_failed", request.url));
  }
}
