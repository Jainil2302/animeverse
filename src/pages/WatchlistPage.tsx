import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Download,
  Minus,
  Plus,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import { useCollection } from '../context/CollectionContext';
import type { WatchStatus } from '../types/anime';
import { formatFormat, formatScore } from '../utils/format';
import { EmptyState } from '../components/EmptyState';

const STATUS_TABS: Array<{ value: 'ALL' | WatchStatus; label: string; color: string }> = [
  { value: 'ALL', label: 'All', color: 'from-violet-600 to-fuchsia-600' },
  { value: 'WATCHING', label: 'Watching', color: 'from-emerald-500 to-teal-500' },
  { value: 'PLANNING', label: 'Plan to Watch', color: 'from-cyan-500 to-blue-500' },
  { value: 'COMPLETED', label: 'Completed', color: 'from-amber-500 to-orange-500' },
  { value: 'PAUSED', label: 'On Hold', color: 'from-purple-500 to-indigo-500' },
  { value: 'DROPPED', label: 'Dropped', color: 'from-rose-500 to-red-600' },
];

export function WatchlistPage() {
  const {
    watchlist,
    updateWatchlistStatus,
    updateProgress,
    removeFromWatchlist,
    getUserRating,
    exportCollectionJson,
    importCollectionJson,
  } = useCollection();
  const [tab, setTab] = useState<'ALL' | WatchStatus>('ALL');
  const [toast, setToast] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    if (tab === 'ALL') return watchlist;
    return watchlist.filter((entry) => entry.status === tab);
  }, [watchlist, tab]);

  const counts = useMemo(() => {
    const map: Record<string, number> = { ALL: watchlist.length };
    for (const e of watchlist) {
      map[e.status] = (map[e.status] ?? 0) + 1;
    }
    return map;
  }, [watchlist]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2600);
  };

  const handleExport = () => {
    const blob = new Blob([exportCollectionJson()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `animeverse-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported as JSON!');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importCollectionJson(String(reader.result || ''));
      showToast(ok ? 'Collection imported successfully!' : 'Invalid backup file.');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const totalEps = watchlist.reduce((sum, e) => sum + e.progress, 0);

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/15 border border-violet-500/30 px-3 py-1 text-xs font-bold text-violet-400 mb-3">
              <Bookmark className="h-3.5 w-3.5" />
              Personal Tracker
            </div>
            <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
              My <span className="text-gradient">Watchlist</span>
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              {watchlist.length} anime saved • {totalEps} episodes logged locally in your browser.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:border-violet-400 hover:text-violet-400 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5" />
              Export Backup
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-2 text-xs font-bold text-[var(--text-secondary)] transition hover:border-cyan-400 hover:text-cyan-400 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" />
              Import Backup
            </button>
            <input ref={fileRef} type="file" accept="application/json" onChange={handleImport} className="hidden" />
          </div>
        </div>

        {toast && (
          <div className="mb-5 inline-flex items-center rounded-full bg-emerald-500/15 border border-emerald-500/30 px-4 py-2 text-xs font-bold text-emerald-400 animate-fade-up">
            {toast}
          </div>
        )}

        {/* Status Tabs */}
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto pb-1">
          {STATUS_TABS.map((t) => {
            const active = tab === t.value;
            return (
              <button
                key={t.value}
                type="button"
                onClick={() => setTab(t.value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                  active
                    ? `bg-gradient-to-r ${t.color} text-white shadow-lg`
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-violet-500/40'
                }`}
              >
                {t.label}
                <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${active ? 'bg-white/25' : 'bg-violet-500/10 text-violet-400'}`}>
                  {counts[t.value] ?? 0}
                </span>
              </button>
            );
          })}
        </div>

        {watchlist.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7" />}
            title="Your watchlist is empty"
            description="Bookmark any anime while browsing trending charts, genres, or the airing schedule to track your episodes right here."
            actionLabel="Explore Trending Anime"
            actionTo="/explore"
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Bookmark className="h-7 w-7" />}
            title="Nothing in this category yet"
            description="Change an anime's status dropdown or switch tabs to view your saved series."
            actionLabel="Show All Saved"
            onAction={() => setTab('ALL')}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {filtered.map((entry) => {
              const { anime } = entry;
              const total = anime.episodes ?? null;
              const pct = total ? Math.min(100, Math.round((entry.progress / total) * 100)) : 0;
              const myRating = getUserRating(anime.id);

              return (
                <div
                  key={anime.id}
                  className="flex gap-4 rounded-2xl surface-card p-3.5 sm:p-4 transition hover:border-violet-500/40 hover:shadow-lg"
                >
                  <Link to={`/anime/${anime.id}`} className="shrink-0">
                    <img
                      src={anime.coverImage}
                      alt={anime.title}
                      className="h-32 w-22 sm:h-36 sm:w-24 rounded-xl object-cover shadow-md"
                    />
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/anime/${anime.id}`}
                          className="font-display text-base font-extrabold text-[var(--text-primary)] line-clamp-1 hover:text-violet-400 transition-colors"
                        >
                          {anime.title}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromWatchlist(anime.id)}
                          aria-label={`Remove ${anime.title} from watchlist`}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-rose-500/15 hover:text-rose-400 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                        <span className="inline-flex items-center gap-0.5 font-bold text-amber-400">
                          <Star className="h-3 w-3 fill-amber-400" />
                          {formatScore(anime.score)}
                        </span>
                        <span>{formatFormat(anime.format)}</span>
                        {myRating > 0 && (
                          <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-400">
                            Your rating: {myRating}★
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Progress bar */}
                    <div className="mt-3">
                      <div className="mb-1 flex items-center justify-between text-[11px] font-semibold text-[var(--text-muted)]">
                        <span>
                          Progress: <span className="text-[var(--text-primary)]">{entry.progress}</span>
                          {total ? ` / ${total} ep` : ' ep'}
                        </span>
                        {total ? <span>{pct}%</span> : null}
                      </div>
                      {total ? (
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-500/20">
                          <div
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      ) : null}
                    </div>

                    {/* Controls */}
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={entry.status}
                        onChange={(e) => updateWatchlistStatus(anime.id, e.target.value as WatchStatus)}
                        aria-label="Update status"
                        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-2.5 py-1.5 text-xs font-bold text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                      >
                        <option value="WATCHING">Watching</option>
                        <option value="PLANNING">Plan to Watch</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="PAUSED">On Hold</option>
                        <option value="DROPPED">Dropped</option>
                      </select>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateProgress(anime.id, entry.progress - 1)}
                          aria-label="Decrease watched episodes"
                          className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:border-violet-400 hover:text-violet-400 cursor-pointer"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => updateProgress(anime.id, entry.progress + 1)}
                          aria-label="Increase watched episodes"
                          className="flex h-7 items-center gap-1 rounded-lg bg-violet-600 px-2.5 text-[11px] font-bold text-white hover:bg-violet-500 transition cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" /> EP
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
