// Hidden YouTube iframe that we drive imperatively to play audio. The
// user's UI is our own component tree; this just gives us a play/pause/
// seek surface backed by YouTube's own player.

import { useEffect, useRef } from 'react';
import { usePlayerStore } from '../../store/playerStore';
import type { YTNamespace, YTPlayer } from '../../services/youtubeIframe';

let apiReady = false;
let apiReadyPromise: Promise<YTNamespace> | null = null;

function loadYTApi(): Promise<YTNamespace> {
  if (apiReady && window.YT) return Promise.resolve(window.YT);
  if (apiReadyPromise) return apiReadyPromise;

  apiReadyPromise = new Promise((resolve, reject) => {
    if (window.YT?.Player) {
      apiReady = true;
      resolve(window.YT);
      return;
    }
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    tag.onerror = () => reject(new Error('Failed to load YouTube IFrame API'));
    document.head.appendChild(tag);

    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      if (window.YT) {
        apiReady = true;
        resolve(window.YT);
      } else {
        reject(new Error('YouTube IFrame API loaded but window.YT is missing'));
      }
    };
  });
  return apiReadyPromise;
}

export function YouTubePlayer() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayer | null>(null);

  useEffect(() => {
    let cancelled = false;
    let tickHandle: number | null = null;

    loadYTApi()
      .then((YT) => {
        if (cancelled || !containerRef.current) return;

        const player = new YT.Player(containerRef.current, {
          width: 0,
          height: 0,
          playerVars: {
            autoplay: 0,
            controls: 0,
            disablekb: 1,
            fs: 0,
            iv_load_policy: 3,
            modestbranding: 1,
            playsinline: 1,
            rel: 0,
            showinfo: 0,
          },
          events: {
            onReady: (e) => {
              const state = usePlayerStore.getState();
              e.target.setVolume(state.volume);
              if (state.muted) e.target.mute();
              if (state.current) {
                e.target.cueVideoById(state.current.track.id);
                if (state.isPlaying) e.target.playVideo();
              }
            },
            onStateChange: (e) => {
              const code = e.data;
              if (code === YT.PlayerState.PLAYING) {
                usePlayerStore.getState().setIsPlaying(true);
                const d = safe(() => e.target.getDuration());
                if (d) usePlayerStore.getState().setDuration(d);
              } else if (code === YT.PlayerState.PAUSED) {
                usePlayerStore.getState().setIsPlaying(false);
              } else if (code === YT.PlayerState.ENDED) {
                usePlayerStore.getState().next();
              }
            },
            // Some videos disable embedding (label/copyright); skip past them
            // rather than getting stuck on a silent dead track.
            onError: () => usePlayerStore.getState().next(),
          },
        });
        playerRef.current = player;

        tickHandle = window.setInterval(() => {
          const p = playerRef.current;
          if (!p) return;
          const pos = safe(() => p.getCurrentTime());
          const dur = safe(() => p.getDuration());
          if (pos != null) usePlayerStore.getState().setPosition(pos);
          if (dur) usePlayerStore.getState().setDuration(dur);
        }, 500);
      })
      .catch((err) => {
        console.error('YouTube IFrame API failed to load', err);
      });

    return () => {
      cancelled = true;
      if (tickHandle !== null) window.clearInterval(tickHandle);
      try {
        playerRef.current?.destroy();
      } catch {
        /* player already torn down */
      }
      playerRef.current = null;
    };
  }, []);

  // Sync track changes and play/pause state to the iframe.
  useEffect(() => {
    const sync = (state: ReturnType<typeof usePlayerStore.getState>, prev: ReturnType<typeof usePlayerStore.getState>) => {
      const player = playerRef.current;
      if (!player) return;

      const cur = state.current;
      if (!cur) return;

      const trackChanged = cur.track.id !== prev.current?.track.id;
      if (trackChanged) {
        try {
          player.loadVideoById(cur.track.id);
          if (!state.isPlaying) player.pauseVideo();
        } catch {
          /* not ready yet */
        }
        return;
      }

      const isPlayingNow = safe(() => player.getPlayerState()) === 1;
      if (state.isPlaying && !isPlayingNow) {
        try { player.playVideo(); } catch { /* ignore */ }
      } else if (!state.isPlaying && isPlayingNow) {
        try { player.pauseVideo(); } catch { /* ignore */ }
      }
    };
    return usePlayerStore.subscribe(sync);
  }, []);

  // Volume + mute.
  useEffect(() => {
    return usePlayerStore.subscribe((state) => {
      const player = playerRef.current;
      if (!player) return;
      try {
        player.setVolume(state.volume);
        if (state.muted) player.mute();
        else player.unMute();
      } catch {
        /* ignore */
      }
    });
  }, []);

  // Seek: when the store's `position` jumps by more than the ticker granularity,
  // it came from a user drag — push it back to the iframe.
  useEffect(() => {
    let lastStorePos = usePlayerStore.getState().position;
    return usePlayerStore.subscribe((state) => {
      const player = playerRef.current;
      if (!player) return;
      const desired = state.position;
      const actual = safe(() => player.getCurrentTime());
      if (actual == null) return;
      const userDrag = Math.abs(desired - actual) > 1.5 && Math.abs(desired - lastStorePos) > 1.5;
      if (userDrag) {
        try { player.seekTo(desired, true); } catch { /* ignore */ }
      }
      lastStorePos = desired;
    });
  }, []);

  return (
    <div
      aria-hidden
      style={{ position: 'fixed', width: 0, height: 0, left: -9999, top: -9999, pointerEvents: 'none', opacity: 0 }}
    >
      <div ref={containerRef} />
    </div>
  );
}

function safe<T>(fn: () => T): T | null {
  try {
    return fn();
  } catch {
    return null;
  }
}