"use client";

import { useState } from "react";
import type { Station } from "@/lib/types";

interface StationSettingsProps {
  station: Station;
  trackCount: number;
  saving: boolean;
  onSave: (updates: Record<string, unknown>) => void;
}

export function StationSettings({ station, trackCount, saving, onSave }: StationSettingsProps) {
  const [title, setTitle] = useState(station.title);
  const [slug, setSlug] = useState(station.slug);
  const [noSkip, setNoSkip] = useState(station.no_skip);
  const [copied, setCopied] = useState(false);

  const appUrl = typeof window !== "undefined" ? window.location.origin : "";
  const shareUrl = `${appUrl}/${station.slug}`;

  const handlePublish = () => {
    onSave({
      title,
      slug,
      no_skip: noSkip,
      is_published: !station.is_published,
    });
  };

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const slugify = (text: string) =>
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  return (
    <div className="mb-8 space-y-4 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4">
      {/* Title */}
      <div>
        <label className="mb-1 block text-xs text-[var(--muted)]">Station Name</label>
        <input
          type="text"
          value={title}
          onChange={(e) => {
            setTitle(e.target.value);
            setSlug(slugify(e.target.value));
          }}
          onBlur={() => onSave({ title, slug })}
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none transition focus:border-[var(--accent)]"
          placeholder="My Radio Show"
        />
      </div>

      {/* Slug */}
      <div>
        <label className="mb-1 block text-xs text-[var(--muted)]">Link</label>
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--muted)]">{appUrl}/</span>
          <input
            type="text"
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            onBlur={() => onSave({ slug })}
            className="flex-1 rounded-lg border border-[var(--border)] bg-[var(--background)] px-3 py-2 text-sm outline-none transition focus:border-[var(--accent)]"
          />
        </div>
      </div>

      {/* No skip toggle */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium">No-skip mode</p>
          <p className="text-xs text-[var(--muted)]">Listeners can&apos;t skip tracks — real radio</p>
        </div>
        <button
          onClick={() => {
            const newVal = !noSkip;
            setNoSkip(newVal);
            onSave({ no_skip: newVal });
          }}
          className={`relative h-6 w-11 rounded-full transition ${
            noSkip ? "bg-[var(--accent)]" : "bg-[var(--border)]"
          }`}
        >
          <span
            className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${
              noSkip ? "left-5.5" : "left-0.5"
            }`}
          />
        </button>
      </div>

      {/* Publish / Share */}
      <div className="flex items-center gap-3 pt-2">
        <button
          onClick={handlePublish}
          disabled={saving || trackCount === 0}
          className={`rounded-full px-6 py-2 text-sm font-semibold transition disabled:opacity-50 ${
            station.is_published
              ? "bg-[var(--border)] text-[var(--muted)] hover:bg-[var(--surface-hover)]"
              : "bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]"
          }`}
        >
          {saving ? "Saving..." : station.is_published ? "Unpublish" : "Publish Station"}
        </button>

        {station.is_published && (
          <button
            onClick={handleCopy}
            className="rounded-full border border-[var(--border)] px-4 py-2 text-sm transition hover:bg-[var(--surface-hover)]"
          >
            {copied ? "Copied!" : "Copy link"}
          </button>
        )}
      </div>
    </div>
  );
}
