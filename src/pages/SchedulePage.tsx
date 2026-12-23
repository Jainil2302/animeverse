import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  CalendarDays,
  Check,
  Clock,
  Globe,
  Loader2,
  Star,
} from 'lucide-react';
import { getWeeklySchedule } from '../services/animeApi';
import type { AiringScheduleItem } from '../types/anime';
import {
  formatAirTimeLocal,
  formatCountdown,
  formatScore,
  getDayIndexMonFirst,
} from '../utils/format';
import { useCollection } from '../context/CollectionContext';
import { EmptyState } from '../components/EmptyState';

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function SchedulePage() {
  const todayIdx = getDayIndexMonFirst(new Date());
  const [selectedDay, setSelectedDay] = useState<number>(todayIdx);
  const [schedule, setSchedule] = useState<AiringScheduleItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [nowMs, setNowMs] = useState(Date.now());
  const { isInWatchlist, toggleWatchlist } = useCollection();

  useEffect(() => {
    let alive = true;
    getWeeklySchedule()
      .then((data) => {
        if (alive) setSchedule(data);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Refresh countdowns every minute
  useEffect(() => {
    const interval = setInterval(() => setNowMs(Date.now()), 60_000);
    return () => clearInterval(interval);
  }, []);

  const groupedByDay = useMemo(() => {
    const buckets: AiringScheduleItem[][] = Array.from({ length: 7 }, () => []);
    for (const item of schedule) {
      const idx = getDayIndexMonFirst(new Date(item.airingAt * 1000));
      buckets[idx].push(item);
    }
    for (const b of buckets) {
      b.sort((a, bItem) => a.airingAt - bItem.airingAt);
    }
    return buckets;
  }, [schedule]);

  const todaysItems = groupedByDay[selectedDay] ?? [];
  const tzName = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 border border-cyan-500/30 px-3 py-1 text-xs font-bold text-cyan-400 mb-3">
              <CalendarDays className="h-3.5 w-3.5" />
              Live Simulcast Calendar
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
              Weekly Airing <span className="text-gradient">Schedule</span>
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Real-time broadcast times and episode countdowns converted automatically to your local timezone.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2 text-xs font-semibold text-[var(--text-secondary)]">
            <Globe className="h-3.5 w-3.5 text-cyan-400" />
            {tzName}
          </div>
        </div>

        {/* Day Selector Tabs */}
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-2">
          {DAYS.map((day, idx) => {
            const active = idx === selectedDay;
            const isToday = idx === todayIdx;
            const count = groupedByDay[idx]?.length ?? 0;
            return (
              <button
                key={day}
                type="button"
                onClick={() => setSelectedDay(idx)}
                className={`relative flex shrink-0 min-w-[96px] flex-col items-center rounded-2xl px-4 py-3 text-center transition-all cursor-pointer ${
                  active
                    ? 'bg-gradient-to-br from-violet-600 via-fuchsia-600 to-cyan-500 text-white shadow-xl shadow-violet-600/25 -translate-y-0.5'
                    : 'surface-card text-[var(--text-secondary)] hover:border-violet-500/40'
                }`}
              >
                {isToday && (
                  <span
                    className={`mb-0.5 text-[9px] font-black uppercase tracking-widest ${
                      active ? 'text-amber-200' : 'text-cyan-400'
                    }`}
                  >
                    Today
                  </span>
                )}
                <span className="font-display text-sm font-extrabold">{day}</span>
                <span className={`text-[11px] font-semibold ${active ? 'text-white/85' : 'text-[var(--text-muted)]'}`}>
                  {loading ? '...' : `${count} eps`}
                </span>
              </button>
            );
          })}
        </div>

        {/* Selected Day Label */}
        <div className="mb-5 flex items-center justify-between">
          <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)]">
            {FULL_DAYS[selectedDay]}
            {selectedDay === todayIdx && (
              <span className="ml-2 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-xs font-bold text-emerald-400">
                Today's Drops
              </span>
            )}
          </h2>
          <span className="text-xs font-semibold text-[var(--text-muted)]">
            {todaysItems.length} scheduled episodes
          </span>
        </div>

        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-3 text-[var(--text-muted)]">
            <Loader2 className="h-8 w-8 animate-spin text-violet-400" />
            <p className="text-sm font-semibold">Fetching live weekly airing schedule...</p>
          </div>
        ) : todaysItems.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="h-7 w-7" />}
            title={`No scheduled drops for ${FULL_DAYS[selectedDay]}`}
            description="Check another day tab or browse currently airing seasonal anime in Explore."
            actionLabel="Browse Airing Anime"
            actionTo="/explore?status=RELEASING"
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {todaysItems.map((entry) => {
              const aired = entry.airingAt * 1000 <= nowMs;
              const inList = isInWatchlist(entry.anime.id);
              return (
                <div
                  key={entry.id}
                  className="group relative flex items-center gap-4 rounded-2xl surface-card p-3.5 transition-all hover:border-violet-500/45 hover:shadow-xl hover:shadow-violet-500/10"
                >
                  <Link to={`/anime/${entry.anime.id}`} className="shrink-0">
                    <img
                      src={entry.anime.coverImage}
                      alt={entry.anime.title}
                      loading="lazy"
                      className="h-24 w-16 rounded-xl object-cover shadow-md transition-transform group-hover:scale-105"
                    />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5 mb-1">
                      <span className="inline-flex items-center gap-1 rounded-md bg-violet-500/15 px-2 py-0.5 text-[11px] font-bold text-violet-400">
                        <Clock className="h-3 w-3" />
                        {formatAirTimeLocal(entry.airingAt)}
                      </span>
                      <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-[11px] font-bold text-cyan-400">
                        EP {entry.episode}
                      </span>
                      <span
                        className={`rounded-md px-2 py-0.5 text-[10px] font-extrabold uppercase ${
                          aired
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-amber-500/15 text-amber-400'
                        }`}
                      >
                        {aired ? 'Aired' : `In ${formatCountdown(entry.airingAt, nowMs)}`}
                      </span>
                    </div>

                    <Link
                      to={`/anime/${entry.anime.id}`}
                      className="font-display text-sm font-bold text-[var(--text-primary)] line-clamp-2 hover:text-violet-400 transition-colors"
                    >
                      {entry.anime.title}
                    </Link>

                    <div className="mt-1.5 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      {entry.anime.score && (
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-400">
                          <Star className="h-3 w-3 fill-amber-400" />
                          {formatScore(entry.anime.score)}
                        </span>
                      )}
                      {entry.anime.genres.slice(0, 2).map((g) => (
                        <span key={g} className="truncate">{g}</span>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(entry.anime)}
                    title={inList ? 'In Watchlist' : 'Add to Watchlist'}
                    aria-label={inList ? 'Remove from Watchlist' : 'Add to Watchlist'}
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition cursor-pointer ${
                      inList
                        ? 'border-violet-400/50 bg-violet-600 text-white'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-muted)] hover:border-violet-400 hover:text-violet-400'
                    }`}
                  >
                    {inList ? <Check className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
