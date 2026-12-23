import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2, Search, Sparkles, Star, X } from 'lucide-react';
import { searchAnime } from '../services/animeApi';
import type { AnimeSummary } from '../types/anime';
import { formatFormat, formatScore } from '../utils/format';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
}

const QUICK_SEARCHES = ['Frieren', 'Solo Leveling', 'Jujutsu Kaisen', 'One Piece', 'Demon Slayer', 'Attack on Titan'];

export function SearchModal({ open, onClose }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<AnimeSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!open) return;
    setTimeout(() => inputRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await searchAnime({ search: trimmed, sort: 'POPULARITY_DESC' }, 1, 7);
        setResults(res.items);
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 280);
    return () => clearTimeout(timer);
  }, [query, open]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/explore?q=${encodeURIComponent(trimmed)}`);
      onClose();
    }
  };

  const goToAnime = (id: number) => {
    navigate(`/anime/${id}`);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center bg-black/70 backdrop-blur-md px-4 pt-[10vh]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Quick anime search"
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-3xl surface-card shadow-2xl border border-[var(--border-strong)] animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <form onSubmit={handleSubmit} className="flex items-center gap-3 border-b border-[var(--border-subtle)] px-5 py-4">
          <Search className="h-5 w-5 text-violet-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search any anime title (e.g. Frieren, Naruto, Steins;Gate)..."
            className="w-full bg-transparent text-sm sm:text-base font-medium text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
          />
          {loading && <Loader2 className="h-4 w-4 animate-spin text-violet-400 shrink-0" />}
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="rounded-full p-1 text-[var(--text-muted)] hover:bg-white/10 hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-[var(--border-subtle)] px-2 py-1 text-[10px] font-bold uppercase text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Esc
          </button>
        </form>

        <div className="max-h-[60vh] overflow-y-auto p-3">
          {!query.trim() ? (
            <div className="p-3">
              <div className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
                <Sparkles className="h-3.5 w-3.5 text-violet-400" />
                Popular Searches
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-violet-500/50 hover:text-violet-400 cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length === 0 && !loading ? (
            <div className="py-12 text-center text-sm text-[var(--text-muted)]">
              No anime found for <span className="font-semibold text-[var(--text-primary)]">"{query}"</span>.
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {results.map((anime) => (
                <button
                  key={anime.id}
                  type="button"
                  onClick={() => goToAnime(anime.id)}
                  className="flex w-full items-center gap-3.5 rounded-2xl p-2 text-left transition hover:bg-violet-500/10 cursor-pointer"
                >
                  <img
                    src={anime.coverImage}
                    alt={anime.title}
                    className="h-14 w-10 rounded-lg object-cover shrink-0 bg-slate-800"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-display text-sm font-bold text-[var(--text-primary)]">
                      {anime.title}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="inline-flex items-center gap-0.5 font-semibold text-amber-400">
                        <Star className="h-3 w-3 fill-amber-400" />
                        {formatScore(anime.score)}
                      </span>
                      <span>{formatFormat(anime.format)}</span>
                      {anime.seasonYear && <span>{anime.seasonYear}</span>}
                      {anime.genres.slice(0, 2).map((g) => (
                        <span key={g} className="hidden sm:inline rounded bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-400">
                          {g}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                </button>
              ))}
              {results.length > 0 && (
                <button
                  type="button"
                  onClick={handleSubmit}
                  className="mt-1 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-violet-500/30 py-2.5 text-xs font-bold text-violet-400 transition hover:bg-violet-500/10 cursor-pointer"
                >
                  View all results for "{query}"
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
