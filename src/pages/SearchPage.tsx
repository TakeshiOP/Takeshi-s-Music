import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Spinner } from '../components/common/Spinner';
import { TrackList } from '../components/track/TrackList';
import { searchTracks, isApiKeyConfigured } from '../services/youtube';
import type { Track } from '../types';
import { rememberTrack } from '../services/trackCache';

export function SearchPage() {
  const [params] = useSearchParams();
  const q = params.get('q') ?? '';
  const [tracks, setTracks] = useState<Track[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!q) {
      setTracks([]);
      return;
    }
    if (!isApiKeyConfigured()) {
      setError('Add VITE_YOUTUBE_API_KEY to .env to enable search.');
      return;
    }
    setLoading(true);
    setError(null);
    searchTracks(q, 24)
      .then((res) => {
        if (cancelled) return;
        res.forEach(rememberTrack);
        setTracks(res);
      })
      .catch((e) => {
        if (cancelled) return;
        setError((e as Error).message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [q]);

  return (
    <div className="flex flex-col gap-4 px-6 pb-10 page-fade">
      <header>
        <h1 className="text-3xl font-bold">{q ? `Results for "${q}"` : 'Search'}</h1>
        {!q && (
          <p className="text-text-secondary mt-2">
            Type a song, artist, or album in the search bar above and press Enter.
          </p>
        )}
      </header>

      {loading && (
        <div className="flex items-center gap-2 text-text-secondary">
          <Spinner /> Searching…
        </div>
      )}

      {error && (
        <div className="bg-red-900/30 border border-red-700 text-red-200 rounded-md px-4 py-3 text-sm">
          {error}
        </div>
      )}

      {!loading && !error && q && tracks.length === 0 && (
        <p className="text-text-muted">No results found.</p>
      )}

      {tracks.length > 0 && <TrackList tracks={tracks} />}
    </div>
  );
}