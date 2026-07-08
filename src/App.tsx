import { useEffect, useState } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { PlayerBar } from './components/layout/PlayerBar';
import { YouTubePlayer } from './components/player/YouTubePlayer';
import { HomePage } from './pages/HomePage';
import { SearchPage } from './pages/SearchPage';
import { LibraryPage } from './pages/LibraryPage';
import { PlaylistPage } from './pages/PlaylistPage';
import { NowPlayingPage } from './pages/NowPlayingPage';
import { CreatePlaylistModal } from './components/playlist/CreatePlaylistModal';
import { useLibraryStore } from './store/libraryStore';
import { usePlayerStore } from './store/playerStore';

export default function App() {
  const location = useLocation();
  const [createOpen, setCreateOpen] = useState(false);
  const isFullScreen = location.pathname === '/now-playing';

  const current = usePlayerStore((s) => s.current);
  const pushRecentlyPlayed = useLibraryStore((s) => s.pushRecentlyPlayed);
  const cacheTrack = useLibraryStore((s) => s.cacheTrack);

  useEffect(() => {
    if (!current) return;
    cacheTrack(current.track);
    pushRecentlyPlayed(current.track.id);
  }, [current?.track.id, pushRecentlyPlayed, cacheTrack]);

  return (
    <div className="h-screen flex flex-col bg-bg text-text-primary">
      <YouTubePlayer />
      <div className="flex-1 flex min-h-0">
        {!isFullScreen && <Sidebar onCreatePlaylist={() => setCreateOpen(true)} />}
        <main className="flex-1 flex flex-col min-w-0 bg-bg overflow-hidden">
          {!isFullScreen && <TopBar />}
          <div className="flex-1 overflow-y-auto">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/search" element={<SearchPage />} />
              <Route path="/library" element={<LibraryPage onCreatePlaylist={() => setCreateOpen(true)} />} />
              <Route path="/playlist/:id" element={<PlaylistPage />} />
              <Route path="/now-playing" element={<NowPlayingPage />} />
              <Route
                path="*"
                element={
                  <div className="p-10 text-text-secondary">
                    Page not found.{' '}
                    <a className="text-accent hover:underline" href="/">
                      Go home
                    </a>
                  </div>
                }
              />
            </Routes>
          </div>
        </main>
      </div>
      <PlayerBar />
      <CreatePlaylistModal open={createOpen} onClose={() => setCreateOpen(false)} />
    </div>
  );
}