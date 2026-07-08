import { Link } from 'react-router-dom';
import { ChevronDown, Pause, Play, SkipBack, SkipForward } from 'lucide-react';
import { usePlayerStore } from '../store/playerStore';
import { biggerThumb } from '../utils/format';

export function NowPlayingPage() {
  const current = usePlayerStore((s) => s.current);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const previous = usePlayerStore((s) => s.previous);

  if (!current) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-text-secondary gap-3">
        <p>Nothing is playing yet.</p>
        <Link to="/search" className="text-accent hover:underline">
          Find something to play
        </Link>
      </div>
    );
  }

  const { track } = current;
  const bigArt = track.thumbnail ? biggerThumb(track.thumbnail) : '';

  return (
    <div className="h-full overflow-y-auto bg-gradient-to-b from-bg-high to-bg">
      <div className="max-w-2xl mx-auto px-6 py-10 flex flex-col gap-8 items-center">
        <Link
          to="/"
          className="self-start icon-btn"
          aria-label="Close now playing"
        >
          <ChevronDown size={28} />
        </Link>

        {bigArt ? (
          <img
            src={bigArt}
            alt=""
            className="w-full aspect-square rounded-lg shadow-2xl object-cover"
            style={{ maxWidth: 480 }}
          />
        ) : (
          <div
            className="w-full aspect-square rounded-lg shadow-2xl bg-bg-high"
            style={{ maxWidth: 480 }}
          />
        )}

        <div className="text-center w-full">
          <h1 className="text-3xl font-bold">{track.title}</h1>
          <p className="text-text-secondary mt-2">{track.artist}</p>
        </div>

        <div className="flex items-center justify-center gap-6">
          <button
            type="button"
            onClick={previous}
            className="icon-btn"
            aria-label="Previous"
          >
            <SkipBack size={36} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={32} fill="currentColor" />
            ) : (
              <Play size={32} fill="currentColor" />
            )}
          </button>
          <button
            type="button"
            onClick={next}
            className="icon-btn"
            aria-label="Next"
          >
            <SkipForward size={36} fill="currentColor" />
          </button>
        </div>
      </div>
    </div>
  );
}