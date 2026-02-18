"use client";

import { useState, useEffect, useCallback } from "react";
import type { Station, Track } from "@/lib/types";
import { TrackSearch } from "@/components/studio/TrackSearch";
import { TrackList } from "@/components/studio/TrackList";
import { StationSettings } from "@/components/studio/StationSettings";

export default function StudioPage() {
  const [station, setStation] = useState<Station | null>(null);
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creator, setCreator] = useState<{ display_name: string; avatar_url: string | null } | null>(null);

  const fetchStation = useCallback(async () => {
    const res = await fetch("/api/stations");
    if (res.ok) {
      const data = await res.json();
      setStation(data.station);
      setTracks(data.tracks || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchStation();
    fetch("/api/auth/session")
      .then((r) => r.json())
      .then((d) => setCreator(d.creator));
  }, [fetchStation]);

  const save = useCallback(
    async (updates: Record<string, unknown>) => {
      setSaving(true);
      const res = await fetch("/api/stations", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (res.ok) {
        const data = await res.json();
        setStation(data.station);
        setTracks(data.tracks || []);
      }
      setSaving(false);
    },
    []
  );

  const addTrack = useCallback(
    (result: { spotify_track_id: string; track_name: string; artist_name: string; album_art_url: string | null; preview_url: string | null; spotify_uri: string }) => {
      const newTracks = [
        ...tracks,
        {
          ...result,
          id: `temp-${Date.now()}`,
          station_id: station?.id || "",
          position: tracks.length,
          voice_drop_url: null,
          voice_drop_duration: null,
          created_at: new Date().toISOString(),
        },
      ];
      setTracks(newTracks);
      save({ tracks: newTracks });
    },
    [tracks, station, save]
  );

  const removeTrack = useCallback(
    (index: number) => {
      const newTracks = tracks.filter((_, i) => i !== index).map((t, i) => ({ ...t, position: i }));
      setTracks(newTracks);
      save({ tracks: newTracks });
    },
    [tracks, save]
  );

  const reorderTracks = useCallback(
    (newTracks: Track[]) => {
      const reordered = newTracks.map((t, i) => ({ ...t, position: i }));
      setTracks(reordered);
      save({ tracks: reordered });
    },
    [save]
  );

  const updateTrackVoiceDrop = useCallback(
    (trackIndex: number, voiceDropUrl: string | null, duration: number | null) => {
      const newTracks = tracks.map((t, i) =>
        i === trackIndex ? { ...t, voice_drop_url: voiceDropUrl, voice_drop_duration: duration } : t
      );
      setTracks(newTracks);
    },
    [tracks]
  );

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/";
  };

  if (loading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--muted)] border-t-[var(--accent)]" />
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-dvh max-w-2xl px-4 pb-24 pt-6">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📻</span>
          <h1 className="text-xl font-bold">Your Station</h1>
        </div>
        <div className="flex items-center gap-3">
          {creator && (
            <span className="text-sm text-[var(--muted)]">{creator.display_name}</span>
          )}
          <button
            onClick={handleLogout}
            className="rounded-lg px-3 py-1.5 text-sm text-[var(--muted)] transition hover:bg-[var(--surface)] hover:text-white"
          >
            Sign out
          </button>
        </div>
      </div>

      {station && (
        <>
          {/* Station Settings */}
          <StationSettings
            station={station}
            trackCount={tracks.length}
            saving={saving}
            onSave={save}
          />

          {/* Track Search */}
          <div className="mb-6">
            <TrackSearch onAdd={addTrack} />
          </div>

          {/* Track List */}
          <TrackList
            tracks={tracks}
            stationId={station.id}
            onReorder={reorderTracks}
            onRemove={removeTrack}
            onVoiceDropUpdate={updateTrackVoiceDrop}
          />

          {tracks.length === 0 && (
            <div className="mt-12 text-center text-[var(--muted)]">
              <p className="text-lg">No tracks yet</p>
              <p className="mt-1 text-sm">Search for songs above to start building your station.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
