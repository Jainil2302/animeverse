import { Link } from 'react-router-dom';
import { Bookmark, Check, Heart, Play, Star } from 'lucide-react';
import type { AnimeSummary } from '../types/anime';
import { formatFormat, formatScore, formatStatus } from '../utils/format';
import { useCollection } from '../context/CollectionContext';

interface AnimeCardProps {
  anime: AnimeSummary;
  rank?: number;
  showGenres?: boolean;
}

export function AnimeCard({ anime, rank, showGenres = false }: AnimeCardProps) {
  const { isInWatchlist, toggleWatchlist, isFavorite, toggleFavorite } = useCollection();
  const inWatchlist = isInWatchlist(anime.id);
  const fav = isFavorite(anime.id);

  const handleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWatchlist(anime);
  };

  const handleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavorite(anime);
  };

  const rankBadgeClass =
    rank === 1
      ? 'bg-gradient-to-br from-amber-300 to-yellow-600 text-slate-950 shadow-amber-500/40'
      : rank === 2
        ? 'bg-gradient-to-br from-slate-100 to-slate-400 text-slate-950 shadow-slate-400/30'
        : rank === 3
          ? 'bg-gradient-to-br from-amber-600 to-orange-800 text-white shadow-orange-700/30'
          : 'bg-slate-900/85 text-white border border-white/15';

  return (
    <Link
      to={`/anime/${anime.id}`}
      className="group relative flex flex-col focus:outline-none"
    >
      {/* Poster container */}
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl bg-[var(--bg-card)] border border-[var(--border-subtle)] shadow-sm transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-xl group-hover:shadow-violet-500/15 group-hover:border-violet-500/40">
        {anime.coverImage ? (
          <img
            src={anime.coverImage}
            alt={anime.title}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-violet-900/40 to-slate-900 text-xs text-slate-400 p-4 text-center">
            {anime.title}
          </div>
        )}

        {/* Top gradient scrim */}
        <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/70 via-black/25 to-transparent" />
        {/* Bottom gradient scrim */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />

        {/* Score pill (top-left) */}
        {rank ? (
          <span
            className={`absolute left-2.5 top-2.5 flex h-7 min-w-7 items-center justify-center rounded-lg px-1.5 text-xs font-extrabold shadow-lg ${rankBadgeClass}`}
          >
            #{rank}
          </span>
        ) : (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-lg bg-black/70 px-2 py-1 text-[11px] font-bold text-amber-300 backdrop-blur-md border border-white/10">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {formatScore(anime.score)}
          </span>
        )}

        {/* Format badge (top-right) */}
        <span className="absolute right-2.5 top-2.5 rounded-lg bg-black/65 px-2 py-1 text-[10px] font-bold tracking-wide text-white/95 uppercase backdrop-blur-md border border-white/10">
          {formatFormat(anime.format)}
        </span>

        {/* Airing status dot */}
        {anime.status === 'RELEASING' && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/90 px-2 py-0.5 text-[10px] font-bold text-white shadow">
            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
            {anime.nextAiringEpisode ? `EP ${anime.nextAiringEpisode.episode}` : 'AIRING'}
          </span>
        )}

        {/* Rank mode score badge bottom left */}
        {rank && anime.score && (
          <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-lg bg-black/75 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur-md border border-white/10">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            {formatScore(anime.score)}
          </span>
        )}

        {/* Hover play overlay */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-600/90 text-white shadow-xl shadow-violet-600/40 backdrop-blur-sm transition-transform duration-300 scale-75 group-hover:scale-100">
            <Play className="h-5 w-5 fill-white ml-0.5" />
          </div>
        </div>

        {/* Hover Quick Actions (bottom-right) */}
        <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1.5 opacity-95 sm:opacity-0 sm:translate-y-1 transition-all duration-200 group-hover:opacity-100 group-hover:translate-y-0">
          <button
            type="button"
            onClick={handleWatchlist}
            title={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            aria-label={inWatchlist ? 'Remove from Watchlist' : 'Add to Watchlist'}
            className={`flex h-7 w-7 items-center justify-center rounded-lg backdrop-blur-md border transition cursor-pointer ${
              inWatchlist
                ? 'bg-violet-600 text-white border-violet-400/50'
                : 'bg-black/70 text-white border-white/15 hover:bg-violet-600'
            }`}
          >
            {inWatchlist ? <Check className="h-3.5 w-3.5" /> : <Bookmark className="h-3.5 w-3.5" />}
          </button>
          <button
            type="button"
            onClick={handleFavorite}
            title={fav ? 'Remove from Favorites' : 'Add to Favorites'}
            aria-label={fav ? 'Remove from Favorites' : 'Add to Favorites'}
            className={`flex h-7 w-7 items-center justify-center rounded-lg backdrop-blur-md border transition cursor-pointer ${
              fav
                ? 'bg-rose-500 text-white border-rose-400/50'
                : 'bg-black/70 text-white border-white/15 hover:bg-rose-500'
            }`}
          >
            <Heart className={`h-3.5 w-3.5 ${fav ? 'fill-white' : ''}`} />
          </button>
        </div>
      </div>

      {/* Text metadata */}
      <div className="mt-2.5 px-0.5">
        <h3 className="font-display text-sm font-bold leading-snug text-[var(--text-primary)] line-clamp-2 transition-colors group-hover:text-violet-400">
          {anime.title}
        </h3>
        <div className="mt-1 flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)]">
          <span>{anime.seasonYear || formatStatus(anime.status)}</span>
          {anime.episodes ? (
            <>
              <span className="opacity-40">•</span>
              <span>{anime.episodes} ep</span>
            </>
          ) : null}
        </div>
        {showGenres && anime.genres.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {anime.genres.slice(0, 2).map((g) => (
              <span
                key={g}
                className="rounded-md bg-violet-500/10 px-1.5 py-0.5 text-[10px] font-semibold text-violet-500 dark:text-violet-300"
              >
                {g}
              </span>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
