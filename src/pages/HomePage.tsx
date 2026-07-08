import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlaylistCard } from '../components/playlist/PlaylistCard';
import { TrackList } from '../components/track/TrackList';
import { Spinner } from '../components/common/Spinner';
import { useLibraryStore } from '../store/libraryStore';
import { usePlayerStore } from '../store/playerStore';
import {
  STARTER_RECOMMENDATIONS,
  getRelated,
  isApiKeyConfigured,
  searchTracks,
} from '../services/youtube';
import type { Track } from '../types';
import { timeOfDayGreeting } from '../utils/format';
import { rememberTrack } from '../services/trackCache';

interface StarterRec {
  title: string;
  tracks: Track[];
}

export function HomePage() {
  const navigate = useNavigate();
  const cache = useLibraryStore((s) => s.trackCache);
  const liked = useLibraryStore((s) => s.liked);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const playlists = useLibraryStore((s) => s.playlists);

  const current = usePlayerStore((s) => s.current);
  const playList = usePlayerStore((s) => s.playList);

  const [starter, setStarter] = useState<StarterRec[]>([]);
  const [related, setRelated] = useState<Track[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve recently played + liked tracks from the local cache.
  const recentTracks = recentlyPlayed
    .map((e) => cache[e.trackId])
    .filter((t): t is Track => !!t);
  const likedTracks = liked.map((id) => cache[id]).filter((t): t is Track => !!t);

  // Load starter recommendations once. We use allSettled so a single
  // quota/4xx failure on one starter doesn't blank out the whole row —
  // the ones that succeed still render.
  useEffect(() => {
    let cancelled = false;
    if (!isApiKeyConfigured()) {
      setLoading(false);
      setError('Add VITE_YOUTUBE_API_KEY to .env to load recommendations.');
      return;
    }
    (async () => {
      const settled = await Promise.allSettled(
        STARTER_RECOMMENDATIONS.map(async (r) => {
          const tracks = await searchTracks(r.query, 8);
          tracks.forEach(rememberTrack);
          return { title: r.title, tracks };
        }),
      );
      if (cancelled) return;
      const ok = settled
        .filter((r): r is PromiseFulfilledResult<{ title: string; tracks: Track[] }> => r.status === 'fulfilled')
        .map((r) => r.value);
      const failed = settled.find((r) => r.status === 'rejected') as PromiseRejectedResult | undefined;
      if (failed) setError((failed.reason as Error).message);
      if (ok.length > 0) setStarter(ok);
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // Update "More like X" when current track changes.
  useEffect(() => {
    let cancelled = false;
    if (!current) {
      setRelated([]);
      return;
    }
    if (!isApiKeyConfigured()) return;
    getRelated(current.track, 10).then((tracks) => {
      if (cancelled) return;
      tracks.forEach(rememberTrack);
      setRelated(tracks);
    });
    return () => {
      cancelled = true;
    };
  }, [current?.track.id]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="flex flex-col gap-8 px-6 pb-10 page-fade">
      <header>
        <h1 className="text-3xl font-bold">{timeOfDayGreeting()}</h1>
      </header>

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-200 rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {(recentTracks.length > 0 || likedTracks.length > 0) && (
        <section>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
            {likedTracks.length > 0 && (
              <button
                key={`liked-${liked[0]}`}
                type="button"
                className="flex items-center gap-3 bg-bg-elevated hover:bg-bg-high rounded overflow-hidden text-left transition-colors"
                onClick={() =>
                  playList(likedTracks, 0, { id: 'liked', name: 'Liked Songs' })
                }
              >
                {likedTracks[0].thumbnail && (
                  <img src={likedTracks[0].thumbnail} alt="" className="w-16 h-16 object-cover" />
                )}
                <span className="font-bold truncate pr-3">Liked Songs</span>
              </button>
            )}
            {recentTracks.slice(0, 5).map((t) => (
              <button
                key={`r-${t.id}`}
                type="button"
                className="flex items-center gap-3 bg-bg-elevated hover:bg-bg-high rounded overflow-hidden text-left transition-colors"
                onClick={() =>
                  playList(recentTracks, 0, { id: 'recent', name: 'Recently Played' })
                }
              >
                <img src={t.thumbnail} alt="" className="w-16 h-16 object-cover" />
                <span className="font-bold truncate pr-3">{t.title}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Made for you — starter mixes */}
      <section>
        <h2 className="text-2xl font-bold mb-4">Made for you</h2>
        {loading ? (
          <div className="flex items-center gap-2 text-text-secondary">
            <Spinner /> Loading recommendations…
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {starter.map((rec) => (
              <PlaylistCard
                key={rec.title}
                title={rec.title}
                subtitle={`${rec.tracks.length} tracks`}
                tracks={rec.tracks}
                onPlay={() =>
                  rec.tracks.length > 0 &&
                  playList(rec.tracks, 0, { id: `mix-${rec.title}`, name: rec.title })
                }
                onClick={() =>
                  rec.tracks.length > 0 &&
                  navigate('/search?q=' + encodeURIComponent(STARTER_RECOMMENDATIONS.find((s) => s.title === rec.title)!.query))
                }
              />
            ))}
          </div>
        )}
      </section>

      {/* Related to currently playing */}
      {current && related.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4">More like {current.track.title}</h2>
          <TrackList tracks={related.slice(0, 8)} />
        </section>
      )}

      {/* User playlists */}
      {playlists.length > 0 && (
        <section>
          <h2 className="text-2xl font-bold mb-4">Your playlists</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
            {playlists.map((p) => {
              const tracks = p.trackIds
                .map((id) => cache[id])
                .filter((t): t is Track => !!t);
              return (
                <PlaylistCard
                  key={p.id}
                  title={p.name}
                  subtitle={p.description ?? `${p.trackIds.length} tracks`}
                  tracks={tracks}
                  onPlay={() =>
                    tracks.length > 0 &&
                    playList(tracks, 0, { id: p.id, name: p.name })
                  }
                  onClick={() => navigate(`/playlist/${p.id}`)}
                />
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}