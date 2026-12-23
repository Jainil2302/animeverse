import { Link } from 'react-router-dom';
import { Github, Heart, Sparkles, Tv } from 'lucide-react';

export function Footer() {
  return (
    <footer className="relative mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-secondary)]/80 backdrop-blur-md">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 via-fuchsia-500 to-cyan-400">
                <span className="font-display text-lg font-black text-white">A</span>
              </div>
              <span className="font-display text-xl font-black text-gradient">AnimeVerse</span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)] max-w-xs">
              An AI-enhanced anime discovery platform featuring live seasonal charts, weekly airing schedules,
              trailer previews, personal collection tracking, and an interactive AI Anime Guide.
            </p>
            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3 py-1 text-[11px] font-semibold text-violet-400">
              <Sparkles className="h-3 w-3" />
              Powered by AniList GraphQL + Jikan Fallback
            </div>
          </div>

          {/* Navigation */}
          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">Discover</h4>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li><Link to="/" className="hover:text-violet-400 transition">Home</Link></li>
              <li><Link to="/explore" className="hover:text-violet-400 transition">Explore Catalog</Link></li>
              <li><Link to="/top-rated" className="hover:text-violet-400 transition">Top Rated Hall of Fame</Link></li>
              <li><Link to="/genres" className="hover:text-violet-400 transition">Browse by Genre</Link></li>
              <li><Link to="/schedule" className="hover:text-violet-400 transition">Weekly Airing Schedule</Link></li>
            </ul>
          </div>

          {/* Collection */}
          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">Personal</h4>
            <ul className="space-y-2 text-xs text-[var(--text-muted)]">
              <li><Link to="/watchlist" className="hover:text-violet-400 transition">My Watchlist</Link></li>
              <li><Link to="/favorites" className="hover:text-violet-400 transition">My Favorites</Link></li>
              <li><Link to="/explore?format=MOVIE" className="hover:text-violet-400 transition">Anime Movies</Link></li>
              <li><Link to="/explore?status=RELEASING" className="hover:text-violet-400 transition">Currently Airing</Link></li>
            </ul>
          </div>

          {/* Project Info */}
          <div>
            <h4 className="font-display text-sm font-bold text-[var(--text-primary)] mb-3">About Project</h4>
            <p className="text-xs leading-relaxed text-[var(--text-muted)]">
              Built for the GTU Skill-Based Training Program (DI05000011) in collaboration with{' '}
              <span className="text-[var(--text-secondary)] font-semibold">IBM SkillsBuild</span> &amp;{' '}
              <span className="text-[var(--text-secondary)] font-semibold">BharatCares (CSRBOX)</span>.
            </p>
            <p className="mt-2 text-xs text-[var(--text-muted)]">
              Created by <span className="font-semibold text-[var(--text-primary)]">Jainil K. Prajapati</span>
              <br />
              R. C. Technical Institute, Ahmedabad [640]
            </p>
            <div className="mt-3 flex items-center gap-3 text-[var(--text-muted)]">
              <a
                href="https://anilist.co"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs hover:text-cyan-400 transition"
              >
                <Tv className="h-3.5 w-3.5" /> AniList
              </a>
              <a
                href="https://jikan.moe"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs hover:text-violet-400 transition"
              >
                <Github className="h-3.5 w-3.5" /> Jikan API
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
          <p>© {new Date().getFullYear()} AnimeVerse. For educational &amp; demonstration purposes.</p>
          <p className="inline-flex items-center gap-1">
            Crafted with <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" /> using React, TypeScript &amp; Vite
          </p>
        </div>
      </div>
    </footer>
  );
}
