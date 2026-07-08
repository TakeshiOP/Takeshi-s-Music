/** Format seconds as m:ss, or h:mm:ss if over an hour. */
export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const s = Math.floor(seconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  return `${m}:${String(sec).padStart(2, '0')}`;
}

export function timeOfDayGreeting(name?: string): string {
  const h = new Date().getHours();
  const tod =
    h < 5 ? 'Late night' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
  return name ? `${tod}, ${name}` : tod;
}

// YouTube serves multiple thumbnail sizes from the same video id by swapping
// the path segment. We use this when we want a bigger cover art than what the
// search API returns by default (default.jpg).
export function biggerThumb(url: string): string {
  return url.replace(/default\.jpg.*$/, 'hqdefault.jpg');
}

export function cn(...xs: (string | false | null | undefined)[]): string {
  return xs.filter(Boolean).join(' ');
}