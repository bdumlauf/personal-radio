"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import type { Track } from "@/lib/types";

type PlaybackPhase = "idle" | "voice_drop" | "song" | "ended";

interface PlayerState {
  phase: PlaybackPhase;
  trackIndex: number;
  isPlaying: boolean;
  progress: number;
  duration: number;
  currentTrack: Track | null;
}

export function useRadioPlayer(tracks: Track[], noSkip: boolean) {
  const [state, setState] = useState<PlayerState>({
    phase: "idle",
    trackIndex: 0,
    isPlaying: false,
    progress: 0,
    duration: 0,
    currentTrack: tracks[0] || null,
  });

  const voiceAudioRef = useRef<HTMLAudioElement | null>(null);
  const songAudioRef = useRef<HTMLAudioElement | null>(null);
  const animFrameRef = useRef<number>(0);

  // Initialize audio elements
  useEffect(() => {
    voiceAudioRef.current = new Audio();
    songAudioRef.current = new Audio();

    return () => {
      voiceAudioRef.current?.pause();
      songAudioRef.current?.pause();
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, []);

  const updateProgress = useCallback(() => {
    const audio =
      state.phase === "voice_drop" ? voiceAudioRef.current : songAudioRef.current;
    if (audio && !audio.paused) {
      setState((prev) => ({
        ...prev,
        progress: audio.currentTime,
        duration: audio.duration || 0,
      }));
      animFrameRef.current = requestAnimationFrame(updateProgress);
    }
  }, [state.phase]);

  const playTrackAtIndex = useCallback(
    (index: number) => {
      if (index >= tracks.length) {
        setState((prev) => ({ ...prev, phase: "ended", isPlaying: false }));
        return;
      }

      const track = tracks[index];
      setState((prev) => ({
        ...prev,
        trackIndex: index,
        currentTrack: track,
        progress: 0,
        duration: 0,
      }));

      // If track has a voice drop, play it first
      if (track.voice_drop_url) {
        const va = voiceAudioRef.current!;
        va.src = track.voice_drop_url;

        va.onended = () => {
          // Voice drop finished, now play the song
          if (track.preview_url) {
            const sa = songAudioRef.current!;
            sa.src = track.preview_url;
            sa.onended = () => playTrackAtIndex(index + 1);
            sa.onplay = () => {
              setState((prev) => ({ ...prev, phase: "song", progress: 0, duration: 0 }));
              animFrameRef.current = requestAnimationFrame(updateProgress);
            };
            sa.play().catch(() => {});
          } else {
            // No preview URL, skip to next track
            playTrackAtIndex(index + 1);
          }
        };

        va.onplay = () => {
          setState((prev) => ({ ...prev, phase: "voice_drop", isPlaying: true }));
          animFrameRef.current = requestAnimationFrame(updateProgress);
        };

        va.play().catch(() => {});
      } else if (track.preview_url) {
        // No voice drop, go straight to song
        const sa = songAudioRef.current!;
        sa.src = track.preview_url;
        sa.onended = () => playTrackAtIndex(index + 1);
        sa.onplay = () => {
          setState((prev) => ({ ...prev, phase: "song", isPlaying: true, progress: 0, duration: 0 }));
          animFrameRef.current = requestAnimationFrame(updateProgress);
        };
        sa.play().catch(() => {});
      } else {
        // No voice drop and no preview, skip
        playTrackAtIndex(index + 1);
      }
    },
    [tracks, updateProgress]
  );

  const play = useCallback(() => {
    if (state.phase === "idle" || state.phase === "ended") {
      playTrackAtIndex(0);
    } else if (state.phase === "voice_drop") {
      voiceAudioRef.current?.play().catch(() => {});
      setState((prev) => ({ ...prev, isPlaying: true }));
      animFrameRef.current = requestAnimationFrame(updateProgress);
    } else if (state.phase === "song") {
      songAudioRef.current?.play().catch(() => {});
      setState((prev) => ({ ...prev, isPlaying: true }));
      animFrameRef.current = requestAnimationFrame(updateProgress);
    }
  }, [state.phase, playTrackAtIndex, updateProgress]);

  const pause = useCallback(() => {
    voiceAudioRef.current?.pause();
    songAudioRef.current?.pause();
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    setState((prev) => ({ ...prev, isPlaying: false }));
  }, []);

  const skip = useCallback(() => {
    if (noSkip) return;
    voiceAudioRef.current?.pause();
    songAudioRef.current?.pause();
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    playTrackAtIndex(state.trackIndex + 1);
  }, [noSkip, state.trackIndex, playTrackAtIndex]);

  return {
    ...state,
    play,
    pause,
    skip,
    canSkip: !noSkip,
    totalTracks: tracks.length,
  };
}
