import { useNavigate, useSearchParams } from 'react-router-dom';
import { Heart, ListMusic, Music2 } from 'lucide-react';
import { TrackList } from '../components/track/TrackList';
import { PlaylistCard } from '../components/playlist/PlaylistCard';
import { resolveCachedTracks, useLibraryStore } from '../store/libraryStore';
import { usePlayerStore } from '../store/playerStore';

type Tab = 'playlists' | 'liked' | 'recent';
const TAB_KEYS = ['playlists', 'liked', 'recent'] as const;
const TABS: { key: Tab; label: string; icon: typeof ListMusic }[] = [
  { key: 'playlists', label: 'Playlists', icon: ListMusic },
  { key: 'liked', label: 'Liked Songs', icon: Heart },
  { key: 'recent', label: 'Recently Played', icon: Music2 },
];

function parseTab(raw: string | null): Tab {
  return raw && (TAB_KEYS as readonly string[]).includes(raw) ? (raw as Tab) : 'playlists';
}

interface Props {
  onCreatePlaylist: () => void;
}

export function LibraryPage({ onCreatePlaylist }: Props) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const tab = parseTab(params.get('tab'));

  const playlists = useLibraryStore((s) => s.playlists);
  const liked = useLibraryStore((s) => s.liked);
  const recentlyPlayed = useLibraryStore((s) => s.recentlyPlayed);
  const cache = useLibraryStore((s) => s.trackCache);

  const playList = usePlayerStore((s) => s.playList);

  const likedTracks = resolveCachedTracks(liked, cache);
  const recentTracks = resolveCachedTracks(
    recentlyPlayed.map((e) => e.trackId),
    cache,
  );

  return (
    <div className="flex flex-col gap-6 px-6 pb-10 page-fade">
      <header className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Your Library</h1>
        {tab === 'playlists' && (
          <button type="button" className="btn btn-primary" onClick={onCreatePlaylist}>
            + New playlist
          </button>
        )}
      </header>

      <nav className="flex gap-2 border-b border-bg-high">
        {TABS.map((t) => {
          const IconCmp = t.icon;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setParams({ tab: t.key })}
              className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold transition-colors border-b-2 ${
                tab === t.key
                  ? 'border-accent text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary'
              }`}
            >
              <IconCmp size={18} /> {t.label}
            </button>
          );
        })}
      </nav>

      {tab === 'playlists' && (
        <section>
          {playlists.length === 0 ? (
            <p className="text-text-muted">No playlists yet. Click "New playlist" above.</p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
              {playlists.map((p) => {
                const tracks = resolveCachedTracks(p.trackIds, cache);
                return (
                  <PlaylistCard
                    key={p.id}
                    title={p.name}
                    subtitle={`${p.trackIds.length} tracks`}
                    tracks={tracks}
                    onPlay={() => tracks.length > 0 && playList(tracks, 0, { id: p.id, name: p.name })}
                    onClick={() => navigate(`/playlist/${p.id}`)}
                  />
                );
              })}
            </div>
          )}
        </section>
      )}

      {tab === 'liked' && (
        <section>
          <p className="text-text-secondary text-sm mb-3">
            {likedTracks.length} liked {likedTracks.length === 1 ? 'song' : 'songs'}
          </p>
          <TrackList tracks={likedTracks} />
        </section>
      )}

      {tab === 'recent' && (
        <section>
          <p className="text-text-secondary text-sm mb-3">
            {recentTracks.length} recently played
          </p>
          <TrackList tracks={recentTracks} />
        </section>
      )}
    </div>
  );
}