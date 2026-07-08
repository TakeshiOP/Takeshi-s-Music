// Thin wrapper around YouTube Data API v3 (search + video metadata).
// All network errors are thrown so callers can render friendly messages.

import type { Track, YTSearchResponse, YTVideoItem } from '../types';

const API_KEY = import.meta.env.VITE_YOUTUBE_API_KEY as string | undefined;
const BASE = 'https://www.googleapis.com/youtube/v3';

export function isApiKeyConfigured(): boolean {
  return !!API_KEY;
}

function assertKey(): string {
  if (!API_KEY) {
    throw new Error('Missing VITE_YOUTUBE_API_KEY in .env');
  }
  return API_KEY;
}

export function parseISODuration(iso: string | undefined): number {
  if (!iso) return 0;
  const m = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(iso);
  if (!m) return 0;
  const [, h, mm, s] = m;
  return (Number(h) || 0) * 3600 + (Number(mm) || 0) * 60 + (Number(s) || 0);
}

function pickThumb(item: YTSearchResponse['items'][number]): string {
  return (
    item.snippet.thumbnails.high?.url ||
    item.snippet.thumbnails.medium?.url ||
    item.snippet.thumbnails.default?.url ||
    ''
  );
}

function toTrackBasic(item: YTSearchResponse['items'][number]): Track | null {
  const id = item.id.videoId;
  if (!id) return null;
  return {
    id,
    title: item.snippet.title,
    artist: item.snippet.channelTitle,
    thumbnail: pickThumb(item),
    duration: 0,
  };
}

/** Fetch durations for a batch of video IDs in one API call. */
export async function fillDurations(tracks: Track[]): Promise<Track[]> {
  if (tracks.length === 0) return tracks;
  const key = assertKey();
  const ids = tracks.map((t) => t.id).join(',');
  const url = `${BASE}/videos?part=contentDetails&id=${ids}&key=${key}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`videos.list failed: ${res.status}`);
  const data: { items: YTVideoItem[] } = await res.json();
  const durById = new Map<string, number>();
  for (const v of data.items) {
    durById.set(v.id, parseISODuration(v.contentDetails.duration));
  }
  return tracks.map((t) => ({ ...t, duration: durById.get(t.id) ?? 0 }));
}

/**
 * Local cache for search results. The Data API free tier is 10k units/day and
 * `search.list` costs 100 units — opening the home page fires 8 searches, so
 * the budget disappears in a sitting if we never reuse results. We cache
 * identical queries for 24h in localStorage. Cached entries are skipped when
 * the caller passes `{ skipCache: true }`.
 */
const CACHE_KEY = 'music-player:youtube-search-cache';
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;

interface CacheEnvelope {
  v: 1;
  entries: Record<string, { at: number; tracks: Track[] }>;
}

function loadCache(): CacheEnvelope {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return { v: 1, entries: {} };
    const parsed = JSON.parse(raw) as CacheEnvelope;
    if (parsed.v !== 1 || typeof parsed.entries !== 'object') {
      return { v: 1, entries: {} };
    }
    return parsed;
  } catch {
    return { v: 1, entries: {} };
  }
}

function saveCache(env: CacheEnvelope): void {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(env));
  } catch {
    // localStorage full or unavailable — fall through silently. The cache is
    // a perf optimization, not a correctness requirement.
  }
}

function cacheKey(query: string, limit: number): string {
  return `${query.trim().toLowerCase()}|${limit}`;
}

interface SearchOptions {
  /** Bypass the cache and always hit the network. */
  skipCache?: boolean;
}

/** Run a search query and return up to `limit` music tracks with durations. */
export async function searchTracks(
  query: string,
  limit = 20,
  opts: SearchOptions = {},
): Promise<Track[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  if (!opts.skipCache) {
    const env = loadCache();
    const hit = env.entries[cacheKey(trimmed, limit)];
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) {
      return hit.tracks;
    }
  }

  const key = assertKey();
  const params = new URLSearchParams({
    part: 'snippet',
    type: 'video',
    videoCategoryId: '10', // Music
    maxResults: String(Math.min(limit, 50)),
    q: trimmed,
    key,
  });
  const url = `${BASE}/search?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`Search failed: ${res.status} ${body.slice(0, 200)}`);
  }
  const data: YTSearchResponse = await res.json();
  const tracks = data.items.map(toTrackBasic).filter((t): t is Track => !!t);
  const filled = await fillDurations(tracks);

  if (!opts.skipCache) {
    const env = loadCache();
    env.entries[cacheKey(trimmed, limit)] = { at: Date.now(), tracks: filled };
    saveCache(env);
  }
  return filled;
}

// YouTube doesn't expose a related-videos endpoint to the Data API, so we
// approximate by re-running a search seeded with the source track's metadata.
export async function getRelated(seed: Track, limit = 12): Promise<Track[]> {
  const query = `${seed.artist} ${seed.title} mix`;
  try {
    const results = await searchTracks(query, limit + 4);
    return results.filter((t) => t.id !== seed.id).slice(0, limit);
  } catch {
    return [];
  }
}

/** Pre-curated starter recommendations shown on Home when there's no history. */
export const STARTER_RECOMMENDATIONS: { title: string; query: string }[] = [
  { title: 'Top Hits', query: 'top hits 2025' },
  { title: 'Chill Vibes', query: 'chill lofi beats' },
  { title: 'Workout Energy', query: 'workout motivation music' },
  { title: 'Focus & Study', query: 'deep focus study music' },
  { title: '80s Throwback', query: '80s greatest hits' },
  { title: '90s Throwback', query: '90s hip hop rnb' },
  { title: 'Indie Mix', query: 'indie rock playlist' },
  { title: 'Jazz Lounge', query: 'smooth jazz instrumental' },
];

export const STARTER_QUERY_BY_TITLE: Record<string, string> = Object.fromEntries(
  STARTER_RECOMMENDATIONS.map((r) => [r.title, r.query]),
);