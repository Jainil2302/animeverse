import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Compass, Filter, Loader2, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { searchAnime } from '../services/animeApi';
import type { AnimeSummary, FilterState } from '../types/anime';
import { GENRES } from '../data/genres';
import { AnimeCard } from '../components/AnimeCard';
import { AnimeCardSkeleton } from '../components/AnimeCardSkeleton';
import { EmptyState } from '../components/EmptyState';

const FORMAT_OPTIONS = [
  { value: 'ALL', label: 'All Formats' },
  { value: 'TV', label: 'TV Series' },
  { value: 'MOVIE', label: 'Movie' },
  { value: 'OVA', label: 'OVA' },
  { value: 'ONA', label: 'ONA' },
  { value: 'SPECIAL', label: 'Special' },
];

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Any Status' },
  { value: 'RELEASING', label: 'Airing' },
  { value: 'FINISHED', label: 'Finished' },
  { value: 'NOT_YET_RELEASED', label: 'Upcoming' },
];

const SEASON_OPTIONS = [
  { value: 'ALL', label: 'Any Season' },
  { value: 'WINTER', label: 'Winter' },
  { value: 'SPRING', label: 'Spring' },
  { value: 'SUMMER', label: 'Summer' },
  { value: 'FALL', label: 'Fall' },
];

const SORT_OPTIONS: Array<{ value: FilterState['sort']; label: string }> = [
  { value: 'TRENDING_DESC', label: 'Trending' },
  { value: 'POPULARITY_DESC', label: 'Most Popular' },
  { value: 'SCORE_DESC', label: 'Highest Rated' },
  { value: 'FAVOURITES_DESC', label: 'Most Favorited' },
  { value: 'START_DATE_DESC', label: 'Newest First' },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 30 }, (_, i) => String(CURRENT_YEAR + 1 - i));

export function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchInput, setSearchInput] = useState(searchParams.get('q') || '');

  const filters: FilterState = {
    search: searchParams.get('q') || '',
    genre: searchParams.get('genre') || 'ALL',
    format: searchParams.get('format') || 'ALL',
    status: searchParams.get('status') || 'ALL',
    season: searchParams.get('season') || 'ALL',
    year: searchParams.get('year') || 'ALL',
    sort: (searchParams.get('sort') as FilterState['sort']) || 'POPULARITY_DESC',
  };

  const [items, setItems] = useState<AnimeSummary[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'ALL') {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetAll = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  // Debounce search text into URL param
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput.trim() !== filters.search) {
        updateParam('q', searchInput.trim());
      }
    }, 350);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  // Sync URL q changes back to input
  useEffect(() => {
    setSearchInput(searchParams.get('q') || '');
  }, [searchParams]);

  // Fetch page 1 when filters change
  useEffect(() => {
    let alive = true;
    setLoading(true);
    setPage(1);
    searchAnime(filters, 1, 24)
      .then((res) => {
        if (!alive) return;
        setItems(res.items);
        setHasNextPage(res.hasNextPage);
        setTotal(res.total);
      })
      .catch(() => {
        if (alive) setItems([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.search, filters.genre, filters.format, filters.status, filters.season, filters.year, filters.sort]);

  const loadMore = async () => {
    if (loadingMore || !hasNextPage) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await searchAnime(filters, nextPage, 24);
      setItems((prev) => {
        const seen = new Set(prev.map((a) => a.id));
        return [...prev, ...res.items.filter((a) => !seen.has(a.id))];
      });
      setPage(nextPage);
      setHasNextPage(res.hasNextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.genre !== 'ALL' ||
    filters.format !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.season !== 'ALL' ||
    filters.year !== 'ALL';

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1 text-xs font-bold text-violet-400 mb-3">
              <Compass className="h-3.5 w-3.5" />
              Anime Catalog
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
              Explore <span className="text-gradient">AnimeVerse</span>
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Search and filter thousands of anime titles by genre, format, season, status, and community rating.
            </p>
          </div>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:border-rose-400 hover:text-rose-400 cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Filters
            </button>
          )}
        </div>

        {/* Filter Panel */}
        <div className="glass-panel rounded-3xl p-4 sm:p-5 mb-8 space-y-4">
          {/* Search + Dropdowns */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="relative md:col-span-5">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-violet-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search title, franchise, or keyword..."
                className="w-full rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] py-2.5 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 md:col-span-7 gap-2.5">
              <select
                value={filters.status}
                onChange={(e) => updateParam('status', e.target.value)}
                aria-label="Filter by status"
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {STATUS_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>

              <select
                value={filters.season}
                onChange={(e) => updateParam('season', e.target.value)}
                aria-label="Filter by season"
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {SEASON_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>

              <select
                value={filters.year}
                onChange={(e) => updateParam('year', e.target.value)}
                aria-label="Filter by year"
                className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                <option value="ALL">Any Year</option>
                {YEAR_OPTIONS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>

              <select
                value={filters.sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                aria-label="Sort results"
                className="rounded-2xl border border-violet-500/30 bg-violet-500/10 px-3 py-2.5 text-xs sm:text-sm font-bold text-violet-500 dark:text-violet-300 focus:border-violet-500 focus:outline-none"
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value} className="bg-slate-900 text-white">
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Format Pills */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Format:
            </span>
            {FORMAT_OPTIONS.map((f) => {
              const active = filters.format === f.value;
              return (
                <button
                  key={f.value}
                  type="button"
                  onClick={() => updateParam('format', f.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/25'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-violet-500/40'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          {/* Genre Pills */}
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
            <span className="inline-flex shrink-0 items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
              <Filter className="h-3.5 w-3.5" /> Genre:
            </span>
            <button
              type="button"
              onClick={() => updateParam('genre', 'ALL')}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                filters.genre === 'ALL'
                  ? 'bg-cyan-500 text-slate-950 shadow'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-cyan-400/50'
              }`}
            >
              All Genres
            </button>
            {GENRES.map((g) => {
              const active = filters.genre === g.name;
              return (
                <button
                  key={g.name}
                  type="button"
                  onClick={() => updateParam('genre', active ? 'ALL' : g.name)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-cyan-500 text-slate-950 shadow'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-cyan-400/50'
                  }`}
                >
                  {g.emoji} {g.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Result Count */}
        {!loading && items.length > 0 && (
          <div className="mb-4 text-xs font-semibold text-[var(--text-muted)]">
            Showing <span className="text-[var(--text-primary)]">{items.length}</span>
            {total > items.length ? ` of ${total.toLocaleString()}` : ''} titles
            {filters.genre !== 'ALL' ? ` in ${filters.genre}` : ''}
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {Array.from({ length: 18 }).map((_, i) => (
              <AnimeCardSkeleton key={i} />
            ))}
          </div>
        ) : items.length === 0 ? (
          <EmptyState
            icon={<Search className="h-7 w-7" />}
            title="No matching anime found"
            description="Try loosening a filter, switching genres, or searching with a broader keyword."
            actionLabel="Reset All Filters"
            onAction={resetAll}
          />
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
              {items.map((anime) => (
                <AnimeCard key={anime.id} anime={anime} showGenres />
              ))}
            </div>

            {hasNextPage && (
              <div className="mt-12 flex justify-center">
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={loadingMore}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-violet-600/25 transition hover:brightness-110 active:scale-95 disabled:opacity-60 cursor-pointer"
                >
                  {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
                  {loadingMore ? 'Loading more...' : 'Load More Anime'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
