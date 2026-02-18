"use client";

import { useState, useRef, useEffect } from "react";
import type { SearchResult } from "@/lib/types";
import Image from "next/image";

interface TrackSearchProps {
  onAdd: (track: SearchResult) => void;
}

export function TrackSearch({ onAdd }: TrackSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const search = (q: string) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (!q.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    debounceRef.current = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/spotify/search?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.tracks);
          setOpen(true);
        }
      } finally {
        setSearching(false);
      }
    }, 300);
  };

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <svg
          className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--muted)]"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          viewBox="0 0 24 24"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.35-4.35" />
        </svg>
        <input
          type="text"
          placeholder="Search for songs..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            search(e.target.value);
          }}
          onFocus={() => results.length > 0 && setOpen(true)}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] py-3 pl-10 pr-4 text-sm outline-none transition focus:border-[var(--accent)]"
        />
        {searching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-[var(--muted)] border-t-[var(--accent)]" />
          </div>
        )}
      </div>

      {open && results.length > 0 && (
        <div className="absolute z-50 mt-2 max-h-80 w-full overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface)] shadow-xl">
          {results.map((track) => (
            <button
              key={track.spotify_track_id}
              onClick={() => {
                onAdd(track);
                setQuery("");
                setResults([]);
                setOpen(false);
              }}
              className="flex w-full items-center gap-3 px-3 py-2.5 text-left transition hover:bg-[var(--surface-hover)]"
            >
              {track.album_art_url ? (
                <Image
                  src={track.album_art_url}
                  alt=""
                  width={40}
                  height={40}
                  className="rounded"
                />
              ) : (
                <div className="h-10 w-10 rounded bg-[var(--border)]" />
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{track.track_name}</p>
                <p className="truncate text-xs text-[var(--muted)]">{track.artist_name}</p>
              </div>
              {!track.preview_url && (
                <span className="shrink-0 text-xs text-yellow-500">No preview</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
