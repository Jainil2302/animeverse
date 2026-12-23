import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import type { AnimeSummary } from '../types/anime';
import { AnimeCard } from './AnimeCard';
import { ShelfSkeleton } from './AnimeCardSkeleton';

interface HorizontalShelfProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  items: AnimeSummary[];
  loading?: boolean;
  seeAllTo?: string;
  ranked?: boolean;
}

export function HorizontalShelf({
  title,
  subtitle,
  icon,
  items,
  loading = false,
  seeAllTo,
  ranked = false,
}: HorizontalShelfProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scroll = (dir: 'left' | 'right') => {
    const el = scrollRef.current;
    if (!el) return;
    const offset = Math.max(el.clientWidth * 0.78, 320);
    el.scrollBy({ left: dir === 'left' ? -offset : offset, behavior: 'smooth' });
  };

  return (
    <section className="relative">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2.5">
            {icon && <span className="text-violet-400">{icon}</span>}
            <h2 className="font-display text-xl sm:text-2xl font-extrabold tracking-tight text-[var(--text-primary)] truncate">
              {title}
            </h2>
          </div>
          {subtitle && (
            <p className="mt-1 text-xs sm:text-sm text-[var(--text-muted)]">{subtitle}</p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {seeAllTo && (
            <Link
              to={seeAllTo}
              className="group inline-flex items-center gap-1 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-violet-500/40 hover:text-violet-400"
            >
              See all
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          )}
          <div className="hidden sm:flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => scroll('left')}
              aria-label={`Scroll ${title} left`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:border-violet-500/50 hover:text-violet-400 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => scroll('right')}
              aria-label={`Scroll ${title} right`}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:border-violet-500/50 hover:text-violet-400 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {loading ? (
        <ShelfSkeleton count={6} />
      ) : (
        <div
          ref={scrollRef}
          className="no-scrollbar -mx-1 flex gap-4 overflow-x-auto px-1 pb-2 pt-1 snap-x snap-mandatory"
        >
          {items.map((anime, idx) => (
            <div
              key={anime.id}
              className="w-[148px] sm:w-[168px] md:w-[184px] lg:w-[192px] shrink-0 snap-start"
            >
              <AnimeCard anime={anime} rank={ranked ? idx + 1 : undefined} />
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
