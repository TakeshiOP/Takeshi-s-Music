import { Link } from 'react-router-dom';
import {
  Heart,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { usePlayerStore } from '../../store/playerStore';
import { useLibraryStore } from '../../store/libraryStore';
import { formatDuration } from '../../utils/format';
import { PlayingBars } from '../common/PlayingBars';

function ProgressBar() {
  const position = usePlayerStore((s) => s.position);
  const duration = usePlayerStore((s) => s.duration);
  const seek = usePlayerStore((s) => s.seek);

  const pct = duration > 0 ? (position / duration) * 100 : 0;

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const v = Number(e.target.value);
    if (Number.isFinite(duration) && duration > 0) {
      seek((v / 100) * duration);
    }
  }

  return (
    <div className="flex items-center gap-2 w-full max-w-xl">
      <span className="text-xs text-text-muted tabular-nums w-10 text-right">
        {formatDuration(position)}
      </span>
      <div className="relative flex-1 h-4 flex items-center group">
        <div className="absolute inset-x-0 h-1 rounded-full bg-bg-press" />
        <div
          className="absolute left-0 h-1 rounded-full bg-text-primary group-hover:bg-accent"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={0}
          max={100}
          step={0.1}
          value={pct}
          onChange={onChange}
          aria-label="Seek"
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
        />
      </div>
      <span className="text-xs text-text-muted tabular-nums w-10">
        {formatDuration(duration)}
      </span>
    </div>
  );
}

function VolumeControl() {
  const volume = usePlayerStore((s) => s.volume);
  const muted = usePlayerStore((s) => s.muted);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const toggleMute = usePlayerStore((s) => s.toggleMute);

  const display = muted ? 0 : volume;
  const IconCmp =
    muted || volume === 0
      ? VolumeX
      : volume < 33
        ? Volume
        : volume < 66
          ? Volume1
          : Volume2;

  return (
    <div className="flex items-center gap-2 w-32">
      <button
        type="button"
        onClick={toggleMute}
        aria-label={muted ? 'Unmute' : 'Mute'}
        className="icon-btn"
      >
        <IconCmp size={18} />
      </button>
      <input
        type="range"
        min={0}
        max={100}
        value={display}
        onChange={(e) => setVolume(Number(e.target.value))}
        aria-label="Volume"
        className="flex-1 accent-text-primary"
      />
    </div>
  );
}

export function PlayerBar() {
  const current = usePlayerStore((s) => s.current);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const togglePlay = usePlayerStore((s) => s.togglePlay);
  const next = usePlayerStore((s) => s.next);
  const previous = usePlayerStore((s) => s.previous);
  const shuffle = usePlayerStore((s) => s.shuffle);
  const repeat = usePlayerStore((s) => s.repeat);
  const toggleShuffle = usePlayerStore((s) => s.toggleShuffle);
  const cycleRepeat = usePlayerStore((s) => s.cycleRepeat);

  const liked = useLibraryStore((s) => !!current && s.liked.includes(current.track.id));
  const toggleLike = useLibraryStore((s) => s.toggleLike);

  if (!current) {
    return (
      <footer className="h-20 border-t border-bg-high bg-bg flex items-center justify-center text-text-muted text-sm">
        Pick a song to start playing.
      </footer>
    );
  }

  const { track, contextName } = current;

  return (
    <footer className="h-20 border-t border-white/5 bg-black/40 backdrop-blur-xl supports-[backdrop-filter]:bg-black/30 grid grid-cols-3 items-center px-3 sm:px-4 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <Link to="/now-playing" aria-label="Open now playing" className="shrink-0">
          <img
            src={track.thumbnail}
            alt=""
            className="w-14 h-14 rounded-md object-cover bg-bg-high"
          />
        </Link>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <Link
              to="/now-playing"
              className="block truncate font-medium text-text-primary hover:underline"
            >
              {track.title}
            </Link>
            {isPlaying && <PlayingBars size={14} />}
          </div>
          <p className="truncate text-text-secondary text-xs">
            {track.artist}
            {contextName && <span className="text-text-muted"> · from {contextName}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => toggleLike(track.id)}
          className={`icon-btn p-1 hidden sm:inline-flex ${liked ? 'text-accent' : ''}`}
          aria-label={liked ? 'Remove from Liked Songs' : 'Save to Liked Songs'}
        >
          <Heart size={18} fill={liked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <div className="flex flex-col items-center gap-1">
        <div className="flex items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={toggleShuffle}
            className={`icon-btn hidden sm:inline-flex ${shuffle ? 'text-accent' : ''}`}
            aria-label={shuffle ? 'Disable shuffle' : 'Enable shuffle'}
            title="Shuffle"
          >
            <Shuffle size={18} />
          </button>
          <button type="button" onClick={previous} className="icon-btn" aria-label="Previous">
            <SkipBack size={20} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={togglePlay}
            className="w-9 h-9 rounded-full bg-white text-black flex items-center justify-center hover:scale-105 transition-transform"
            aria-label={isPlaying ? 'Pause' : 'Play'}
          >
            {isPlaying ? (
              <Pause size={18} fill="currentColor" />
            ) : (
              <Play size={18} fill="currentColor" />
            )}
          </button>
          <button type="button" onClick={next} className="icon-btn" aria-label="Next">
            <SkipForward size={20} fill="currentColor" />
          </button>
          <button
            type="button"
            onClick={cycleRepeat}
            className={`icon-btn hidden sm:inline-flex ${repeat !== 'off' ? 'text-accent' : ''}`}
            aria-label={`Repeat: ${repeat}`}
            title={`Repeat: ${repeat}`}
          >
            {repeat === 'one' ? <Repeat1 size={18} /> : <Repeat size={18} />}
          </button>
        </div>
        <ProgressBar />
      </div>

      <div className="justify-self-end hidden sm:flex">
        <VolumeControl />
      </div>
    </footer>
  );
}