import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Check,
  Clock,
  ExternalLink,
  Heart,
  Loader2,
  Play,
  Sparkles,
  Star,
  Tv,
  Users,
} from 'lucide-react';
import { getAnimeDetail } from '../services/animeApi';
import type { AnimeDetail, AnimeTrailer, WatchStatus } from '../types/anime';
import { useCollection } from '../context/CollectionContext';
import {
  formatCompactNumber,
  formatCountdown,
  formatFormat,
  formatScore,
  formatSeason,
  formatSource,
  formatStatus,
} from '../utils/format';
import { StarRating } from '../components/StarRating';
import { HorizontalShelf } from '../components/HorizontalShelf';
import { EmptyState } from '../components/EmptyState';

interface AnimeDetailPageProps {
  onPlayTrailer: (trailer: AnimeTrailer, title: string) => void;
}

export function AnimeDetailPage({ onPlayTrailer }: AnimeDetailPageProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [anime, setAnime] = useState<AnimeDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandSynopsis, setExpandSynopsis] = useState(false);

  const {
    getWatchlistEntry,
    addToWatchlist,
    updateWatchlistStatus,
    removeFromWatchlist,
    isFavorite,
    toggleFavorite,
    getUserRating,
    setUserRating,
  } = useCollection();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    const numericId = Number(id);
    if (!numericId) {
      setError('Invalid anime ID.');
      setLoading(false);
      return;
    }

    let alive = true;
    setLoading(true);
    setError(null);
    setExpandSynopsis(false);
    getAnimeDetail(numericId)
      .then((data) => {
        if (alive) setAnime(data);
      })
      .catch(() => {
        if (alive) setError('Could not load details for this anime right now.');
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 pt-20 text-[var(--text-muted)]">
        <Loader2 className="h-9 w-9 animate-spin text-violet-400" />
        <p className="text-sm font-semibold">Loading anime dossier...</p>
      </div>
    );
  }

  if (error || !anime) {
    return (
      <div className="min-h-screen pt-28 px-4">
        <EmptyState
          icon={<Tv className="h-7 w-7" />}
          title="Anime not found"
          description={error || 'The requested title could not be retrieved from the live API.'}
          actionLabel="Back to Home"
          actionTo="/"
        />
      </div>
    );
  }

  const entry = getWatchlistEntry(anime.id);
  const fav = isFavorite(anime.id);
  const myRating = getUserRating(anime.id);
  const accent = anime.accentColor || '#8b5cf6';

  return (
    <div className="min-h-screen pb-20">
      {/* Full-bleed Backdrop Banner */}
      <div className="relative h-[340px] sm:h-[400px] lg:h-[450px] w-full overflow-hidden">
        <img
          src={anime.bannerImage || anime.coverImage}
          alt={anime.title}
          className="h-full w-full object-cover object-center"
        />
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, rgba(7,7,13,0.45) 0%, rgba(7,7,13,0.68) 55%, var(--bg-primary) 100%)`,
          }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-25 mix-blend-screen"
          style={{
            background: `radial-gradient(circle at 25% 50%, ${accent}, transparent 60%)`,
          }}
        />

        {/* Back Button */}
        <div className="absolute left-4 right-4 top-20 sm:top-24 mx-auto max-w-[1440px] sm:px-6 lg:px-10">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 rounded-full bg-black/55 px-4 py-2 text-xs font-bold text-white backdrop-blur-md border border-white/15 transition hover:bg-black/80 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
        </div>
      </div>

      {/* Main Content Container */}
      <div className="relative z-10 mx-auto -mt-44 sm:-mt-52 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Poster & Actions */}
          <div className="lg:col-span-3 flex flex-col items-center lg:items-stretch">
            <div className="w-48 sm:w-56 lg:w-full overflow-hidden rounded-3xl border-2 border-white/20 shadow-2xl shadow-black/60 bg-[var(--bg-card)]">
              <img
                src={anime.coverImage}
                alt={anime.title}
                className="aspect-[2/3] w-full object-cover"
              />
            </div>

            {/* Action Buttons */}
            <div className="mt-5 w-full max-w-xs lg:max-w-none space-y-2.5">
              {entry ? (
                <div className="flex gap-2">
                  <select
                    value={entry.status}
                    onChange={(e) => updateWatchlistStatus(anime.id, e.target.value as WatchStatus)}
                    aria-label="Watchlist status"
                    className="flex-1 rounded-2xl border border-violet-500/40 bg-violet-600/20 px-4 py-3 text-sm font-bold text-violet-300 focus:outline-none"
                  >
                    <option value="WATCHING" className="bg-slate-900">Watching</option>
                    <option value="PLANNING" className="bg-slate-900">Plan to Watch</option>
                    <option value="COMPLETED" className="bg-slate-900">Completed</option>
                    <option value="PAUSED" className="bg-slate-900">On Hold</option>
                    <option value="DROPPED" className="bg-slate-900">Dropped</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => removeFromWatchlist(anime.id)}
                    title="Remove from Watchlist"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-violet-500/30 bg-violet-600 text-white hover:bg-rose-600 hover:border-rose-500 transition cursor-pointer"
                  >
                    <Check className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => addToWatchlist(anime, 'PLANNING')}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 px-5 py-3 text-sm font-extrabold text-white shadow-xl shadow-violet-600/30 transition hover:brightness-110 active:scale-95 cursor-pointer"
                >
                  <Bookmark className="h-4 w-4" />
                  Add to Watchlist
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleFavorite(anime)}
                className={`flex w-full items-center justify-center gap-2 rounded-2xl border px-5 py-3 text-sm font-bold transition active:scale-95 cursor-pointer ${
                  fav
                    ? 'border-rose-500/50 bg-rose-500 text-white shadow-lg shadow-rose-500/25'
                    : 'border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-primary)] hover:border-rose-400 hover:text-rose-400'
                }`}
              >
                <Heart className={`h-4 w-4 ${fav ? 'fill-white' : ''}`} />
                {fav ? 'Favorited' : 'Add to Favorites'}
              </button>

              {anime.trailer && (
                <button
                  type="button"
                  onClick={() => onPlayTrailer(anime.trailer!, anime.title)}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-extrabold text-slate-950 shadow-lg transition hover:bg-cyan-300 active:scale-95 cursor-pointer"
                >
                  <Play className="h-4 w-4 fill-slate-950" />
                  Watch Official Trailer
                </button>
              )}
            </div>

            {/* Metadata Sidebar Card */}
            <div className="mt-5 w-full max-w-xs lg:max-w-none glass-panel rounded-2xl p-4 space-y-3 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Format</span>
                <span className="font-bold text-[var(--text-primary)]">{formatFormat(anime.format)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Episodes</span>
                <span className="font-bold text-[var(--text-primary)]">{anime.episodes ?? 'Ongoing'}</span>
              </div>
              {anime.duration && (
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Duration</span>
                  <span className="font-bold text-[var(--text-primary)]">{anime.duration} min / ep</span>
                </div>
              )}
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Status</span>
                <span className="font-bold text-emerald-400">{formatStatus(anime.status)}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[var(--text-muted)]">Season</span>
                <span className="font-bold text-[var(--text-primary)]">
                  {formatSeason(anime.season, anime.seasonYear)}
                </span>
              </div>
              {anime.studios.length > 0 && (
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Studio</span>
                  <span className="font-bold text-[var(--text-primary)] text-right">
                    {anime.studios.join(', ')}
                  </span>
                </div>
              )}
              {anime.source && (
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Source</span>
                  <span className="font-bold text-[var(--text-primary)]">{formatSource(anime.source)}</span>
                </div>
              )}
              {anime.startDate && (
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--text-muted)]">Aired</span>
                  <span className="font-bold text-[var(--text-primary)] text-right">{anime.startDate}</span>
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Main Details */}
          <div className="lg:col-span-9 pt-2 lg:pt-20 space-y-8">
            {/* Title Block */}
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-extrabold text-amber-400">
                  <Star className="h-3.5 w-3.5 fill-amber-400" />
                  {formatScore(anime.score)} / 10
                </span>
                {anime.rank && (
                  <span className="rounded-full bg-violet-500/15 border border-violet-500/30 px-3 py-1 text-xs font-bold text-violet-300">
                    Ranked #{anime.rank}
                  </span>
                )}
                {anime.popularity && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-card)] border border-[var(--border-subtle)] px-3 py-1 text-xs font-semibold text-[var(--text-secondary)]">
                    <Users className="h-3.5 w-3.5 text-cyan-400" />
                    {formatCompactNumber(anime.popularity)} fans
                  </span>
                )}
                {anime.nextAiringEpisode && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-3 py-1 text-xs font-bold text-emerald-400">
                    <Clock className="h-3.5 w-3.5" />
                    Ep {anime.nextAiringEpisode.episode} in {formatCountdown(anime.nextAiringEpisode.airingAt)}
                  </span>
                )}
              </div>

              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[var(--text-primary)] leading-[1.08]">
                {anime.title}
              </h1>

              {(anime.titleRomaji && anime.titleRomaji !== anime.title) || anime.titleNative ? (
                <p className="mt-2 text-sm text-[var(--text-muted)]">
                  {anime.titleRomaji && anime.titleRomaji !== anime.title ? anime.titleRomaji : ''}
                  {anime.titleRomaji && anime.titleRomaji !== anime.title && anime.titleNative ? ' • ' : ''}
                  {anime.titleNative && (
                    <span style={{ fontFamily: 'var(--font-jp)' }}>{anime.titleNative}</span>
                  )}
                </p>
              ) : null}

              {/* Genres & Tags */}
              <div className="mt-4 flex flex-wrap gap-2">
                {anime.genres.map((g) => (
                  <Link
                    key={g}
                    to={`/explore?genre=${encodeURIComponent(g)}`}
                    className="rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-bold text-violet-400 transition hover:bg-violet-500/20"
                  >
                    {g}
                  </Link>
                ))}
                {anime.tags?.slice(0, 4).map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-1 text-xs font-semibold text-[var(--text-muted)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Interactive Star Rating Widget */}
            <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-sm font-bold text-[var(--text-primary)] flex items-center gap-1.5">
                  <Sparkles className="h-4 w-4 text-amber-400" />
                  Rate this Anime
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Saved privately to your personal AnimeVerse profile
                </p>
              </div>
              <StarRating value={myRating} onChange={(stars) => setUserRating(anime.id, stars)} size={24} />
            </div>

            {/* Synopsis */}
            <section className="glass-panel rounded-3xl p-5 sm:p-7">
              <h2 className="font-display text-lg font-extrabold text-[var(--text-primary)] mb-3">
                Synopsis
              </h2>
              <p
                className={`text-sm sm:text-[15px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-line ${
                  !expandSynopsis ? 'line-clamp-4' : ''
                }`}
              >
                {anime.description}
              </p>
              {anime.description.length > 320 && (
                <button
                  type="button"
                  onClick={() => setExpandSynopsis((e) => !e)}
                  className="mt-3 text-xs font-bold text-violet-400 hover:underline cursor-pointer"
                >
                  {expandSynopsis ? 'Show less' : 'Read full synopsis'}
                </button>
              )}

              {anime.externalLinks.length > 0 && (
                <div className="mt-5 flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
                  {anime.externalLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-primary)] px-3 py-1.5 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-cyan-400 hover:text-cyan-400"
                    >
                      {link.site}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ))}
                </div>
              )}
            </section>

            {/* Characters & Voice Actors */}
            {anime.characters.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] mb-4">
                  Characters &amp; Japanese Cast
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
                  {anime.characters.map((ch) => (
                    <div
                      key={ch.id}
                      className="flex items-center justify-between gap-2 overflow-hidden rounded-2xl surface-card p-2"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <img
                          src={ch.image}
                          alt={ch.name}
                          loading="lazy"
                          className="h-16 w-12 rounded-xl object-cover shrink-0 bg-slate-800"
                        />
                        <div className="min-w-0">
                          <div className="font-display text-xs font-bold text-[var(--text-primary)] truncate">
                            {ch.name}
                          </div>
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-violet-400">
                            {ch.role}
                          </div>
                        </div>
                      </div>

                      {ch.voiceActor && (
                        <div className="flex items-center gap-2 min-w-0 text-right">
                          <div className="min-w-0">
                            <div className="text-xs font-semibold text-[var(--text-secondary)] truncate">
                              {ch.voiceActor.name}
                            </div>
                            <div className="text-[10px] text-[var(--text-muted)]">JP VA</div>
                          </div>
                          {ch.voiceActor.image && (
                            <img
                              src={ch.voiceActor.image}
                              alt={ch.voiceActor.name}
                              loading="lazy"
                              className="h-16 w-12 rounded-xl object-cover shrink-0 bg-slate-800"
                            />
                          )}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Related Seasons / Movies */}
            {anime.relations.length > 0 && (
              <section>
                <h2 className="font-display text-xl font-extrabold text-[var(--text-primary)] mb-4">
                  Related Anime
                </h2>
                <div className="no-scrollbar flex gap-3 overflow-x-auto pb-2">
                  {anime.relations.map((rel) => (
                    <Link
                      key={`${rel.relationType}-${rel.anime.id}`}
                      to={`/anime/${rel.anime.id}`}
                      className="group flex w-64 shrink-0 items-center gap-3 rounded-2xl surface-card p-2.5 transition hover:border-violet-500/45"
                    >
                      <img
                        src={rel.anime.coverImage}
                        alt={rel.anime.title}
                        loading="lazy"
                        className="h-20 w-14 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-cyan-400">
                          {rel.relationType}
                        </span>
                        <h3 className="font-display text-xs font-bold text-[var(--text-primary)] line-clamp-2 group-hover:text-violet-400">
                          {rel.anime.title}
                        </h3>
                        <span className="text-[11px] text-[var(--text-muted)]">
                          {formatFormat(rel.anime.format)}
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Recommendations */}
            {anime.recommendations.length > 0 && (
              <HorizontalShelf
                title="Because You Viewed This"
                subtitle="Community-matched recommendations with a similar vibe"
                icon={<Sparkles className="h-5 w-5 text-fuchsia-400" />}
                items={anime.recommendations}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
