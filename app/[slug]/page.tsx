import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { createServiceClient } from "@/lib/supabase-server";
import { RadioPlayer } from "@/components/player/RadioPlayer";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function getStationData(slug: string) {
  const supabase = createServiceClient();

  const { data: station } = await supabase
    .from("stations")
    .select("*, creators(display_name, avatar_url)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!station) return null;

  const { data: tracks } = await supabase
    .from("station_tracks")
    .select("*")
    .eq("station_id", station.id)
    .order("position", { ascending: true });

  return { station, tracks: tracks || [] };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const data = await getStationData(slug);

  if (!data) {
    return { title: "Station not found" };
  }

  const { station } = data;
  const creatorName = (station.creators as { display_name: string })?.display_name || "Someone";
  const trackCount = data.tracks.length;
  const firstArt = data.tracks[0]?.album_art_url;

  return {
    title: `${station.title} — Personal Radio`,
    description: `A radio show by ${creatorName}. ${trackCount} tracks.`,
    openGraph: {
      title: `${station.title} — Personal Radio`,
      description: `A radio show by ${creatorName}. ${trackCount} tracks. Tap to listen.`,
      type: "music.playlist",
      images: firstArt ? [{ url: firstArt, width: 640, height: 640 }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${station.title} — Personal Radio`,
      description: `A radio show by ${creatorName}. ${trackCount} tracks.`,
    },
  };
}

export default async function PlayerPage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getStationData(slug);

  if (!data) notFound();

  const creatorName = (data.station.creators as { display_name: string })?.display_name || "Someone";

  return (
    <RadioPlayer
      station={data.station}
      tracks={data.tracks}
      creatorName={creatorName}
    />
  );
}
