import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Search, Library, Plus, Heart, Music2 } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';
import { useState } from 'react';

interface NavItemProps {
  to: string;
  icon: LucideIcon;
  label: string;
  end?: boolean;
}

function NavItem({ to, icon: IconCmp, label, end }: NavItemProps) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        `relative flex items-center gap-4 px-3 py-2 rounded-md text-sm font-bold transition-colors ${
          isActive
            ? 'text-text-primary bg-bg-high'
            : 'text-text-secondary hover:text-text-primary'
        }`
      }
    >
      {({ isActive }) => (
        <>
          {isActive && (
            <span
              aria-hidden
              className="absolute left-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-r bg-accent"
            />
          )}
          <IconCmp size={24} />
          <span>{label}</span>
        </>
      )}
    </NavLink>
  );
}

export function Sidebar({ onCreatePlaylist }: { onCreatePlaylist: () => void }) {
  const navigate = useNavigate();
  const playlists = useLibraryStore((s) => s.playlists);
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? playlists : playlists.slice(0, 8);

  return (
    <aside className="hidden md:flex flex-col gap-2 bg-black h-full w-64 p-2">
      <div className="flex items-center gap-2.5 px-3 py-3 mb-2">
        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-accent to-accent-dark flex items-center justify-center shadow-lg shadow-accent/20">
          <Music2 className="text-black" size={20} />
        </div>
        <span className="font-bold text-lg tracking-tight">Takeshis Music</span>
      </div>

      <nav className="bg-bg-elevated rounded-xl p-2 flex flex-col gap-1">
        <NavItem to="/" icon={Home} label="Home" end />
        <NavItem to="/search" icon={Search} label="Search" />
        <NavItem to="/library" icon={Library} label="Your Library" />
      </nav>

      <div className="bg-bg-elevated rounded-xl p-2 flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between px-3 pt-2 pb-3">
          <button
            type="button"
            className="icon-btn p-1"
            title="Create playlist"
            onClick={onCreatePlaylist}
          >
            <Plus size={18} />
          </button>
          <button
            type="button"
            className="icon-btn p-1"
            title="Liked Songs"
            onClick={() => navigate('/library?tab=liked')}
          >
            <Heart size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-1">
          {playlists.length === 0 ? (
            <p className="text-text-muted text-sm px-2 py-3">
              No playlists yet. Use the + above to start one.
            </p>
          ) : (
            <ul className="flex flex-col">
              {visible.map((p) => (
                <li key={p.id}>
                  <NavLink
                    to={`/playlist/${p.id}`}
                    className={({ isActive }) =>
                      `block truncate px-3 py-2 rounded text-sm transition-colors ${
                        isActive
                          ? 'text-text-primary bg-bg-high'
                          : 'text-text-secondary hover:text-text-primary'
                      }`
                    }
                    title={p.name}
                  >
                    {p.name}
                  </NavLink>
                </li>
              ))}
              {playlists.length > 8 && (
                <li>
                  <button
                    type="button"
                    onClick={() => setShowAll((v) => !v)}
                    className="block w-full text-left px-3 py-2 rounded text-sm text-text-muted hover:text-text-primary transition-colors"
                  >
                    {showAll ? 'Show less' : `Show ${playlists.length - 8} more`}
                  </button>
                </li>
              )}
            </ul>
          )}
        </div>
      </div>
    </aside>
  );
}