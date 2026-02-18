"use client";

interface PlayerProgressProps {
  progress: number;
  duration: number;
}

export function PlayerProgress({ progress, duration }: PlayerProgressProps) {
  const pct = duration > 0 ? (progress / duration) * 100 : 0;

  const formatTime = (s: number) => {
    if (!s || isNaN(s)) return "0:00";
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div>
      <div className="relative h-1 w-full overflow-hidden rounded-full bg-[var(--border)]">
        <div
          className="absolute left-0 top-0 h-full rounded-full bg-[var(--accent)] transition-[width] duration-200"
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      <div className="mt-1 flex justify-between text-xs text-[var(--muted)]">
        <span>{formatTime(progress)}</span>
        <span>{formatTime(duration)}</span>
      </div>
    </div>
  );
}
