import { Play } from 'lucide-react';
import type { Track } from '../../types';

interface Props {
  title: string;
  subtitle?: string;
  cover?: string;
  onPlay?: () => void;
  onClick?: () => void;
  trackCount?: number;
  tracks?: Track[];
}

function gradient(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  const a = h % 360;
  const b = (a + 60) % 360;
  return `linear-gradient(135deg, hsl(${a} 60% 35%) 0%, hsl(${b} 60% 25%) 100%)`;
}

export function PlaylistCard({
  title,
  subtitle,
  cover,
  onPlay,
  onClick,
  trackCount,
  tracks,
}: Props) {
  const showCover = cover || tracks?.[0]?.thumbnail || '';

  return (
    <button
      type="button"
      onClick={() => onClick?.()}
      className="card group text-left flex flex-col gap-3 p-4 hover:-translate-y-0.5 hover:shadow-2xl hover:shadow-black/50"
    >
      <div
        className="relative aspect-square w-full rounded-md overflow-hidden bg-bg-high"
        style={showCover ? undefined : { backgroundImage: gradient(title) }}
      >
        {showCover && (
          <img
            src={showCover}
            alt=""
            loading="lazy"
            className="w-full h-full object-cover"
          />
        )}
        {onPlay && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onPlay();
            }}
            aria-label={`Play ${title}`}
            className="absolute right-2 bottom-2 w-12 h-12 rounded-full bg-accent text-black shadow-xl flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all hover:scale-105"
          >
            <Play size={22} fill="currentColor" />
          </button>
        )}
      </div>
      <div className="min-w-0">
        <h3 className="font-semibold text-text-primary truncate">{title}</h3>
        {subtitle && <p className="text-text-secondary text-sm truncate">{subtitle}</p>}
        {!subtitle && trackCount !== undefined && (
          <p className="text-text-secondary text-sm">
            {trackCount} {trackCount === 1 ? 'track' : 'tracks'}
          </p>
        )}
      </div>
    </button>
  );
}