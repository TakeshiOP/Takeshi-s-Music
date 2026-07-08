import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Loader2, Search, X } from 'lucide-react';
import { suggestQueries } from '../../services/suggest';
import { cn } from '../../utils/format';

export function TopBar() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const initial = params.get('q') ?? '';
  const [value, setValue] = useState(initial);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [loadingSugg, setLoadingSugg] = useState(false);
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);

  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLFormElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const debounceRef = useRef<number | null>(null);

  useEffect(() => {
    setValue(params.get('q') ?? '');
  }, [params]);

  function commitSearch(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    setOpen(false);
    setSuggestions([]);
    setHighlight(-1);
    navigate(`/search?q=${encodeURIComponent(trimmed)}`);
    inputRef.current?.blur();
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (highlight >= 0 && suggestions[highlight]) {
      commitSearch(suggestions[highlight]);
      return;
    }
    commitSearch(value);
  }

  useEffect(() => {
    return () => {
      if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (debounceRef.current !== null) window.clearTimeout(debounceRef.current);
    abortRef.current?.abort();

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setLoadingSugg(false);
      return;
    }

    debounceRef.current = window.setTimeout(() => {
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      setLoadingSugg(true);
      suggestQueries(trimmed, ctrl.signal)
        .then((res) => {
          if (!ctrl.signal.aborted) {
            setSuggestions(res);
            setHighlight(-1);
          }
        })
        .finally(() => {
          if (!ctrl.signal.aborted) setLoadingSugg(false);
        });
    }, 250);
  }, [value]);

  useEffect(() => {
    function onDocMouseDown(e: MouseEvent) {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setHighlight(-1);
      }
    }
    document.addEventListener('mousedown', onDocMouseDown);
    return () => document.removeEventListener('mousedown', onDocMouseDown);
  }, []);

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open || suggestions.length === 0) {
      if (e.key === 'Escape') {
        setOpen(false);
        (e.target as HTMLInputElement).blur();
      }
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlight((h) => (h + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlight((h) => (h <= 0 ? suggestions.length - 1 : h - 1));
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpen(false);
      setHighlight(-1);
    }
  }

  function clear() {
    setValue('');
    setSuggestions([]);
    setHighlight(-1);
    inputRef.current?.focus();
  }

  const showDropdown =
    open && value.trim().length >= 2 && (loadingSugg || suggestions.length > 0);

  return (
    <header className="sticky top-0 z-20 bg-black/40 backdrop-blur-xl border-b border-white/5 supports-[backdrop-filter]:bg-black/30 flex items-center gap-4 px-6 py-3">
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="icon-btn bg-black/60 hover:bg-black/80 w-8 h-8"
          aria-label="Go back"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={() => navigate(1)}
          className="icon-btn bg-black/60 hover:bg-black/80 w-8 h-8"
          aria-label="Go forward"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <form onSubmit={onSubmit} className="flex-1 max-w-xl relative" ref={containerRef}>
        <label
          className={cn(
            'flex items-center gap-2 rounded-full px-4 py-2.5 transition-all duration-200',
            'bg-bg-high hover:bg-bg-press',
            open && 'ring-2 ring-accent/60 bg-bg-press',
          )}
        >
          <Search size={18} className="text-text-secondary shrink-0" />
          <input
            ref={inputRef}
            type="search"
            placeholder="What do you want to play?"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setOpen(true);
            }}
            onFocus={() => {
              if (value.trim().length >= 2) setOpen(true);
            }}
            onKeyDown={onKeyDown}
            autoComplete="off"
            spellCheck={false}
            className="flex-1 bg-transparent outline-none text-sm placeholder:text-text-muted text-text-primary min-w-0"
            aria-autocomplete="list"
            aria-expanded={showDropdown}
            aria-controls="search-suggestions"
            role="combobox"
          />
          {value && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear search"
              className="icon-btn p-1 text-text-muted hover:text-text-primary"
            >
              <X size={16} />
            </button>
          )}
        </label>

        {showDropdown && (
          <div
            id="search-suggestions"
            role="listbox"
            className="absolute left-0 right-0 top-full mt-2 bg-bg-elevated/95 backdrop-blur-xl border border-white/5 rounded-xl shadow-2xl py-2 z-30 overflow-hidden"
          >
            {loadingSugg && suggestions.length === 0 && (
              <div className="flex items-center gap-2 px-4 py-3 text-text-secondary text-sm">
                <Loader2 size={16} className="animate-spin" />
                Searching…
              </div>
            )}
            {suggestions.map((s, i) => (
              <button
                key={`${s}-${i}`}
                type="button"
                role="option"
                aria-selected={highlight === i}
                onMouseEnter={() => setHighlight(i)}
                onMouseDown={(e) => {
                  // mousedown so we beat the input's blur event
                  e.preventDefault();
                  commitSearch(s);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-4 py-2.5 text-left text-sm transition-colors',
                  highlight === i
                    ? 'bg-bg-press text-text-primary'
                    : 'text-text-secondary hover:bg-bg-press hover:text-text-primary',
                )}
              >
                <Search size={14} className="shrink-0 opacity-60" />
                <span className="truncate">{s}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      <div className="ml-auto text-xs text-text-muted hidden md:block select-none">
        Press{' '}
        <kbd className="px-1.5 py-0.5 bg-bg-high rounded text-text-secondary">Enter</kbd> to search
      </div>
    </header>
  );
}