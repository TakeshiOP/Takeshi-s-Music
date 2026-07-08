import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Track } from '../types';

export interface QueuedTrack {
  track: Track;
  // Where this came from ("playlist:<id>", "mix:<name>", etc.) — used to
  // show "from <name>" in the player bar.
  context?: string;
  contextName?: string;
}

export interface PlayerState {
  current: QueuedTrack | null;
  queue: QueuedTrack[];
  // Index into `queue` of the currently playing item. -1 means a one-off
  // play that isn't part of an explicit queue (shouldn't normally happen,
  // but kept for safety).
  queueIndex: number;
  isPlaying: boolean;
  // Position/duration are mirrored from the iframe; the YouTubePlayer
  // component writes them via setPosition/setDuration on its ticker.
  position: number;
  duration: number;
  volume: number;
  muted: boolean;
  shuffle: boolean;
  repeat: 'off' | 'all' | 'one';

  playTrack: (track: Track, context?: { id: string; name: string }) => void;
  playList: (tracks: Track[], startIndex: number, context?: { id: string; name: string }) => void;
  addToQueue: (track: Track) => void;
  next: () => void;
  previous: () => void;
  togglePlay: () => void;
  setIsPlaying: (playing: boolean) => void;
  seek: (seconds: number) => void;
  setPosition: (seconds: number) => void;
  setDuration: (seconds: number) => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
}

export const usePlayerStore = create<PlayerState>()(
  persist(
    (set, get) => ({
      current: null,
      queue: [],
      queueIndex: -1,
      isPlaying: false,
      position: 0,
      duration: 0,
      // Default 80/100 — gives headroom before the user hits 100%, matches
      // what most users land on after Spotify-style "calibration".
      volume: 80,
      muted: false,
      shuffle: false,
      repeat: 'off',

      playTrack: (track, context) => {
        const item: QueuedTrack = context
          ? { track, context: context.id, contextName: context.name }
          : { track };
        set({
          current: item,
          queue: [item],
          queueIndex: 0,
          isPlaying: true,
          position: 0,
          duration: 0,
        });
      },

      playList: (tracks, startIndex, context) => {
        if (tracks.length === 0) return;
        const items: QueuedTrack[] = tracks.map((t) =>
          context ? { track: t, context: context.id, contextName: context.name } : { track: t },
        );
        set({
          queue: items,
          queueIndex: Math.max(0, Math.min(startIndex, items.length - 1)),
          current: items[Math.max(0, Math.min(startIndex, items.length - 1))],
          isPlaying: true,
          position: 0,
          duration: 0,
        });
      },

      addToQueue: (track) => {
        set((s) => ({ queue: [...s.queue, { track }] }));
      },

      next: () => {
        const { queue, queueIndex, repeat, shuffle } = get();
        if (queue.length === 0) return;
        let nextIdx = queueIndex + 1;
        if (shuffle) {
          if (queue.length > 1) {
            do {
              nextIdx = Math.floor(Math.random() * queue.length);
            } while (nextIdx === queueIndex);
          }
        } else if (nextIdx >= queue.length) {
          if (repeat === 'all') nextIdx = 0;
          else {
            set({ isPlaying: false, position: 0 });
            return;
          }
        }
        set({
          current: queue[nextIdx],
          queueIndex: nextIdx,
          position: 0,
          duration: 0,
          isPlaying: true,
        });
      },

      previous: () => {
        const { queue, queueIndex, position, repeat } = get();
        // Spotify-style: tap-back-within-3s rewinds, otherwise restart current.
        if (position > 3) {
          set({ position: 0 });
          return;
        }
        if (queue.length === 0) return;
        let prevIdx = queueIndex - 1;
        if (prevIdx < 0) {
          prevIdx = repeat === 'all' ? queue.length - 1 : 0;
        }
        set({
          current: queue[prevIdx],
          queueIndex: prevIdx,
          position: 0,
          duration: 0,
          isPlaying: true,
        });
      },

      togglePlay: () => set((s) => ({ isPlaying: !s.isPlaying })),
      setIsPlaying: (playing) => set({ isPlaying: playing }),
      seek: (seconds) => set({ position: seconds }),
      setPosition: (seconds) => set({ position: seconds }),
      setDuration: (seconds) => set({ duration: seconds }),

      setVolume: (v) => set({ volume: Math.max(0, Math.min(100, v)), muted: v === 0 }),
      toggleMute: () => set((s) => ({ muted: !s.muted })),
      toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
      cycleRepeat: () =>
        set((s) => ({
          repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off',
        })),
    }),
    {
      name: 'music-player:player',
      partialize: (s) => ({
        queue: s.queue,
        queueIndex: s.queueIndex,
        volume: s.volume,
        muted: s.muted,
        shuffle: s.shuffle,
        repeat: s.repeat,
      }),
    },
  ),
);