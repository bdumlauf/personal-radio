"use client";

import { useState } from "react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { Track } from "@/lib/types";
import { VoiceRecorder } from "./VoiceRecorder";
import Image from "next/image";

interface TrackItemProps {
  track: Track;
  index: number;
  stationId: string;
  onRemove: () => void;
  onVoiceDropUpdate: (url: string | null, duration: number | null) => void;
}

export function TrackItem({ track, index, stationId, onRemove, onVoiceDropUpdate }: TrackItemProps) {
  const [showRecorder, setShowRecorder] = useState(false);
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: track.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className="rounded-xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="flex items-center gap-3 p-3">
        {/* Drag handle */}
        <button
          {...attributes}
          {...listeners}
          className="cursor-grab touch-none text-[var(--muted)] hover:text-white"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <circle cx="5" cy="3" r="1.5" />
            <circle cx="11" cy="3" r="1.5" />
            <circle cx="5" cy="8" r="1.5" />
            <circle cx="11" cy="8" r="1.5" />
            <circle cx="5" cy="13" r="1.5" />
            <circle cx="11" cy="13" r="1.5" />
          </svg>
        </button>

        {/* Track number */}
        <span className="w-6 text-center text-sm text-[var(--muted)]">{index + 1}</span>

        {/* Album art */}
        {track.album_art_url ? (
          <Image src={track.album_art_url} alt="" width={44} height={44} className="rounded" />
        ) : (
          <div className="h-11 w-11 rounded bg-[var(--border)]" />
        )}

        {/* Track info */}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">{track.track_name}</p>
          <p className="truncate text-xs text-[var(--muted)]">{track.artist_name}</p>
        </div>

        {/* Voice drop indicator */}
        {track.voice_drop_url && (
          <span className="rounded-full bg-[var(--accent)]/20 px-2 py-0.5 text-xs text-[var(--accent)]">
            🎙️ Drop
          </span>
        )}

        {/* Voice drop toggle */}
        <button
          onClick={() => setShowRecorder(!showRecorder)}
          className={`rounded-lg p-2 text-sm transition ${
            showRecorder
              ? "bg-[var(--accent)]/20 text-[var(--accent)]"
              : "text-[var(--muted)] hover:bg-[var(--surface-hover)] hover:text-white"
          }`}
          title="Record voice intro"
        >
          🎙️
        </button>

        {/* Remove */}
        <button
          onClick={onRemove}
          className="rounded-lg p-2 text-[var(--muted)] transition hover:bg-red-500/10 hover:text-red-400"
          title="Remove track"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Voice recorder */}
      {showRecorder && (
        <div className="border-t border-[var(--border)] p-3">
          <VoiceRecorder
            trackId={track.id}
            stationId={stationId}
            existingUrl={track.voice_drop_url}
            onSave={(url, duration) => {
              onVoiceDropUpdate(url, duration);
              setShowRecorder(false);
            }}
            onDelete={() => {
              onVoiceDropUpdate(null, null);
            }}
          />
        </div>
      )}
    </div>
  );
}
