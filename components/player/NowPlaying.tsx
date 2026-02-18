"use client";

import type { Track } from "@/lib/types";
import Image from "next/image";

interface NowPlayingProps {
  track: Track;
  phase: "voice_drop" | "song";
  isPlaying: boolean;
  trackIndex: number;
  totalTracks: number;
}

export function NowPlaying({ track, phase, isPlaying, trackIndex, totalTracks }: NowPlayingProps) {
  return (
    <div className="flex w-full max-w-sm flex-col items-center text-center">
      {/* Album art */}
      <div className="relative mb-8 aspect-square w-full max-w-[280px] overflow-hidden rounded-2xl shadow-2xl">
        {track.album_art_url ? (
          <Image
            src={track.album_art_url}
            alt={track.track_name}
            fill
            className={`object-cover transition-all duration-500 ${
              phase === "voice_drop" ? "scale-105 blur-sm brightness-50" : ""
            }`}
            sizes="280px"
            priority
          />
        ) : (
          <div className="h-full w-full bg-gradient-to-br from-[var(--accent)] to-purple-600" />
        )}

        {/* Voice drop overlay */}
        {phase === "voice_drop" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className={`text-4xl ${isPlaying ? "animate-pulse-record" : ""}`}>🎙️</div>
            <p className="mt-2 text-sm font-medium text-white/90">DJ is talking...</p>
          </div>
        )}
      </div>

      {/* Track info */}
      <h2 className="mb-1 text-lg font-bold leading-tight">{track.track_name}</h2>
      <p className="text-sm text-[var(--muted)]">{track.artist_name}</p>

      {/* Track counter */}
      <p className="mt-3 text-xs text-[var(--muted)]">
        Track {trackIndex + 1} of {totalTracks}
      </p>

      {/* Spotify link */}
      {track.spotify_uri && (
        <a
          href={track.spotify_uri}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#1DB954]/10 px-3 py-1 text-xs text-[#1DB954] transition hover:bg-[#1DB954]/20"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
            <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z" />
          </svg>
          Listen on Spotify
        </a>
      )}
    </div>
  );
}
