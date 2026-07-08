import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { useLibraryStore } from '../../store/libraryStore';

interface Props {
  open: boolean;
  onClose: () => void;
}

export function CreatePlaylistModal({ open, onClose }: Props) {
  const createPlaylist = useLibraryStore((s) => s.createPlaylist);
  const [name, setName] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (open) {
      setName('');
      // Delay focus so it lands after the modal's mount animation.
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  if (!open) return null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const pl = createPlaylist(trimmed);
    onClose();
    navigate(`/playlist/${pl.id}`);
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="create-playlist-title"
    >
      <div
        className="bg-bg-elevated rounded-xl shadow-2xl w-full max-w-md p-6 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-3 right-3 icon-btn p-1"
        >
          <X size={20} />
        </button>
        <h2 id="create-playlist-title" className="text-2xl font-bold mb-4">
          Create playlist
        </h2>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <label className="block">
            <span className="text-sm text-text-secondary">Name</span>
            <input
              ref={inputRef}
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My awesome mix"
              className="mt-1 w-full bg-bg-high rounded-md px-3 py-2 outline-none focus:bg-bg-press"
            />
          </label>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={!name.trim()}>
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}