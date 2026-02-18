"use client";

import type { Track, Station } from "@/lib/types";
import { useRadioPlayer } from "@/hooks/useRadioPlayer";
import { NowPlaying } from "./NowPlaying";
import { PlayerProgress } from "./PlayerProgress";

interface RadioPlayerProps {
  station: Station;
  tracks: Track[];
  creatorName: string;
}

export function RadioPlayer({ station, tracks, creatorName }: RadioPlayerProps) {
  const player = useRadioPlayer(tracks, station.no_skip);

  if (tracks.length === 0) {
    return (
      <div className="flex min-h-dvh items-center justify-center px-6 text-center">
        <p className="text-[var(--muted)]">This station has no tracks yet.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--background)]">
      {/* Station header */}
      <div className="px-6 pb-2 pt-safe-top">
        <div className="pt-4 text-center">
          <p className="text-xs tracking-widest text-[var(--muted)] uppercase">
            {creatorName}&apos;s Station
          </p>
          <h1 className="mt-1 text-lg font-bold">{station.title}</h1>
        </div>
      </div>

      {/* Main content */}
      <div className="flex flex-1 flex-col items-center justify-center px-6">
        {player.phase === "idle" ? (
          // Start screen
          <div className="text-center">
            <div className="mb-6 text-6xl">📻</div>
            <p className="mb-8 text-[var(--muted)]">
              {tracks.length} tracks · Hosted by {creatorName}
            </p>
            <button
              onClick={player.play}
              className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-[var(--accent)] text-white shadow-lg transition hover:bg-[var(--accent-hover)] hover:scale-105 active:scale-95"
            >
              <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor">
                <path d="M8 5v14l11-7z" />
              </svg>
            </button>
          </div>
        ) : player.phase === "ended" ? (
          // End screen
          <div className="text-center">
            <div className="mb-4 text-4xl">✨</div>
            <p className="mb-2 text-lg font-semibold">That&apos;s a wrap</p>
            <p className="mb-6 text-sm text-[var(--muted)]">
              Thanks for listening to {creatorName}&apos;s station
            </p>
            <button
              onClick={player.play}
              className="rounded-full bg-[var(--accent)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
            >
              Play again
            </button>
          </div>
        ) : (
          // Now playing
          <NowPlaying
            track={player.currentTrack!}
            phase={player.phase}
            isPlaying={player.isPlaying}
            trackIndex={player.trackIndex}
            totalTracks={player.totalTracks}
          />
        )}
      </div>

      {/* Bottom controls */}
      {player.phase !== "idle" && player.phase !== "ended" && (
        <div className="px-6 pb-safe-bottom">
          <div className="pb-6">
            {/* Progress bar */}
            <PlayerProgress progress={player.progress} duration={player.duration} />

            {/* Controls */}
            <div className="mt-4 flex items-center justify-center gap-8">
              {/* Skip back (disabled in no-skip mode) */}
              {player.canSkip && (
                <button
                  onClick={player.skip}
                  className="text-[var(--muted)] transition hover:text-white"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 18l8.5-6L6 6v12zM16 6v12h2V6h-2z" />
                  </svg>
                </button>
              )}

              {/* Play/Pause */}
              <button
                onClick={player.isPlaying ? player.pause : player.play}
                className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black transition hover:scale-105 active:scale-95"
              >
                {player.isPlaying ? (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
                  </svg>
                ) : (
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                )}
              </button>

              {/* Spacer for symmetry when skip is shown */}
              {player.canSkip && <div className="w-6" />}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="pb-4 text-center">
        <p className="text-xs text-[var(--muted)]/50">
          Made with Personal Radio
        </p>
      </div>
    </div>
  );
}
