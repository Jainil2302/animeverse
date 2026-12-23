import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Play,
  Shuffle,
  Star,
  TrendingUp,
} from 'lucide-react';
import type { AnimeSummary, AnimeTrailer } from '../types/anime';
import { formatFormat, formatScore, formatSeason } from '../utils/format';
import { useCollection } from '../context/CollectionContext';
import { getRandomGreatAnime } from '../services/animeApi';

interface HeroCarouselProps {
  items: AnimeSummary[];
  onPlayTrailer: (trailer: AnimeTrailer, title: string) => void;
}

export function HeroCarousel({ items, onPlayTrailer }: HeroCarouselProps) {
  const slides = items.slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [rolling, setRolling] = useState(false);
  const navigate = useNavigate();
  const { isInWatchlist, toggleWatchlist } = useCollection();

  useEffect(() => {
    if (paused || slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, 6800);
    return () => clearInterval(timer);
  }, [paused, slides.length]);

  const current = slides[index];

  const handleSurpriseMe = async () => {
    if (rolling) return;
    setRolling(true);
    try {
      const pick = await getRandomGreatAnime();
      navigate(`/anime/${pick.id}`);
    } catch {
      const fallback = items[Math.floor(Math.random() * items.length)];
      if (fallback) navigate(`/anime/${fallback.id}`);
    } finally {
      setRolling(false);
    }
  };

  if (!current) {
    return (
      <div className="relative h-[74vh] min-h-[500px] max-h-[700px] w-full overflow-hidden skeleton-shimmer" />
    );
  }

  const inWatchlist = isInWatchlist(current.id);
  const backdrop = current.bannerImage || current.coverImage;

  return (
    <section
      className="relative w-full overflow-hidden min-h-[540px] sm:min-h-[600px] lg:min-h-[660px] flex items-end"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background images with smooth crossfade */}
      {slides.map((slide, idx) => {
        const active = idx === index;
        return (
          <div
            key={slide.id}
            className={`absolute inset-0 transition-opacity duration-1000 ease-out ${
              active ? 'opacity-100 scale-100' : 'opacity-0 scale-105 pointer-events-none'
            }`}
            style={{ transitionProperty: 'opacity, transform' }}
          >
            <img
              src={slide.bannerImage || slide.coverImage}
              alt={slide.title}
              className="h-full w-full object-cover object-center"
            />
          </div>
        );
      })}

      {/* Fallback subtle Japanese decorative typography */}
      {current.titleNative && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-6 top-20 hidden lg:block select-none font-black text-7xl xl:text-8xl tracking-widest text-white/[0.06] [writing-mode:vertical-rl]"
          style={{ fontFamily: 'var(--font-jp)' }}
        >
          {current.titleNative.slice(0, 10)}
        </div>
      )}

      {/* Atmospheric scrims */}
      <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--hero-scrim-left)' }} />
      <div className="pointer-events-none absolute inset-0" style={{ background: 'var(--hero-scrim-bottom)' }} />
      <div
        className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
        style={{
          background: `radial-gradient(circle at 80% 30%, ${current.accentColor || '#8b5cf6'}55, transparent 55%)`,
        }}
      />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10 pt-28 pb-12 sm:pb-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-end gap-8">
          <div className="lg:col-span-8 animate-fade-up" key={current.id}>
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-600 px-3.5 py-1 text-xs font-extrabold tracking-wide text-white shadow-lg shadow-violet-600/35">
                <TrendingUp className="h-3.5 w-3.5" />
                #{index + 1} TRENDING
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/55 backdrop-blur-md px-3 py-1 text-xs font-bold text-amber-300 border border-white/15">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {formatScore(current.score)}
              </span>
              <span className="rounded-full bg-black/45 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/15">
                {formatFormat(current.format)}
              </span>
              {current.episodes && (
                <span className="rounded-full bg-black/45 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/15">
                  {current.episodes} Episodes
                </span>
              )}
              {(current.season || current.seasonYear) && (
                <span className="hidden sm:inline-flex rounded-full bg-black/45 backdrop-blur-md px-3 py-1 text-xs font-semibold text-white border border-white/15">
                  {formatSeason(current.season, current.seasonYear)}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-[var(--text-primary)] leading-[1.04] drop-shadow-sm max-w-3xl">
              {current.title}
            </h1>

            {current.titleNative && (
              <p
                className="mt-2 text-sm sm:text-base font-medium text-[var(--text-secondary)] opacity-80"
                style={{ fontFamily: 'var(--font-jp)' }}
              >
                {current.titleNative}
              </p>
            )}

            {/* Genre pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {current.genres.slice(0, 4).map((g) => (
                <Link
                  key={g}
                  to={`/explore?genre=${encodeURIComponent(g)}`}
                  className="rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] backdrop-blur-md px-3 py-1 text-xs font-semibold text-[var(--text-primary)] transition hover:border-violet-400 hover:bg-violet-500/20"
                >
                  {g}
                </Link>
              ))}
            </div>

            {/* Synopsis */}
            <p className="mt-4 max-w-2xl text-sm sm:text-base leading-relaxed text-[var(--text-secondary)] line-clamp-3">
              {current.description}
            </p>

            {/* CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                to={`/anime/${current.id}`}
                className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-violet-600/30 transition hover:brightness-110 active:scale-95"
              >
                <Info className="h-4 w-4" />
                View Details
              </Link>

              {current.trailer && (
                <button
                  type="button"
                  onClick={() => onPlayTrailer(current.trailer!, current.title)}
                  className="inline-flex items-center gap-2 rounded-full bg-white text-slate-950 px-5 py-3 text-sm font-bold shadow-lg transition hover:bg-slate-200 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  Trailer
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWatchlist(current)}
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3 text-sm font-bold backdrop-blur-md transition active:scale-95 cursor-pointer ${
                  inWatchlist
                    ? 'border-violet-400 bg-violet-600/25 text-violet-200'
                    : 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] hover:border-violet-500/50'
                }`}
              >
                {inWatchlist ? <Check className="h-4 w-4 text-violet-300" /> : <Bookmark className="h-4 w-4" />}
                {inWatchlist ? 'In Watchlist' : 'Watchlist'}
              </button>

              <button
                type="button"
                onClick={handleSurpriseMe}
                disabled={rolling}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] px-5 py-3 text-sm font-bold text-[var(--text-primary)] backdrop-blur-md transition hover:border-cyan-400/60 hover:text-cyan-400 active:scale-95 cursor-pointer disabled:opacity-60"
              >
                <Shuffle className={`h-4 w-4 ${rolling ? 'animate-spin' : ''}`} />
                Surprise Me
              </button>
            </div>
          </div>

          {/* Right side floating poster card (desktop only) */}
          <div className="hidden lg:flex lg:col-span-4 justify-end items-end gap-5">
            {backdrop && (
              <Link
                to={`/anime/${current.id}`}
                className="group relative w-52 xl:w-56 overflow-hidden rounded-2xl border border-white/20 shadow-2xl shadow-black/60 transition-transform duration-500 hover:-translate-y-2 hover:scale-[1.02]"
              >
                <img
                  src={current.coverImage}
                  alt={current.title}
                  className="aspect-[2/3] w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </Link>
            )}
          </div>
        </div>

        {/* Slide navigation & indicators */}
        <div className="mt-8 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Go to slide ${idx + 1}: ${s.title}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === index
                    ? 'w-10 bg-gradient-to-r from-violet-500 to-fuchsia-500'
                    : 'w-2.5 bg-white/30 hover:bg-white/60 dark:bg-white/25'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIndex((i) => (i - 1 + slides.length) % slides.length)}
              aria-label="Previous featured anime"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] backdrop-blur-md transition hover:border-violet-400 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setIndex((i) => (i + 1) % slides.length)}
              aria-label="Next featured anime"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)] backdrop-blur-md transition hover:border-violet-400 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
