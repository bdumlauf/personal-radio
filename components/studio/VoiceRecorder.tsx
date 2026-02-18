"use client";

import { useState, useRef, useCallback } from "react";

interface VoiceRecorderProps {
  trackId: string;
  stationId: string;
  existingUrl: string | null;
  onSave: (url: string, duration: number) => void;
  onDelete: () => void;
}

export function VoiceRecorder({ trackId, stationId, existingUrl, onSave, onDelete }: VoiceRecorderProps) {
  const [recording, setRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<Blob | null>(null);
  const [recordedUrl, setRecordedUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [elapsed, setElapsed] = useState(0);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const startTimeRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setInterval>>(undefined);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
          ? "audio/webm;codecs=opus"
          : "audio/webm",
      });

      chunksRef.current = [];
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(blob);
        const dur = (Date.now() - startTimeRef.current) / 1000;
        setRecordedBlob(blob);
        setRecordedUrl(url);
        setDuration(dur);
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) clearInterval(timerRef.current);
      };

      startTimeRef.current = Date.now();
      setElapsed(0);
      timerRef.current = setInterval(() => {
        setElapsed((Date.now() - startTimeRef.current) / 1000);
      }, 100);

      mediaRecorder.start(250);
      setRecording(true);
      setRecordedBlob(null);
      setRecordedUrl(null);
    } catch {
      alert("Could not access microphone. Please allow microphone access.");
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && recording) {
      mediaRecorderRef.current.stop();
      setRecording(false);
    }
  }, [recording]);

  const upload = useCallback(async () => {
    if (!recordedBlob) return;
    setUploading(true);

    const formData = new FormData();
    formData.append("audio", recordedBlob, "voice-drop.webm");
    formData.append("trackId", trackId);
    formData.append("stationId", stationId);
    formData.append("duration", duration.toString());

    try {
      const res = await fetch("/api/voice-drops/upload", { method: "POST", body: formData });
      if (res.ok) {
        const data = await res.json();
        onSave(data.url, duration);
      }
    } finally {
      setUploading(false);
    }
  }, [recordedBlob, trackId, stationId, duration, onSave]);

  const handleDelete = useCallback(async () => {
    setDeleting(true);
    try {
      await fetch("/api/voice-drops/upload", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ trackId, stationId }),
      });
      onDelete();
    } finally {
      setDeleting(false);
    }
  }, [trackId, stationId, onDelete]);

  const formatTime = (s: number) => {
    const mins = Math.floor(s / 60);
    const secs = Math.floor(s % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="space-y-3">
      {/* Existing voice drop */}
      {existingUrl && !recordedUrl && (
        <div className="flex items-center gap-3">
          <audio src={existingUrl} controls className="h-8 flex-1" />
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg px-3 py-1.5 text-xs text-red-400 transition hover:bg-red-500/10 disabled:opacity-50"
          >
            {deleting ? "Removing..." : "Remove"}
          </button>
        </div>
      )}

      {/* Recording controls */}
      {!recordedUrl && (
        <div className="flex items-center gap-3">
          {recording ? (
            <>
              <button
                onClick={stopRecording}
                className="flex items-center gap-2 rounded-lg bg-red-500/20 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/30"
              >
                <span className="h-2 w-2 animate-pulse-record rounded-full bg-red-500" />
                Stop ({formatTime(elapsed)})
              </button>
              <span className="text-xs text-[var(--muted)]">Recording...</span>
            </>
          ) : (
            <button
              onClick={startRecording}
              className="flex items-center gap-2 rounded-lg bg-[var(--accent)]/20 px-4 py-2 text-sm font-medium text-[var(--accent)] transition hover:bg-[var(--accent)]/30"
            >
              <span className="text-base">🎙️</span>
              {existingUrl ? "Re-record" : "Record voice drop"}
            </button>
          )}
        </div>
      )}

      {/* Preview recorded audio */}
      {recordedUrl && (
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <audio src={recordedUrl} controls className="h-8 flex-1" />
            <span className="text-xs text-[var(--muted)]">{formatTime(duration)}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={upload}
              disabled={uploading}
              className="rounded-lg bg-[var(--accent)] px-4 py-1.5 text-sm font-medium text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              {uploading ? "Saving..." : "Save"}
            </button>
            <button
              onClick={() => {
                setRecordedBlob(null);
                setRecordedUrl(null);
              }}
              className="rounded-lg px-4 py-1.5 text-sm text-[var(--muted)] transition hover:bg-[var(--surface-hover)]"
            >
              Discard
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
