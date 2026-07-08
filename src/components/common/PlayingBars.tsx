/**
 * Three-bar equalizer animation used wherever a track is currently playing.
 * Heights and animation delays are baked in; pass `size` to scale overall.
 */

const HEIGHTS = ['h-full', 'h-3/4', 'h-1/2'] as const;
const DELAYS = ['0ms', '200ms', '400ms'] as const;

interface Props {
  size?: number; // px — total height
}

export function PlayingBars({ size = 14 }: Props) {
  return (
    <span
      aria-label="Now playing"
      className="inline-flex items-end gap-0.5"
      style={{ height: size }}
    >
      {HEIGHTS.map((h, i) => (
        <span
          key={i}
          className={`w-0.5 ${h} bg-accent rounded-full origin-bottom animate-equalizer`}
          style={{ animationDelay: DELAYS[i] }}
        />
      ))}
    </span>
  );
}