import { Clock } from 'lucide-react';
import type { Track } from '../../types';
import { TrackRow } from './TrackRow';

const GRID_COLS =
  'grid-cols-[40px_1fr_24px_minmax(60px,auto)] sm:grid-cols-[40px_4fr_3fr_24px_minmax(60px,auto)]';

interface Props {
  tracks: Track[];
  playlistId?: string;
  showHeader?: boolean;
}

export function TrackList({ tracks, playlistId, showHeader = true }: Props) {
  if (tracks.length === 0) {
    return (
      <p className="text-text-muted text-sm px-3 py-6">
        No tracks here yet. Search for something and add it.
      </p>
    );
  }
  return (
    <div>
      {showHeader && (
        <div
          className={`grid ${GRID_COLS} gap-3 px-3 py-2 text-text-muted text-xs uppercase tracking-wider border-b border-bg-high`}
        >
          <span>#</span>
          <span>Title</span>
          <span className="hidden sm:block">Artist</span>
          <span />
          <span className="justify-self-end">
            <Clock size={14} />
          </span>
        </div>
      )}
      <div className="flex flex-col">
        {tracks.map((t, i) => (
          <TrackRow
            key={t.id}
            track={t}
            index={i}
            inPlaylist={playlistId ? { id: playlistId } : undefined}
          />
        ))}
      </div>
    </div>
  );
}