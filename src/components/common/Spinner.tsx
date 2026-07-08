export function Spinner({ size = 24 }: { size?: number }) {
  return (
    <div
      role="status"
      aria-label="Loading"
      className="inline-block animate-spin rounded-full border-2 border-text-muted border-t-accent"
      style={{ width: size, height: size }}
    />
  );
}