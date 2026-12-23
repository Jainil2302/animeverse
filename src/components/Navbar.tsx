import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  Bookmark,
  CalendarDays,
  Compass,
  Heart,
  Home,
  LayoutGrid,
  Menu,
  Moon,
  Search,
  Sun,
  Trophy,
  X,
} from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useCollection } from '../context/CollectionContext';

interface NavbarProps {
  onOpenSearch: () => void;
}

const NAV_ITEMS = [
  { label: 'Home', to: '/', icon: Home },
  { label: 'Explore', to: '/explore', icon: Compass },
  { label: 'Top Rated', to: '/top-rated', icon: Trophy },
  { label: 'Genres', to: '/genres', icon: LayoutGrid },
  { label: 'Schedule', to: '/schedule', icon: CalendarDays },
  { label: 'Watchlist', to: '/watchlist', icon: Bookmark },
  { label: 'Favorites', to: '/favorites', icon: Heart },
];

export function Navbar({ onOpenSearch }: NavbarProps) {
  const { theme, toggleTheme } = useTheme();
  const { watchlist, favorites } = useCollection();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenSearch();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onOpenSearch]);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'glass-nav shadow-lg shadow-black/10'
            : 'bg-gradient-to-b from-black/65 via-black/25 to-transparent dark:from-black/75 border-b border-transparent'
        }`}
      >
        <div className="mx-auto flex h-16 sm:h-[68px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
          {/* Logo */}
          <Link to="/" className="group flex items-center gap-2.5 shrink-0 focus:outline-none">
            <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400 shadow-lg shadow-violet-600/30 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
              <span className="font-display text-lg font-black text-white">A</span>
              <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-300 ring-2 ring-[#07070d]" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-display text-lg font-black tracking-tight text-gradient">
                AnimeVerse
              </span>
              <span
                className={`text-[9px] font-bold tracking-[0.18em] uppercase ${
                  scrolled ? 'text-[var(--text-muted)]' : 'text-white/70'
                }`}
              >
                アニメバース
              </span>
            </div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1 rounded-full border border-white/10 bg-black/25 dark:bg-white/[0.04] px-2 py-1.5 backdrop-blur-md">
            {NAV_ITEMS.map(({ label, to }) => {
              const badgeCount =
                to === '/watchlist' ? watchlist.length : to === '/favorites' ? favorites.length : 0;
              return (
                <NavLink
                  key={to}
                  to={to}
                  end={to === '/'}
                  className={({ isActive }) =>
                    `relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all duration-200 whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-md shadow-violet-600/30'
                        : scrolled
                          ? 'text-[var(--text-secondary)] hover:bg-violet-500/10 hover:text-[var(--text-primary)]'
                          : 'text-white/85 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  {label}
                  {badgeCount > 0 && (
                    <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-white/20 px-1 text-[10px] font-extrabold">
                      {badgeCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search anime (Ctrl+K)"
              className={`inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold backdrop-blur-md transition cursor-pointer ${
                scrolled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-violet-500/50 hover:text-violet-400'
                  : 'border-white/15 bg-black/35 text-white/90 hover:bg-black/55'
              }`}
            >
              <Search className="h-4 w-4" />
              <span className="hidden xl:inline">Search...</span>
              <kbd className="hidden xl:inline-block rounded bg-white/10 px-1.5 py-0.5 text-[10px] font-bold opacity-80">
                ⌘K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
              className={`flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
                scrolled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-violet-500/50 hover:text-amber-400'
                  : 'border-white/15 bg-black/35 text-white hover:bg-black/55'
              }`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-amber-300" /> : <Moon className="h-4 w-4 text-violet-500" />}
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className={`flex lg:hidden h-9 w-9 items-center justify-center rounded-full border backdrop-blur-md transition cursor-pointer ${
                scrolled
                  ? 'border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)]'
                  : 'border-white/15 bg-black/35 text-white'
              }`}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden bg-black/60 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        >
          <div
            className="absolute inset-x-3 top-20 rounded-3xl surface-card p-4 shadow-2xl border border-[var(--border-strong)] animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <nav className="grid grid-cols-2 gap-2">
              {NAV_ITEMS.map(({ label, to, icon: Icon }) => {
                const badgeCount =
                  to === '/watchlist' ? watchlist.length : to === '/favorites' ? favorites.length : 0;
                return (
                  <NavLink
                    key={to}
                    to={to}
                    end={to === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between gap-2 rounded-2xl px-3.5 py-3 text-sm font-bold transition ${
                        isActive
                          ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg shadow-violet-600/20'
                          : 'bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4" />
                      {label}
                    </span>
                    {badgeCount > 0 && (
                      <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-extrabold">
                        {badgeCount}
                      </span>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>
      )}
    </>
  );
}
