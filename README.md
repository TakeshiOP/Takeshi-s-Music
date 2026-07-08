# Takeshis Music

A Spotify-shaped web player that runs in your browser. Search any song, play it, skip it, heart it, build playlists, get recommendations — all without leaving the tab.

It uses the **YouTube Data API v3** to search metadata and the **YouTube IFrame Player API** to actually play audio. Your library — playlists, liked songs, recently played, queue, volume, shuffle/repeat — lives in `localStorage` and survives reloads.

Built with **Vite, React, TypeScript, Tailwind, Zustand, react-router.**

## Features

- **Search the whole music catalog.** YouTube Data API search restricted to the music category.
- **Full transport.** Play, pause, seek, volume, mute, shuffle, repeat-one, repeat-all.
- **Queue management.** Add to queue, play next, auto-advance, skip-back-within-3s restarts the track (Spotify-style).
- **Playlists.** Create, rename, delete. Double-click a playlist name to rename. The "Play" button on each card starts it; "Shuffle" plays it in random order.
- **Liked Songs.** Heart any track from the row, the player bar, or the search results.
- **Recently Played.** Automatic history, capped at 50.
- **Recommendations.** "Made for you" starter mixes on Home; "More like X" updates whenever the current track changes.
- **Persistent.** Everything user-facing (library + transport settings) survives a refresh.
- **Full-screen Now Playing.** Click the artwork or title in the bottom player.
- **Search typeahead.** Powered by YouTube's own autocomplete endpoint — fast, free, undocu­mented. Falls back gracefully if it goes down.

## How it works

The Data API gives us search results and metadata but not audio, so the player is a hidden YouTube iframe that we drive imperatively (`playVideo`, `seekTo`, `setVolume`, …). The UI is a normal React tree; the iframe is a black box. Playlists, likes, and history persist to `localStorage` through Zustand's `persist` middleware.

```
main.tsx              entry
App.tsx               router + layout shell
pages/                Home, Search, Library, Playlist, NowPlaying
components/
  layout/             Sidebar, TopBar (search + typeahead), PlayerBar
  player/             YouTubePlayer — the hidden iframe controller
  track/              TrackRow, TrackList
  playlist/           PlaylistCard, CreatePlaylistModal
  common/             Icon, PlayingBars, Spinner
store/
  playerStore.ts      current track, queue, transport, settings
  libraryStore.ts     likes, playlists, recently played, track cache
services/
  youtube.ts          Data API v3 wrapper (search, durations, related)
  youtubeIframe.d.ts  iframe API type declarations
  suggest.ts          typeahead endpoint
  trackCache.ts       rememberTrack helper
```

## Setup

You'll need a free YouTube Data API v3 key (~3 minutes to set up).

### 1. Install

```bash
cd directory
npm install
```

### 2. Get an API key

1. Open [https://console.cloud.google.com/](https://console.cloud.google.com/) and create or pick a project.
2. **APIs & Services → Library** → search **YouTube Data API v3** → **Enable**.
3. **APIs & Services → Credentials → Create Credentials → API key.**
4. Copy the key.

You can optionally restrict the key to *only* YouTube Data API v3 under **API restrictions**. Not required, but it's the right thing to do if the key leaks.

### 3. Add it to `.env`

```bash
copy .env.example .env       # Windows
cp .env.example .env         # macOS / Linux
```

Open `.env` and paste your key:

```
VITE_YOUTUBE_API_KEY=AIzaSyA...your_key_here
```

### 4. Run

```bash
npm run dev
```

LIVE SITE EXAMPLE : https://takeshis-music.vercel.app/

## Build

```bash
npm run build       # tsc + vite build → dist/
npm run preview     # serve the production build locally
npm run typecheck   # tsc --noEmit
```

## Known limitations

These are honest, not apologetic.

- **Audio is YouTube's embedded player.** The Data API gives us metadata only; we play audio by embedding YouTube's iframe player. This is fine for personal use and against YouTube's ToS for published products. If you want to ship this, swap in a licensed audio source.
- **Recommendations are heuristic, not learned.** "Made for you" is a fixed set of starter queries. "More like X" runs a related-search seeded with the current track's metadata. Real Spotify-grade personalization is not in scope.
- **No backend.** All your library state lives in your browser. Clearing site data wipes it.
- **Free tier quota.** 10,000 units/day. Search costs 100 units → ~100 searches/day. The iframe player does not count against the quota.
- **Typeahead is an undocumented endpoint.** `suggestqueries.google.com`. If Google changes it, the dropdown disappears; the rest of search keeps working.

## Not in this build

Lyrics · podcasts · social · offline downloads · EQ · crossfade · sleep timer · drag-and-drop reordering · queue reorder UI. All easy to layer on later; none are on the roadmap yet.

## Troubleshooting

- **"Missing VITE_YOUTUBE_API_KEY in .env"** — copy `.env.example` to `.env`, paste a real key, restart `npm run dev`.
- **Search returns 4xx/5xx** — key invalid, or YouTube Data API v3 not enabled for the project.
- **A specific song won't play** — the uploader disabled embedding. The app auto-skips to the next track. Try a different search result.
- **Player bar shows 0:00 for the first second or two** — the iframe needs a moment to start after a track change. The progress bar catches up.

## License

MIT for the code. Audio content is governed by YouTube's terms, not this project's license.