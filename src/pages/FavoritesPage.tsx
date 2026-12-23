import { useMemo } from 'react';
import { Clock, Heart, Sparkles, Star, Tv } from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import { AnimeCard } from '../components/AnimeCard';
import { EmptyState } from '../components/EmptyState';

export function FavoritesPage() {
  const { favorites, watchlist, ratings } = useCollection();

  const stats = useMemo(() => {
    const totalEpisodes = watchlist.reduce((sum, w) => sum + w.progress, 0);
    const estHours = Math.round((totalEpisodes * 24) / 60);
    const ratedValues = Object.values(ratings);
    const avgUserRating =
      ratedValues.length > 0
        ? (ratedValues.reduce((a, b) => a + b, 0) / ratedValues.length).toFixed(1)
        : '—';

    const genreCounts: Record<string, number> = {};
    for (const a of favorites) {
      for (const g of a.genres) {
        genreCounts[g] = (genreCounts[g] ?? 0) + 1;
      }
    }
    const topGenre = Object.entries(genreCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'None yet';

    return { totalEpisodes, estHours, avgUserRating, topGenre };
  }, [favorites, watchlist, ratings]);

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-8">
          <div className="inline-flex items-center gap-2 rounded-full bg-rose-500/15 border border-rose-500/30 px-3 py-1 text-xs font-bold text-rose-400 mb-3">
            <Heart className="h-3.5 w-3.5 fill-rose-400" />
            Personal Hall of Love
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
            My <span className="text-gradient">Favorites</span>
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-muted)]">
            Your all-time favorite anime picks plus a snapshot of your personal watching stats.
          </p>
        </div>

        {/* Mini Stats Dashboard */}
        <div className="mb-10 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
              <span>Favorites</span>
              <Heart className="h-4 w-4 text-rose-400" />
            </div>
            <div className="mt-2 font-display text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
              {favorites.length}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
              <span>Episodes Logged</span>
              <Tv className="h-4 w-4 text-violet-400" />
            </div>
            <div className="mt-2 font-display text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
              {stats.totalEpisodes}
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
              <span>Est. Hours Watched</span>
              <Clock className="h-4 w-4 text-cyan-400" />
            </div>
            <div className="mt-2 font-display text-2xl sm:text-3xl font-black text-[var(--text-primary)]">
              {stats.estHours}h
            </div>
          </div>

          <div className="glass-panel rounded-2xl p-4 sm:p-5">
            <div className="flex items-center justify-between text-xs font-semibold text-[var(--text-muted)]">
              <span>Top Fav Genre</span>
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>
            <div className="mt-2 font-display text-xl sm:text-2xl font-black text-[var(--text-primary)] truncate">
              {stats.topGenre}
            </div>
            {stats.avgUserRating !== '—' && (
              <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-semibold text-amber-400">
                <Star className="h-3 w-3 fill-amber-400" /> Avg {stats.avgUserRating}/5
              </div>
            )}
          </div>
        </div>

        {favorites.length === 0 ? (
          <EmptyState
            icon={<Heart className="h-7 w-7" />}
            title="No favorites saved yet"
            description="Tap the heart icon on any anime card or detail page to curate your personal hall of fame."
            actionLabel="Browse Top Rated"
            actionTo="/top-rated"
          />
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-5">
            {favorites.map((anime) => (
              <AnimeCard key={anime.id} anime={anime} showGenres />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
