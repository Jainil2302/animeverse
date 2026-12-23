import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, LayoutGrid } from 'lucide-react';
import { GENRES } from '../data/genres';
import { getGenreShowcaseImages } from '../services/animeApi';

export function GenresPage() {
  const [backdrops, setBackdrops] = useState<Record<string, string>>({});

  useEffect(() => {
    getGenreShowcaseImages().then(setBackdrops).catch(() => {});
  }, []);

  return (
    <div className="ambient-mesh min-h-screen pt-24 pb-16">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="mb-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-1 text-xs font-bold text-violet-400 mb-3">
            <LayoutGrid className="h-3.5 w-3.5" />
            18 Curated Categories
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight text-[var(--text-primary)]">
            Browse by <span className="text-gradient">Genre</span>
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Jump straight into your favorite mood, from pulse-pounding shonen action to quiet iyashikei comfort.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {GENRES.map((genre) => {
            const bg = backdrops[genre.name];
            return (
              <Link
                key={genre.name}
                to={`/explore?genre=${encodeURIComponent(genre.name)}`}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-6 min-h-[190px] text-white shadow-xl transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl"
              >
                {/* Live sample backdrop */}
                {bg && (
                  <img
                    src={bg}
                    alt={genre.name}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                )}
                {/* Stylized gradient wash */}
                <div
                  className={`absolute inset-0 bg-gradient-to-br ${genre.gradient} ${
                    bg ? 'opacity-80 mix-blend-multiply' : 'opacity-100'
                  }`}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/30 to-black/15" />
                <div className="pointer-events-none absolute inset-0 manga-dots opacity-40" />

                {/* Top row */}
                <div className="relative z-10 flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-2xl backdrop-blur-md border border-white/20">
                      {genre.emoji}
                    </span>
                    <div>
                      <h2 className="font-display text-xl font-black tracking-tight">{genre.name}</h2>
                      <p
                        className="text-xs font-semibold text-white/80"
                        style={{ fontFamily: 'var(--font-jp)' }}
                      >
                        {genre.japanese}
                      </p>
                    </div>
                  </div>
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 backdrop-blur-md transition-transform group-hover:translate-x-1 group-hover:bg-white group-hover:text-slate-950">
                    <ArrowRight className="h-4 w-4" />
                  </div>
                </div>

                {/* Bottom copy */}
                <div className="relative z-10 mt-6">
                  <p className="text-xs sm:text-sm text-white/90 leading-relaxed line-clamp-2">
                    {genre.description}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {genre.featuredTags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white/90 backdrop-blur-sm border border-white/15"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
