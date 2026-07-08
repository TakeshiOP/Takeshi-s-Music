import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Play, Shuffle, Trash2 } from 'lucide-react';
import { TrackList } from '../components/track/TrackList';
import { Icon } from '../components/common/Icon';
import { useLibraryStore } from '../store/libraryStore';
import { usePlayerStore } from '../store/playerStore';
import type { Track } from '../types';

export function PlaylistPage() {
  const { id } = useParams<{ id: string }>();
  const playlist = useLibraryStore((s) => s.playlists.find((p) => p.id === id));
  const cache = useLibraryStore((s) => s.trackCache);
  const deletePlaylist = useLibraryStore((s) => s.deletePlaylist);
  const renamePlaylist = useLibraryStore((s) => s.renamePlaylist);
  const playList = usePlayerStore((s) => s.playList);

  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState('');

  if (!id || !playlist) {
    return (
      <div className="px-6 py-10">
        <p className="text-text-muted">Playlist not found.</p>
        <Link to="/library" className="text-accent hover:underline mt-2 inline-block">
          Back to your library
        </Link>
      </div>
    );
  }

  const tracks: Track[] = playlist.trackIds
    .map((tid) => cache[tid])
    .filter((t): t is Track => !!t);
  const cover = tracks[0]?.thumbnail;

  function onPlay() {
    if (tracks.length === 0) return;
    playList(tracks, 0, { id: playlist!.id, name: playlist!.name });
  }
  function onShuffle() {
    if (tracks.length === 0) return;
    const shuffled = [...tracks].sort(() => Math.random() - 0.5);
    playList(shuffled, 0, { id: playlist!.id, name: playlist!.name });
  }

  function startRename() {
    setName(playlist!.name);
    setRenaming(true);
  }
  function commitRename() {
    if (name.trim()) renamePlaylist(playlist!.id, name.trim());
    setRenaming(false);
  }

  return (
    <div className="flex flex-col gap-6 px-6 pb-10 page-fade">
      <header className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
        <div
          className="w-48 h-48 rounded shadow-2xl bg-bg-high overflow-hidden flex-shrink-0"
          style={
            cover
              ? undefined
              : { background: 'linear-gradient(135deg, #535353, #282828)' }
          }
        >
          {cover && <img src={cover} alt="" className="w-full h-full object-cover" />}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs uppercase text-text-secondary">Playlist</p>
          {renaming ? (
            <input
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') setRenaming(false);
              }}
              className="text-3xl sm:text-5xl font-bold bg-transparent border-b border-accent outline-none w-full"
            />
          ) : (
            <h1
              className="text-3xl sm:text-5xl font-bold cursor-text"
              onDoubleClick={startRename}
              title="Double-click to rename"
            >
              {playlist.name}
            </h1>
          )}
          <p className="text-text-secondary mt-2">
            {playlist.trackIds.length} {playlist.trackIds.length === 1 ? 'track' : 'tracks'}
          </p>
        </div>
      </header>

      <div className="flex items-center gap-3">
        <button
          type="button"
          className="btn btn-primary"
          onClick={onPlay}
          disabled={tracks.length === 0}
        >
          <Icon icon={Play} size={18} fill="currentColor" /> Play
        </button>
        <button
          type="button"
          className="btn btn-ghost"
          onClick={onShuffle}
          disabled={tracks.length === 0}
        >
          <Icon icon={Shuffle} size={18} /> Shuffle
        </button>
        <div className="ml-auto">
          <button
            type="button"
            onClick={() => {
              if (window.confirm(`Delete "${playlist.name}"? This cannot be undone.`)) {
                deletePlaylist(playlist.id);
              }
            }}
            className="icon-btn p-2 hover:text-red-400"
            title="Delete playlist"
          >
            <Icon icon={Trash2} size={18} />
          </button>
        </div>
      </div>

      <TrackList tracks={tracks} playlistId={playlist.id} />

      {tracks.length === 0 && (
        <div className="text-text-muted text-sm">
          This playlist is empty. Search for songs and use the row menu to add them here.
        </div>
      )}
    </div>
  );
}