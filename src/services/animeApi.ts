import type {
  AiringScheduleItem,
  AnimeCharacter,
  AnimeDetail,
  AnimeRelation,
  AnimeSummary,
  FilterState,
} from '../types/anime';
import { getCurrentSeasonInfo, getNextSeasonInfo, stripHtml } from '../utils/format';

const ANILIST_ENDPOINT = 'https://graphql.anilist.co';
const JIKAN_ENDPOINT = 'https://api.jikan.moe/v4';

const CACHE_PREFIX = 'animeverse_cache_v2_';
const DEFAULT_TTL_MS = 1000 * 60 * 10; // 10 minutes

const memCache = new Map<string, { expiresAt: number; data: unknown }>();

function getCache<T>(key: string): T | null {
  const mem = memCache.get(key);
  if (mem && mem.expiresAt > Date.now()) {
    return mem.data as T;
  }
  try {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { expiresAt: number; data: T };
    if (parsed.expiresAt > Date.now()) {
      memCache.set(key, parsed);
      return parsed.data;
    }
    localStorage.removeItem(CACHE_PREFIX + key);
  } catch {
    // ignore storage quota errors
  }
  return null;
}

function setCache<T>(key: string, data: T, ttlMs = DEFAULT_TTL_MS): void {
  const entry = { expiresAt: Date.now() + ttlMs, data };
  memCache.set(key, entry);
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
  } catch {
    // ignore quota errors
  }
}

async function fetchAniList<T>(query: string, variables: Record<string, unknown> = {}): Promise<T> {
  const res = await fetch(ANILIST_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify({ query, variables }),
  });

  if (!res.ok) {
    throw new Error(`AniList HTTP ${res.status}`);
  }

  const json = (await res.json()) as { data?: T; errors?: Array<{ message: string }> };
  if (json.errors?.length) {
    throw new Error(json.errors[0].message);
  }
  if (!json.data) {
    throw new Error('AniList returned empty data');
  }
  return json.data;
}

// ---------- GraphQL Fragments ----------
const MEDIA_SUMMARY_FIELDS = `
  id
  idMal
  title {
    english
    romaji
    native
  }
  coverImage {
    extraLarge
    large
    color
  }
  bannerImage
  description(asHtml: false)
  format
  status
  episodes
  duration
  season
  seasonYear
  averageScore
  popularity
  favourites
  genres
  tags {
    name
    rank
    isMediaSpoiler
  }
  studios(isMain: true) {
    nodes {
      name
    }
  }
  source
  isAdult
  trailer {
    id
    site
    thumbnail
  }
  nextAiringEpisode {
    airingAt
    timeUntilAiring
    episode
  }
`;

// ---------- Mappers ----------
interface AniListMediaRaw {
  id: number;
  idMal?: number | null;
  title?: { english?: string | null; romaji?: string | null; native?: string | null };
  coverImage?: { extraLarge?: string | null; large?: string | null; color?: string | null };
  bannerImage?: string | null;
  description?: string | null;
  format?: string | null;
  status?: string | null;
  episodes?: number | null;
  duration?: number | null;
  season?: string | null;
  seasonYear?: number | null;
  averageScore?: number | null;
  meanScore?: number | null;
  popularity?: number | null;
  favourites?: number | null;
  genres?: string[];
  tags?: Array<{ name: string; rank?: number; isMediaSpoiler?: boolean }>;
  studios?: { nodes?: Array<{ name: string }> };
  source?: string | null;
  isAdult?: boolean;
  trailer?: { id: string; site: string; thumbnail?: string } | null;
  nextAiringEpisode?: { airingAt: number; timeUntilAiring: number; episode: number } | null;
  startDate?: { year?: number; month?: number; day?: number } | null;
  endDate?: { year?: number; month?: number; day?: number } | null;
  hashtag?: string | null;
  rankings?: Array<{ rank: number; type: string; allTime?: boolean; context?: string }>;
  externalLinks?: Array<{ site: string; url: string }>;
  characters?: {
    edges?: Array<{
      role?: string;
      node: { id: number; name?: { full?: string }; image?: { large?: string; medium?: string } };
      voiceActors?: Array<{ id: number; name?: { full?: string }; image?: { medium?: string }; languageV2?: string }>;
    }>;
  };
  relations?: {
    edges?: Array<{
      relationType?: string;
      node: AniListMediaRaw & { type?: string };
    }>;
  };
  recommendations?: {
    nodes?: Array<{
      mediaRecommendation?: AniListMediaRaw | null;
    }>;
  };
}

function mapAniListSummary(raw: AniListMediaRaw, rank?: number): AnimeSummary {
  const title = raw.title?.english || raw.title?.romaji || raw.title?.native || 'Untitled';
  const topRatedRank = raw.rankings?.find((r) => r.type === 'RATED' && r.allTime)?.rank;
  return {
    id: raw.id,
    idMal: raw.idMal ?? null,
    sourceApi: 'anilist',
    title,
    titleEnglish: raw.title?.english ?? null,
    titleRomaji: raw.title?.romaji ?? null,
    titleNative: raw.title?.native ?? null,
    coverImage: raw.coverImage?.extraLarge || raw.coverImage?.large || '',
    bannerImage: raw.bannerImage ?? null,
    accentColor: raw.coverImage?.color ?? '#8b5cf6',
    description: stripHtml(raw.description),
    format: raw.format ?? 'TV',
    status: raw.status ?? 'FINISHED',
    episodes: raw.episodes ?? null,
    duration: raw.duration ?? null,
    season: raw.season ?? null,
    seasonYear: raw.seasonYear ?? null,
    score: raw.averageScore ? Number((raw.averageScore / 10).toFixed(1)) : null,
    popularity: raw.popularity ?? null,
    favourites: raw.favourites ?? null,
    rank: rank ?? topRatedRank ?? null,
    genres: raw.genres ?? [],
    tags: (raw.tags ?? [])
      .filter((t) => !t.isMediaSpoiler && (t.rank ?? 0) >= 60)
      .slice(0, 6)
      .map((t) => t.name),
    studios: (raw.studios?.nodes ?? []).map((s) => s.name),
    source: raw.source ?? null,
    isAdult: Boolean(raw.isAdult),
    trailer: raw.trailer ?? null,
    nextAiringEpisode: raw.nextAiringEpisode ?? null,
  };
}

function formatDateParts(d?: { year?: number; month?: number; day?: number } | null): string | null {
  if (!d?.year) return null;
  const parts = [d.year];
  if (d.month) parts.push(d.month);
  if (d.day) parts.push(d.day);
  if (parts.length === 1) return String(d.year);
  const dt = new Date(d.year, (d.month ?? 1) - 1, d.day ?? 1);
  return dt.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: d.day ? 'numeric' : undefined });
}

interface JikanAnimeRaw {
  mal_id: number;
  title: string;
  title_english?: string | null;
  title_japanese?: string | null;
  images?: {
    jpg?: { large_image_url?: string; image_url?: string };
    webp?: { large_image_url?: string; image_url?: string };
  };
  trailer?: { youtube_id?: string | null; images?: { maximum_image_url?: string } };
  type?: string | null;
  source?: string | null;
  episodes?: number | null;
  status?: string | null;
  score?: number | null;
  rank?: number | null;
  popularity?: number | null;
  favorites?: number | null;
  synopsis?: string | null;
  season?: string | null;
  year?: number | null;
  genres?: Array<{ name: string }>;
  studios?: Array<{ name: string }>;
}

function mapJikanStatus(status?: string | null): string {
  if (!status) return 'FINISHED';
  const low = status.toLowerCase();
  if (low.includes('currently')) return 'RELEASING';
  if (low.includes('not yet')) return 'NOT_YET_RELEASED';
  return 'FINISHED';
}

function mapJikanFormat(type?: string | null): string {
  if (!type) return 'TV';
  const up = type.toUpperCase();
  if (up === 'MOVIE' || up === 'OVA' || up === 'ONA' || up === 'SPECIAL' || up === 'MUSIC') return up;
  return 'TV';
}

function mapJikanSummary(raw: JikanAnimeRaw, rankOverride?: number): AnimeSummary {
  return {
    id: raw.mal_id,
    idMal: raw.mal_id,
    sourceApi: 'jikan',
    title: raw.title_english || raw.title,
    titleEnglish: raw.title_english ?? null,
    titleRomaji: raw.title,
    titleNative: raw.title_japanese ?? null,
    coverImage:
      raw.images?.webp?.large_image_url ||
      raw.images?.jpg?.large_image_url ||
      raw.images?.jpg?.image_url ||
      '',
    bannerImage: raw.trailer?.images?.maximum_image_url || null,
    accentColor: '#8b5cf6',
    description: stripHtml(raw.synopsis),
    format: mapJikanFormat(raw.type),
    status: mapJikanStatus(raw.status),
    episodes: raw.episodes ?? null,
    duration: null,
    season: raw.season ? raw.season.toUpperCase() : null,
    seasonYear: raw.year ?? null,
    score: raw.score ? Number(raw.score.toFixed(1)) : null,
    popularity: raw.popularity ?? null,
    favourites: raw.favorites ?? null,
    rank: rankOverride ?? raw.rank ?? null,
    genres: (raw.genres ?? []).map((g) => g.name),
    studios: (raw.studios ?? []).map((s) => s.name),
    source: raw.source ?? null,
    trailer: raw.trailer?.youtube_id
      ? { id: raw.trailer.youtube_id, site: 'youtube', thumbnail: raw.trailer.images?.maximum_image_url }
      : null,
  };
}

// ---------- Home Feed (single batched AniList request!) ----------
export interface HomeFeedData {
  trending: AnimeSummary[];
  airingNow: AnimeSummary[];
  topRated: AnimeSummary[];
  upcoming: AnimeSummary[];
  popularMovies: AnimeSummary[];
  sourceApi: 'anilist' | 'jikan';
}

export async function getHomeFeed(): Promise<HomeFeedData> {
  const cacheKey = 'home_feed_v2';
  const cached = getCache<HomeFeedData>(cacheKey);
  if (cached) return cached;

  const current = getCurrentSeasonInfo();
  const next = getNextSeasonInfo();

  const query = `
    query HomeFeed($season: MediaSeason, $year: Int, $nextSeason: MediaSeason, $nextYear: Int) {
      trending: Page(page: 1, perPage: 16) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
      airingNow: Page(page: 1, perPage: 16) {
        media(type: ANIME, season: $season, seasonYear: $year, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
      topRated: Page(page: 1, perPage: 16) {
        media(type: ANIME, sort: SCORE_DESC, isAdult: false) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
      upcoming: Page(page: 1, perPage: 16) {
        media(type: ANIME, season: $nextSeason, seasonYear: $nextYear, sort: POPULARITY_DESC, isAdult: false) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
      popularMovies: Page(page: 1, perPage: 14) {
        media(type: ANIME, format: MOVIE, sort: SCORE_DESC, isAdult: false) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
    }
  `;

  try {
    const data = await fetchAniList<{
      trending: { media: AniListMediaRaw[] };
      airingNow: { media: AniListMediaRaw[] };
      topRated: { media: AniListMediaRaw[] };
      upcoming: { media: AniListMediaRaw[] };
      popularMovies: { media: AniListMediaRaw[] };
    }>(query, {
      season: current.season,
      year: current.year,
      nextSeason: next.season,
      nextYear: next.year,
    });

    const result: HomeFeedData = {
      trending: data.trending.media.map((m, i) => mapAniListSummary(m, i + 1)),
      airingNow: data.airingNow.media.map((m) => mapAniListSummary(m)),
      topRated: data.topRated.media.map((m, i) => mapAniListSummary(m, i + 1)),
      upcoming: data.upcoming.media.map((m) => mapAniListSummary(m)),
      popularMovies: data.popularMovies.media.map((m) => mapAniListSummary(m)),
      sourceApi: 'anilist',
    };
    setCache(cacheKey, result, 1000 * 60 * 12);
    return result;
  } catch (err) {
    console.warn('AniList home feed failed, falling back to Jikan v4:', err);
    const [topRes, seasonRes] = await Promise.all([
      fetch(`${JIKAN_ENDPOINT}/top/anime?limit=16`).then((r) => r.json()) as Promise<{ data: JikanAnimeRaw[] }>,
      fetch(`${JIKAN_ENDPOINT}/seasons/now?limit=16`).then((r) => r.json()) as Promise<{ data: JikanAnimeRaw[] }>,
    ]);
    const top = (topRes.data ?? []).map((m, i) => mapJikanSummary(m, i + 1));
    const airing = (seasonRes.data ?? []).map((m) => mapJikanSummary(m));
    const result: HomeFeedData = {
      trending: airing.slice(0, 14).length ? airing.slice(0, 14) : top,
      airingNow: airing,
      topRated: top,
      upcoming: [],
      popularMovies: top.filter((m) => m.format === 'MOVIE'),
      sourceApi: 'jikan',
    };
    setCache(cacheKey, result, 1000 * 60 * 5);
    return result;
  }
}

// ---------- Explore / Search / Filtered Queries ----------
export interface PagedAnimeResult {
  items: AnimeSummary[];
  hasNextPage: boolean;
  total: number;
  currentPage: number;
}

export async function searchAnime(
  filters: Partial<FilterState>,
  page = 1,
  perPage = 24
): Promise<PagedAnimeResult> {
  const cacheKey = `explore_${JSON.stringify({ ...filters, page, perPage })}`;
  const cached = getCache<PagedAnimeResult>(cacheKey);
  if (cached) return cached;

  const variables: Record<string, unknown> = {
    page,
    perPage,
    sort: [filters.sort || 'POPULARITY_DESC'],
  };

  if (filters.search?.trim()) variables.search = filters.search.trim();
  if (filters.genre && filters.genre !== 'ALL') variables.genre = filters.genre;
  if (filters.format && filters.format !== 'ALL') variables.format = filters.format;
  if (filters.status && filters.status !== 'ALL') variables.status = filters.status;
  if (filters.season && filters.season !== 'ALL') variables.season = filters.season;
  if (filters.year && filters.year !== 'ALL') variables.seasonYear = Number(filters.year);

  const query = `
    query SearchAnime(
      $page: Int
      $perPage: Int
      $search: String
      $genre: String
      $format: MediaFormat
      $status: MediaStatus
      $season: MediaSeason
      $seasonYear: Int
      $sort: [MediaSort]
    ) {
      Page(page: $page, perPage: $perPage) {
        pageInfo {
          total
          currentPage
          hasNextPage
        }
        media(
          type: ANIME
          isAdult: false
          search: $search
          genre: $genre
          format: $format
          status: $status
          season: $season
          seasonYear: $seasonYear
          sort: $sort
        ) {
          ${MEDIA_SUMMARY_FIELDS}
        }
      }
    }
  `;

  try {
    const data = await fetchAniList<{
      Page: {
        pageInfo: { total: number; currentPage: number; hasNextPage: boolean };
        media: AniListMediaRaw[];
      };
    }>(query, variables);

    const startRank = (page - 1) * perPage;
    const result: PagedAnimeResult = {
      items: data.Page.media.map((m, i) =>
        mapAniListSummary(m, filters.sort === 'SCORE_DESC' ? startRank + i + 1 : undefined)
      ),
      hasNextPage: data.Page.pageInfo.hasNextPage,
      total: data.Page.pageInfo.total ?? data.Page.media.length,
      currentPage: data.Page.pageInfo.currentPage,
    };
    setCache(cacheKey, result, 1000 * 60 * 8);
    return result;
  } catch (err) {
    console.warn('AniList search failed, falling back to Jikan v4:', err);
    const params = new URLSearchParams({
      page: String(page),
      limit: String(Math.min(perPage, 25)),
      sfw: 'true',
    });
    if (filters.search?.trim()) params.set('q', filters.search.trim());
    if (filters.format && filters.format !== 'ALL') params.set('type', filters.format.toLowerCase());
    if (filters.sort === 'SCORE_DESC') params.set('order_by', 'score');
    const res = await fetch(`${JIKAN_ENDPOINT}/anime?${params.toString()}`);
    const json = (await res.json()) as {
      data?: JikanAnimeRaw[];
      pagination?: { has_next_page?: boolean; items?: { total?: number } };
    };
    const result: PagedAnimeResult = {
      items: (json.data ?? []).map((m, i) => mapJikanSummary(m, (page - 1) * perPage + i + 1)),
      hasNextPage: Boolean(json.pagination?.has_next_page),
      total: json.pagination?.items?.total ?? 0,
      currentPage: page,
    };
    return result;
  }
}

// ---------- Anime Detail ----------
export async function getAnimeDetail(id: number): Promise<AnimeDetail> {
  const cacheKey = `detail_${id}`;
  const cached = getCache<AnimeDetail>(cacheKey);
  if (cached) return cached;

  const query = `
    query AnimeDetail($id: Int) {
      Media(id: $id, type: ANIME) {
        ${MEDIA_SUMMARY_FIELDS}
        meanScore
        startDate { year month day }
        endDate { year month day }
        hashtag
        rankings {
          rank
          type
          allTime
          context
        }
        externalLinks {
          site
          url
        }
        characters(sort: [ROLE, RELEVANCE, ID], perPage: 12) {
          edges {
            role
            node {
              id
              name { full }
              image { large medium }
            }
            voiceActors(language: JAPANESE, sort: [RELEVANCE, ID]) {
              id
              name { full }
              image { medium }
              languageV2
            }
          }
        }
        relations {
          edges {
            relationType(version: 2)
            node {
              type
              ${MEDIA_SUMMARY_FIELDS}
            }
          }
        }
        recommendations(sort: [RATING_DESC], perPage: 12) {
          nodes {
            mediaRecommendation {
              ${MEDIA_SUMMARY_FIELDS}
            }
          }
        }
      }
    }
  `;

  const data = await fetchAniList<{ Media: AniListMediaRaw }>(query, { id });
  const raw = data.Media;
  const base = mapAniListSummary(raw);

  const characters: AnimeCharacter[] = (raw.characters?.edges ?? []).map((edge) => {
    const va = edge.voiceActors?.[0];
    return {
      id: edge.node.id,
      name: edge.node.name?.full || 'Unknown',
      role: edge.role || 'SUPPORTING',
      image: edge.node.image?.large || edge.node.image?.medium || '',
      voiceActor: va
        ? {
            id: va.id,
            name: va.name?.full || 'Unknown',
            image: va.image?.medium,
            language: va.languageV2 || 'Japanese',
          }
        : undefined,
    };
  });

  const relations: AnimeRelation[] = (raw.relations?.edges ?? [])
    .filter((e) => e.node && e.node.type === 'ANIME' && !e.node.isAdult)
    .slice(0, 10)
    .map((e) => ({
      relationType: (e.relationType || 'RELATED').replace(/_/g, ' '),
      anime: mapAniListSummary(e.node),
    }));

  const recommendations: AnimeSummary[] = (raw.recommendations?.nodes ?? [])
    .map((n) => n.mediaRecommendation)
    .filter((m): m is AniListMediaRaw => Boolean(m && !m.isAdult))
    .map((m) => mapAniListSummary(m));

  const detail: AnimeDetail = {
    ...base,
    characters,
    relations,
    recommendations,
    externalLinks: (raw.externalLinks ?? []).slice(0, 6),
    startDate: formatDateParts(raw.startDate),
    endDate: formatDateParts(raw.endDate),
    hashtag: raw.hashtag ?? null,
    averageScoreRaw: raw.averageScore ?? null,
    meanScoreRaw: raw.meanScore ?? null,
  };

  setCache(cacheKey, detail, 1000 * 60 * 15);
  return detail;
}

// ---------- Weekly Airing Schedule ----------
export async function getWeeklySchedule(): Promise<AiringScheduleItem[]> {
  const cacheKey = 'weekly_schedule_v2';
  const cached = getCache<AiringScheduleItem[]>(cacheKey);
  if (cached) return cached;

  // Start of current week (Monday 00:00 local)
  const now = new Date();
  const day = now.getDay(); // 0=Sun..6=Sat
  const diffToMon = day === 0 ? -6 : 1 - day;
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMon, 0, 0, 0);
  const startSec = Math.floor(start.getTime() / 1000);
  const endSec = startSec + 7 * 86400 - 1;

  const query = `
    query WeeklySchedule($page: Int, $start: Int, $end: Int) {
      Page(page: $page, perPage: 50) {
        pageInfo { hasNextPage }
        airingSchedules(airingAt_greater: $start, airingAt_lesser: $end, sort: TIME) {
          id
          airingAt
          episode
          media {
            ${MEDIA_SUMMARY_FIELDS}
          }
        }
      }
    }
  `;

  try {
    const [p1, p2] = await Promise.all([
      fetchAniList<{
        Page: {
          airingSchedules: Array<{
            id: number;
            airingAt: number;
            episode: number;
            media: AniListMediaRaw;
          }>;
        };
      }>(query, { page: 1, start: startSec, end: endSec }),
      fetchAniList<{
        Page: {
          airingSchedules: Array<{
            id: number;
            airingAt: number;
            episode: number;
            media: AniListMediaRaw;
          }>;
        };
      }>(query, { page: 2, start: startSec, end: endSec }),
    ]);

    const combined = [...p1.Page.airingSchedules, ...p2.Page.airingSchedules]
      .filter((s) => s.media && !s.media.isAdult)
      .map((s) => ({
        id: s.id,
        airingAt: s.airingAt,
        episode: s.episode,
        anime: mapAniListSummary(s.media),
      }));

    // Sort each day cleanly by popularity later, keep chronological order by default
    setCache(cacheKey, combined, 1000 * 60 * 15);
    return combined;
  } catch (err) {
    console.warn('Weekly schedule fetch failed:', err);
    return [];
  }
}

// ---------- Random "Surprise Me" Anime ----------
export async function getRandomGreatAnime(): Promise<AnimeSummary> {
  const randomPage = Math.floor(Math.random() * 12) + 1;
  const res = await searchAnime(
    { sort: 'SCORE_DESC' },
    randomPage,
    12
  );
  const pool = res.items.filter((a) => !a.isAdult);
  if (pool.length === 0) {
    throw new Error('Could not pick a random anime');
  }
  return pool[Math.floor(Math.random() * pool.length)];
}

// ---------- Genre Backdrop Samples ----------
export async function getGenreShowcaseImages(): Promise<Record<string, string>> {
  const cacheKey = 'genre_backdrops_v2';
  const cached = getCache<Record<string, string>>(cacheKey);
  if (cached) return cached;

  try {
    const res = await searchAnime({ sort: 'POPULARITY_DESC' }, 1, 50);
    const map: Record<string, string> = {};
    for (const anime of res.items) {
      const img = anime.bannerImage || anime.coverImage;
      if (!img) continue;
      for (const g of anime.genres) {
        if (!map[g]) map[g] = img;
      }
    }
    setCache(cacheKey, map, 1000 * 60 * 60);
    return map;
  } catch {
    return {};
  }
}
