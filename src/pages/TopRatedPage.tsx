import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Crown, LayoutGrid, List, Loader2, Medal, Star, Trophy } from 'lucide-react';
import { searchAnime } from '../services/animeApi';
import type { AnimeSummary } from '../types/anime';
import { AnimeCard } from '../components/AnimeCard';
import { AnimeCardSkeleton } from '../components/AnimeCardSkeleton';
import { formatCompactNumber, formatFormat, formatScore, formatSeason } from '../utils/format';

const FORMAT_FILTERS = ['ALL', 'TV', 'MOVIE', 'OVA', 'SPECIAL', 'ONA'];

export function TopRatedPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const format = searchParams.get('format') || 'ALL';
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [items, setItems] = useState<AnimeSummary[]>([]);
  const [page, setPage] = useState(1);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const setFormat = (f: string) => {
    const next = new URLSearchParams(searchParams);
    if (f === 'ALL') next.delete('format');
    else next.set('format', f);
    setSearchParams(next, { replace: true });
  };

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setPage(1);
    searchAnime({ format, sort: 'SCORE_DESC' }, 1, 24)
      .then((res) => {
        if (!alive) return;
        setItems(res.items);
        setHasNextPage(res.hasNextPage);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [format]);

  const loadMore = async () => {
    if (loadingMore || !hasNextPage) return;
    setLoadingMore(true);
    try {
      const nextPage = page + 1;
      const res = await searchAnime({ format, sort: 'SCORE_DESC' }, nextPage, 24);
      setItems((prev) => [...prev, ...res.items]);
      setPage(nextPage);
      setHasNextPage(res.hasNextPage);
    } finally {
      setLoadingMore(false);
    }
  };

  const podium = items.slice(0, 3);
  const podiumOrdered = podium.length === 3 ? [podium[1], podium[0], podium[2]] : podium;

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-5">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-500/15 border border-amber-500/30 px-3 py-1 text-xs font-bold text-amber-400 mb-3">
              <Trophy className="h-3.5 w-3.5" />
              Hall of Fame
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
              Top Rated <span className="text-gradient">Anime</span>
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              The highest-scored series and films ranked live by community ratings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FORMAT_FILTERS.map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFormat(f)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  format === f
                    ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 shadow-lg shadow-amber-500/25'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-amber-500/40'
                }`}
              >
                {f === 'ALL' ? 'All Time' : formatFormat(f)}
              </button>
            ))}

            <div className="ml-2 flex items-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] p-1">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                className={`rounded-full p-1.5 transition cursor-pointer ${
                  viewMode === 'grid' ? 'bg-violet-600 text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                className={`rounded-full p-1.5 transition cursor-pointer ${
                  viewMode === 'list' ? 'bg-violet-600 text-white' : 'text-[var(--text-muted)]'
                }`}
              >
                <List className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* #1 - #3 Podium Showcase */}
        {!loading && podium.length === 3 && (
          <div className="mb-12 grid grid-cols-1 md:grid-cols-3 gap-5 items-end">
            {podiumOrdered.map((anime, visualIdx) => {
              const actualRank = visualIdx === 0 ? 2 : visualIdx === 1 ? 1 : 3;
              const isFirst = actualRank === 1;
              const accentRing =
                actualRank === 1
                  ? 'border-amber-400/60 shadow-amber-500/20'
                  : actualRank === 2
                    ? 'border-slate-300/45 shadow-slate-400/15'
                    : 'border-orange-500/45 shadow-orange-600/15';
              const badgeBg =
                actualRank === 1
                  ? 'from-amber-300 to-yellow-600 text-slate-950'
                  : actualRank === 2
                    ? 'from-slate-100 to-slate-400 text-slate-950'
                    : 'from-amber-600 to-orange-800 text-white';

              return (
                <Link
                  key={anime.id}
                  to={`/anime/${anime.id}`}
                  className={`group relative overflow-hidden rounded-3xl border bg-[var(--bg-card)] shadow-2xl transition-all duration-300 hover:-translate-y-1.5 ${accentRing} ${
                    isFirst ? 'md:scale-[1.03] md:z-10' : ''
                  }`}
                >
                  <div className={`relative w-full overflow-hidden ${isFirst ? 'h-56 sm:h-64' : 'h-48 sm:h-52'}`}>
                    <img
                      src={anime.bannerImage || anime.coverImage}
                      alt={anime.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[var(--bg-card)] via-black/40 to-transparent" />
                    <div
                      className={`absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r px-3.5 py-1 text-xs font-black shadow-lg ${badgeBg}`}
                    >
                      {isFirst ? <Crown className="h-3.5 w-3.5" /> : <Medal className="h-3.5 w-3.5" />}
                      RANK #{actualRank}
                    </div>
                  </div>
                  <div className="relative -mt-14 flex items-end gap-4 px-5 pb-5">
                    <img
                      src={anime.coverImage}
                      alt={anime.title}
                      className="h-28 w-20 rounded-xl object-cover shadow-xl border border-white/20 shrink-0"
                    />
                    <div className="min-w-0 flex-1 pb-1">
                      <h2 className="font-display text-lg font-black text-[var(--text-primary)] line-clamp-2 group-hover:text-violet-400 transition-colors">
                        {anime.title}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="inline-flex items-center gap-1 text-amber-400 font-extrabold">
                          <Star className="h-3.5 w-3.5 fill-amber-400" />
                          {formatScore(anime.score)}
                        </span>
                        <span className="text-[var(--text-muted)]">{formatFormat(anime.format)}</span>
                        {anime.episodes && (
                          <span className="text-[var(--text-muted)]">{anime.episodes} ep</span>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {/* Loading */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5">
            {Array.from({ length: 18 }).map((_, i) => (
              <AnimeCardSkeleton key={i} />
            ))}
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {items.map((anime, idx) => (
              <AnimeCard key={anime.id} anime={anime} rank={idx + 1} />
            ))}
          </div>
        ) : (
          <div className="space-y-3">
            {items.map((anime, idx) => (
              <Link
                key={anime.id}
                to={`/anime/${anime.id}`}
                className="group flex items-center gap-4 rounded-2xl surface-card p-3 sm:p-4 transition hover:border-violet-500/40 hover:shadow-lg"
              >
                <div className="w-10 text-center font-display text-lg font-black text-[var(--text-muted)] group-hover:text-amber-400 shrink-0">
                  #{idx + 1}
                </div>
                <img
                  src={anime.coverImage}
                  alt={anime.title}
                  loading="lazy"
                  className="h-20 w-14 rounded-xl object-cover shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] truncate group-hover:text-violet-400">
                    {anime.title}
                  </h3>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {anime.genres.slice(0, 3).map((g) => (
                      <span
                        key={g}
                        className="rounded-md bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-400"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                  <div className="mt-1.5 text-xs text-[var(--text-muted)] hidden sm:block">
                    {formatFormat(anime.format)} • {anime.episodes ? `${anime.episodes} ep` : 'Ongoing'} •{' '}
                    {formatSeason(anime.season, anime.seasonYear)}
                    {anime.studios[0] ? ` • ${anime.studios[0]}` : ''}
                  </div>
                </div>
                <div className="text-right shrink-0 pr-1">
                  <div className="inline-flex items-center gap-1 font-display text-lg font-black text-amber-400">
                    <Star className="h-4 w-4 fill-amber-400" />
                    {formatScore(anime.score)}
                  </div>
                  <div className="text-[11px] text-[var(--text-muted)]">
                    {formatCompactNumber(anime.popularity)} fans
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {hasNextPage && !loading && (
          <div className="mt-12 flex justify-center">
            <button
              type="button"
              onClick={loadMore}
              disabled={loadingMore}
              className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-8 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-amber-500/20 transition hover:brightness-110 active:scale-95 disabled:opacity-60 cursor-pointer"
            >
              {loadingMore && <Loader2 className="h-4 w-4 animate-spin" />}
              {loadingMore ? 'Loading...' : 'Load Next 24 Ranked Anime'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
