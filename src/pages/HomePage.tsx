import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CalendarClock,
  Film,
  Flame,
  Sparkles,
  Trophy,
  Tv,
} from 'lucide-react';
import { getHomeFeed, type HomeFeedData } from '../services/animeApi';
import type { AnimeTrailer } from '../types/anime';
import { HeroCarousel } from '../components/HeroCarousel';
import { HorizontalShelf } from '../components/HorizontalShelf';
import { GENRES } from '../data/genres';
import { formatSeason, getCurrentSeasonInfo, getNextSeasonInfo } from '../utils/format';

interface HomePageProps {
  onPlayTrailer: (trailer: AnimeTrailer, title: string) => void;
}

export function HomePage({ onPlayTrailer }: HomePageProps) {
  const [feed, setFeed] = useState<HomeFeedData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    getHomeFeed()
      .then((data) => {
        if (alive) {
          setFeed(data);
          setError(null);
        }
      })
      .catch(() => {
        if (alive) setError('Could not load live anime feed. Please check your connection and retry.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  const currentSeason = getCurrentSeasonInfo();
  const nextSeason = getNextSeasonInfo();

  return (
    <div className="ambient-mesh min-h-screen pb-8">
      {/* Full-bleed cinematic hero */}
      <HeroCarousel
        items={feed?.trending ?? []}
        onPlayTrailer={onPlayTrailer}
      />

      {/* Main Content Shelves */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 space-y-14 mt-4">
        {error && (
          <div className="glass-panel rounded-2xl border-rose-500/40 bg-rose-500/10 p-4 text-sm text-rose-300">
            {error}
          </div>
        )}

        {/* Trending Now */}
        <HorizontalShelf
          title="Trending Now"
          subtitle="The hottest anime climbing global charts right now"
          icon={<Flame className="h-5 w-5 text-rose-500" />}
          items={feed?.trending ?? []}
          loading={loading}
          seeAllTo="/explore?sort=TRENDING_DESC"
          ranked
        />

        {/* Quick Genre Strip */}
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Sparkles className="h-5 w-5 text-violet-400" />
              <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
                Explore by Vibe
              </h2>
            </div>
            <Link
              to="/genres"
              className="group inline-flex items-center gap-1 text-xs font-bold text-violet-400 hover:underline"
            >
              All 18 genres
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
            {GENRES.slice(0, 10).map((g) => (
              <Link
                key={g.name}
                to={`/explore?genre=${encodeURIComponent(g.name)}`}
                className={`group relative shrink-0 overflow-hidden rounded-2xl bg-gradient-to-br ${g.gradient} px-5 py-3.5 text-white shadow-lg transition-transform duration-200 hover:-translate-y-1 min-w-[148px]`}
              >
                <div className="pointer-events-none absolute inset-0 manga-dots opacity-50" />
                <div className="relative z-10 flex items-center gap-2">
                  <span className="text-lg">{g.emoji}</span>
                  <div>
                    <div className="font-display text-sm font-extrabold leading-tight">{g.name}</div>
                    <div
                      className="text-[10px] font-medium opacity-85"
                      style={{ fontFamily: 'var(--font-jp)' }}
                    >
                      {g.japanese}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Popular This Season */}
        <HorizontalShelf
          title={`Airing in ${formatSeason(currentSeason.season, currentSeason.year)}`}
          subtitle="Fresh seasonal releases and weekly simulcasts"
          icon={<Tv className="h-5 w-5 text-emerald-400" />}
          items={feed?.airingNow ?? []}
          loading={loading}
          seeAllTo={`/explore?season=${currentSeason.season}&year=${currentSeason.year}`}
        />

        {/* Weekly Schedule Banner Callout */}
        <section className="relative overflow-hidden rounded-3xl border border-violet-500/25 bg-gradient-to-r from-violet-950/90 via-indigo-950/85 to-fuchsia-950/90 p-6 sm:p-8 lg:p-10 text-white shadow-2xl">
          <div className="pointer-events-none absolute inset-0 manga-dots opacity-60" />
          <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-fuchsia-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -left-12 -bottom-12 h-56 w-56 rounded-full bg-cyan-500/20 blur-3xl" />

          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-cyan-300 border border-white/15">
                <CalendarClock className="h-3.5 w-3.5" />
                Live Weekly Simulcast Calendar
              </span>
              <h2 className="mt-3 font-display text-2xl sm:text-3xl font-black tracking-tight">
                Never Miss a New Episode Drop
              </h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Track every Monday–Sunday airing slot in your local timezone with live episode countdowns
                and one-click Watchlist saving.
              </p>
            </div>
            <Link
              to="/schedule"
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl transition hover:bg-cyan-300 active:scale-95"
            >
              Open Airing Schedule
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>

        {/* Top Rated All Time */}
        <HorizontalShelf
          title="All-Time Top Rated"
          subtitle="Masterpieces celebrated by anime fans worldwide"
          icon={<Trophy className="h-5 w-5 text-amber-400" />}
          items={feed?.topRated ?? []}
          loading={loading}
          seeAllTo="/top-rated"
          ranked
        />

        {/* Upcoming Next Season */}
        {(loading || (feed?.upcoming?.length ?? 0) > 0) && (
          <HorizontalShelf
            title={`Upcoming — ${formatSeason(nextSeason.season, nextSeason.year)}`}
            subtitle="Most-anticipated premieres arriving next season"
            icon={<CalendarClock className="h-5 w-5 text-cyan-400" />}
            items={feed?.upcoming ?? []}
            loading={loading}
            seeAllTo={`/explore?season=${nextSeason.season}&year=${nextSeason.year}`}
          />
        )}

        {/* Best Anime Movies */}
        {(loading || (feed?.popularMovies?.length ?? 0) > 0) && (
          <HorizontalShelf
            title="Acclaimed Anime Movies"
            subtitle="Cinema-grade animation and unforgettable feature films"
            icon={<Film className="h-5 w-5 text-fuchsia-400" />}
            items={feed?.popularMovies ?? []}
            loading={loading}
            seeAllTo="/explore?format=MOVIE&sort=SCORE_DESC"
          />
        )}
      </div>
    </div>
  );
}
