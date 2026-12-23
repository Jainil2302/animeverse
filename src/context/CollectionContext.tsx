import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { AnimeSummary, WatchStatus, WatchlistEntry } from '../types/anime';

interface CollectionState {
  watchlist: Record<number, WatchlistEntry>;
  favorites: Record<number, AnimeSummary>;
  ratings: Record<number, number>; // 1..5 stars
}

interface CollectionContextValue {
  watchlist: WatchlistEntry[];
  favorites: AnimeSummary[];
  ratings: Record<number, number>;
  isInWatchlist: (id: number) => boolean;
  getWatchlistEntry: (id: number) => WatchlistEntry | undefined;
  addToWatchlist: (anime: AnimeSummary, status?: WatchStatus) => void;
  updateWatchlistStatus: (id: number, status: WatchStatus) => void;
  updateProgress: (id: number, progress: number) => void;
  removeFromWatchlist: (id: number) => void;
  toggleWatchlist: (anime: AnimeSummary) => boolean;
  isFavorite: (id: number) => boolean;
  toggleFavorite: (anime: AnimeSummary) => boolean;
  getUserRating: (id: number) => number;
  setUserRating: (id: number, stars: number) => void;
  exportCollectionJson: () => string;
  importCollectionJson: (json: string) => boolean;
  clearAll: () => void;
}

const STORAGE_KEY = 'animeverse_collection_v2';
const EMPTY_STATE: CollectionState = { watchlist: {}, favorites: {}, ratings: {} };

const CollectionContext = createContext<CollectionContextValue | null>(null);

export function CollectionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<CollectionState>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<CollectionState>;
        return {
          watchlist: parsed.watchlist ?? {},
          favorites: parsed.favorites ?? {},
          ratings: parsed.ratings ?? {},
        };
      }
    } catch {
      // ignore corrupted storage
    }
    return EMPTY_STATE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
  }, [state]);

  const value = useMemo<CollectionContextValue>(() => {
    const watchlist = Object.values(state.watchlist).sort((a, b) => b.updatedAt - a.updatedAt);
    const favorites = Object.values(state.favorites);

    return {
      watchlist,
      favorites,
      ratings: state.ratings,
      isInWatchlist: (id) => Boolean(state.watchlist[id]),
      getWatchlistEntry: (id) => state.watchlist[id],
      addToWatchlist: (anime, status = 'PLANNING') => {
        setState((prev) => {
          const existing = prev.watchlist[anime.id];
          const now = Date.now();
          return {
            ...prev,
            watchlist: {
              ...prev.watchlist,
              [anime.id]: {
                anime,
                status,
                progress: existing?.progress ?? (status === 'COMPLETED' && anime.episodes ? anime.episodes : 0),
                addedAt: existing?.addedAt ?? now,
                updatedAt: now,
              },
            },
          };
        });
      },
      updateWatchlistStatus: (id, status) => {
        setState((prev) => {
          const entry = prev.watchlist[id];
          if (!entry) return prev;
          const nextProgress =
            status === 'COMPLETED' && entry.anime.episodes ? entry.anime.episodes : entry.progress;
          return {
            ...prev,
            watchlist: {
              ...prev.watchlist,
              [id]: { ...entry, status, progress: nextProgress, updatedAt: Date.now() },
            },
          };
        });
      },
      updateProgress: (id, progress) => {
        setState((prev) => {
          const entry = prev.watchlist[id];
          if (!entry) return prev;
          const max = entry.anime.episodes ?? 9999;
          const clamped = Math.max(0, Math.min(max, progress));
          let nextStatus = entry.status;
          if (entry.anime.episodes && clamped >= entry.anime.episodes) {
            nextStatus = 'COMPLETED';
          } else if (clamped > 0 && entry.status === 'PLANNING') {
            nextStatus = 'WATCHING';
          }
          return {
            ...prev,
            watchlist: {
              ...prev.watchlist,
              [id]: { ...entry, progress: clamped, status: nextStatus, updatedAt: Date.now() },
            },
          };
        });
      },
      removeFromWatchlist: (id) => {
        setState((prev) => {
          const next = { ...prev.watchlist };
          delete next[id];
          return { ...prev, watchlist: next };
        });
      },
      toggleWatchlist: (anime) => {
        const exists = Boolean(state.watchlist[anime.id]);
        if (exists) {
          setState((prev) => {
            const next = { ...prev.watchlist };
            delete next[anime.id];
            return { ...prev, watchlist: next };
          });
          return false;
        }
        setState((prev) => {
          const now = Date.now();
          return {
            ...prev,
            watchlist: {
              ...prev.watchlist,
              [anime.id]: {
                anime,
                status: 'PLANNING',
                progress: 0,
                addedAt: now,
                updatedAt: now,
              },
            },
          };
        });
        return true;
      },
      isFavorite: (id) => Boolean(state.favorites[id]),
      toggleFavorite: (anime) => {
        const exists = Boolean(state.favorites[anime.id]);
        setState((prev) => {
          const next = { ...prev.favorites };
          if (next[anime.id]) {
            delete next[anime.id];
          } else {
            next[anime.id] = anime;
          }
          return { ...prev, favorites: next };
        });
        return !exists;
      },
      getUserRating: (id) => state.ratings[id] ?? 0,
      setUserRating: (id, stars) => {
        setState((prev) => {
          const next = { ...prev.ratings };
          if (stars <= 0) {
            delete next[id];
          } else {
            next[id] = stars;
          }
          return { ...prev, ratings: next };
        });
      },
      exportCollectionJson: () => JSON.stringify(state, null, 2),
      importCollectionJson: (json) => {
        try {
          const parsed = JSON.parse(json) as Partial<CollectionState>;
          if (!parsed || typeof parsed !== 'object') return false;
          setState({
            watchlist: parsed.watchlist ?? {},
            favorites: parsed.favorites ?? {},
            ratings: parsed.ratings ?? {},
          });
          return true;
        } catch {
          return false;
        }
      },
      clearAll: () => setState(EMPTY_STATE),
    };
  }, [state]);

  return <CollectionContext.Provider value={value}>{children}</CollectionContext.Provider>;
}

export function useCollection() {
  const ctx = useContext(CollectionContext);
  if (!ctx) throw new Error('useCollection must be used within CollectionProvider');
  return ctx;
}
