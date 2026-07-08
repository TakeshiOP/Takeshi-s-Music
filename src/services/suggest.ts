// YouTube's internal typeahead endpoint (the same one youtube.com uses).
// Undocumented, no quota cost, may break without notice. Used to power the
// search-bar dropdown.

const ENDPOINT = 'https://suggestqueries.google.com/complete/search';

/**
 * Fetch query suggestions for `query`. Caller should debounce and pass an
 * AbortSignal to cancel in-flight requests when the input changes again.
 * Returns [] on any failure — the caller should never crash if suggestions
 * are unavailable.
 */
export async function suggestQueries(
  query: string,
  signal?: AbortSignal,
): Promise<string[]> {
  const q = query.trim();
  if (q.length < 1) return [];
  const url = `${ENDPOINT}?client=youtube&ds=yt&q=${encodeURIComponent(q)}`;
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) return [];
    // Sometimes JSONP-wrapped; sometimes bare JSON.
    const data = parseMaybeJsonp(await res.text());
    if (!Array.isArray(data) || !Array.isArray(data[1])) return [];
    const raw = data[1] as unknown[];
    const out: string[] = [];
    for (const item of raw) {
      if (typeof item === 'string') out.push(item);
      else if (Array.isArray(item) && typeof item[0] === 'string') out.push(item[0]);
      if (out.length >= 8) break;
    }
    return out;
  } catch {
    return [];
  }
}

function parseMaybeJsonp(text: string): unknown {
  const trimmed = text.trim();
  const paren = trimmed.indexOf('(');
  if (paren > 0 && trimmed.endsWith(')')) {
    const head = trimmed.slice(0, paren);
    if (/^[A-Za-z_$][\w$]*$/.test(head)) {
      try {
        return JSON.parse(trimmed.slice(paren + 1, -1));
      } catch {
        /* fall through to plain-JSON parse below */
      }
    }
  }
  try {
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}