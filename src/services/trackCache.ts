import type { Track } from '../types';
import { useLibraryStore } from '../store/libraryStore';

/**
 * Push a Track into the persisted track cache. Used by pages that already
 * have a Track in hand (search results, related rows) and want it available
 * later from the library view without re-fetching from YouTube.
 */
export function rememberTrack(track: Track): void {
  useLibraryStore.getState().cacheTrack(track);
}