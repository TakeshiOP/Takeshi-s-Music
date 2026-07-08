import { Heart, MoreHorizontal, Pause, Play, Plus } from 'lucide-react';
import { useState } from 'react';
import { useLibraryStore } from '../../store/libraryStore';
import { usePlayerStore } from '../../store/playerStore';
import type { Track } from '../../types';
import { formatDuration } from '../../utils/format';
import { PlayingBars } from '../common/PlayingBars';

const GRID_COLS =
  'grid-cols-[40px_1fr_24px_minmax(60px,auto)] sm:grid-cols-[40px_4fr_3fr_24px_minmax(60px,auto)]';

interface Props {
  track: Track;
  index: number;
  inPlaylist?: { id: string };
}

export function TrackRow({ track, index, inPlaylist }: Props) {
  const isLiked = useLibraryStore((s) => s.liked.includes(track.id));
  const toggleLike = useLibraryStore((s) => s.toggleLike);
  const removeTrackFromPlaylist = useLibraryStore((s) => s.removeTrackFromPlaylist);

  const current = usePlayerStore((s) => s.current);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const playTrack = usePlayerStore((s) => s.playTrack);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const addToQueue = usePlayerStore((s) => s.addToQueue);

  const isCurrent = current?.track.id === track.id;
  const [menuOpen, setMenuOpen] = useState(false);

  function play() {
    if (isCurrent) togglePlay();
    else playTrack(track);
  }

  return (
    <div
      className={`group grid ${GRID_COLS} gap-3 items-center px-3 py-2 rounded-md hover:bg-bg-high/60 transition-colors ${
        isCurrent ? 'bg-bg-high/60' : ''
      }`}
      onClick={play}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          play();
        }
      }}
    >
      <div className="text-text-secondary text-sm w-6 text-center relative">
        <span className={`${isCurrent ? 'hidden' : 'group-hover:hidden'}`}>
          {isCurrent && isPlaying ? (
            <PlayingBars size={16} />
          ) : (
            index + 1
          )}
        </span>
        <span className="hidden group-hover:inline-flex absolute inset-0 items-center justify-center">
          {isCurrent && isPlaying ? (
            <Pause size={18} className="text-text-primary" />
          ) : (
            <Play size={18} className="text-text-primary" />
          )}
        </span>
      </div>

      <div className="flex items-center gap-3 min-w-0">
        <img
          src={track.thumbnail}
          alt=""
          loading="lazy"
          className="w-10 h-10 rounded-md object-cover bg-bg-high"
        />
        <div className="min-w-0">
          <div className={`truncate font-medium ${isCurrent ? 'text-accent' : 'text-text-primary'}`}>
            {track.title}
          </div>
          <div className="truncate text-text-secondary text-sm">{track.artist}</div>
        </div>
      </div>

      <div className="hidden sm:block truncate text-text-secondary text-sm">
        {track.artist}
      </div>

      <div className="flex items-center justify-end gap-1">
        <button
          type="button"
          className={`icon-btn p-1 ${isLiked ? 'text-accent' : 'opacity-0 group-hover:opacity-100 focus:opacity-100'}`}
          onClick={(e) => {
            e.stopPropagation();
            toggleLike(track.id);
          }}
          title={isLiked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        >
          <Heart size={18} fill={isLiked ? 'currentColor' : 'none'} />
        </button>
        <div className="relative">
          <button
            type="button"
            className="icon-btn p-1 opacity-0 group-hover:opacity-100 focus:opacity-100"
            onClick={(e) => {
              e.stopPropagation();
              setMenuOpen((v) => !v);
            }}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            title="More actions"
          >
            <MoreHorizontal size={18} />
          </button>
          {menuOpen && (
            <>
              <div className="fixed inset-0 z-20" onClick={() => setMenuOpen(false)} />
              <ul
                role="menu"
                className="absolute right-0 top-full mt-1 z-30 bg-bg-high border border-bg-press rounded-md shadow-xl py-1 w-56 text-sm"
              >
                <li>
                  <button
                    type="button"
                    className="w-full text-left px-3 py-2 hover:bg-bg-press"
                    onClick={() => {
                      addToQueue(track);
                      setMenuOpen(false);
                    }}
                  >
                    <span className="inline-flex items-center gap-2">
                      <Plus size={16} /> Add to queue
                    </span>
                  </button>
                </li>
                {inPlaylist && (
                  <li>
                    <button
                      type="button"
                      className="w-full text-left px-3 py-2 hover:bg-bg-press text-red-400"
                      onClick={() => {
                        removeTrackFromPlaylist(inPlaylist.id, track.id);
                        setMenuOpen(false);
                      }}
                    >
                      Remove from this playlist
                    </button>
                  </li>
                )}
              </ul>
            </>
          )}
        </div>
      </div>

      <div className="text-text-secondary text-sm tabular-nums text-right">
        {track.duration ? formatDuration(track.duration) : '–'}
      </div>
    </div>
  );
}