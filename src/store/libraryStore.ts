import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Playlist, RecentlyPlayedEntry, Track } from '../types';

const RECENT_LIMIT = 50;

interface LibraryState {
  liked: string[];
  recentlyPlayed: RecentlyPlayedEntry[];
  playlists: Playlist[];
  // Per-track snapshot we persist so library views render without re-fetching.
  trackCache: Record<string, Track>;

  toggleLike: (trackId: string) => void;
  pushRecentlyPlayed: (trackId: string) => void;

  createPlaylist: (name: string, description?: string) => Playlist;
  deletePlaylist: (id: string) => void;
  renamePlaylist: (id: string, name: string) => void;
  addTracksToPlaylist: (id: string, trackIds: string[]) => void;
  removeTrackFromPlaylist: (id: string, trackId: string) => void;
  cacheTrack: (track: Track) => void;
}

/** Resolve a list of track IDs to full Track objects using the persisted cache. */
export function resolveCachedTracks(ids: string[], cache: Record<string, Track>): Track[] {
  const out: Track[] = [];
  for (const id of ids) {
    const t = cache[id];
    if (t) out.push(t);
  }
  return out;
}

export const useLibraryStore = create<LibraryState>()(
  persist(
    (set) => ({
      liked: [],
      recentlyPlayed: [],
      playlists: [],
      trackCache: {},

      toggleLike: (trackId) =>
        set((s) => ({
          liked: s.liked.includes(trackId)
            ? s.liked.filter((id) => id !== trackId)
            : [trackId, ...s.liked],
        })),

      pushRecentlyPlayed: (trackId) =>
        set((s) => {
          const filtered = s.recentlyPlayed.filter((e) => e.trackId !== trackId);
          return {
            recentlyPlayed: [{ trackId, playedAt: Date.now() }, ...filtered].slice(0, RECENT_LIMIT),
          };
        }),

      createPlaylist: (name, description) => {
        const playlist: Playlist = {
          id: `pl_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          name: name.trim() || 'New Playlist',
          trackIds: [],
          createdAt: Date.now(),
          description,
        };
        set((s) => ({ playlists: [playlist, ...s.playlists] }));
        return playlist;
      },

      deletePlaylist: (id) =>
        set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) })),

      renamePlaylist: (id, name) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === id ? { ...p, name: name.trim() || p.name } : p,
          ),
        })),

      addTracksToPlaylist: (id, trackIds) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === id
              ? {
                  ...p,
                  trackIds: [
                    ...p.trackIds,
                    ...trackIds.filter((tid) => !p.trackIds.includes(tid)),
                  ],
                }
              : p,
          ),
        })),

      removeTrackFromPlaylist: (id, trackId) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === id ? { ...p, trackIds: p.trackIds.filter((tid) => tid !== trackId) } : p,
          ),
        })),

      cacheTrack: (track) =>
        set((s) => ({ trackCache: { ...s.trackCache, [track.id]: track } })),
    }),
    {
      name: 'music-player:library',
    },
  ),
);