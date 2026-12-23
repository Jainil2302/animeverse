import type { AnimeSummary, WatchlistEntry } from '../types/anime';
import { getRandomGreatAnime, getWeeklySchedule, searchAnime } from './animeApi';
import { GENRES } from '../data/genres';
import { getDayIndexMonFirst } from '../utils/format';

export interface AssistantReply {
  text: string;
  anime?: AnimeSummary[];
  suggestedPrompts?: string[];
  actionLink?: { label: string; to: string };
}

const MOOD_KEYWORDS: Array<{ keywords: string[]; genre: string; label: string }> = [
  { keywords: ['dark', 'gritty', 'brutal', 'bleak', 'gothic', 'grim'], genre: 'Psychological', label: 'dark psychological' },
  { keywords: ['cry', 'sad', 'emotional', 'feels', 'heartbreaking', 'tearjerker'], genre: 'Drama', label: 'deeply emotional drama' },
  { keywords: ['cozy', 'chill', 'relax', 'comfort', 'calm', 'wholesome', 'healing'], genre: 'Slice of Life', label: 'cozy slice-of-life' },
  { keywords: ['funny', 'laugh', 'hilarious', 'humor', 'comedy', 'gag'], genre: 'Comedy', label: 'comedy' },
  { keywords: ['love', 'romcom', 'romantic', 'romance', 'cute couple', 'dating'], genre: 'Romance', label: 'romance' },
  { keywords: ['hype', 'fight', 'battle', 'shonen', 'action', 'sakuga', 'epic'], genre: 'Action', label: 'high-energy action' },
  { keywords: ['magic', 'isekai', 'fantasy', 'dragon', 'sword', 'guild'], genre: 'Fantasy', label: 'fantasy' },
  { keywords: ['mind', 'smart', 'genius', 'detective', 'mystery', 'puzzle'], genre: 'Mystery', label: 'mystery' },
  { keywords: ['scary', 'horror', 'creepy', 'spooky', 'ghost'], genre: 'Horror', label: 'horror' },
  { keywords: ['space', 'cyberpunk', 'future', 'scifi', 'sci-fi', 'robot'], genre: 'Sci-Fi', label: 'sci-fi' },
  { keywords: ['mecha', 'gundam', 'giant robot'], genre: 'Mecha', label: 'mecha' },
  { keywords: ['sport', 'football', 'volleyball', 'basketball', 'boxing', 'race'], genre: 'Sports', label: 'sports' },
  { keywords: ['music', 'band', 'rock', 'sing', 'idol', 'concert'], genre: 'Music', label: 'music' },
  { keywords: ['thriller', 'suspense', 'intense', 'survival'], genre: 'Thriller', label: 'thriller' },
  { keywords: ['spirit', 'yokai', 'curse', 'demon', 'supernatural'], genre: 'Supernatural', label: 'supernatural' },
  { keywords: ['adventure', 'quest', 'journey', 'explore'], genre: 'Adventure', label: 'adventure' },
];

export const INITIAL_SUGGESTIONS = [
  'Top airing anime right now',
  'Dark fantasy like Attack on Titan',
  'What is airing today?',
  'Best anime movies of all time',
  'Cozy slice-of-life to relax',
  'Surprise me with a gem',
];

interface ContextSnapshot {
  watchlist: WatchlistEntry[];
  favoritesCount: number;
}

function detectGenre(query: string): { genre: string; label: string } | null {
  const low = query.toLowerCase();
  for (const g of GENRES) {
    if (low.includes(g.name.toLowerCase())) {
      return { genre: g.name, label: g.name.toLowerCase() };
    }
  }
  for (const m of MOOD_KEYWORDS) {
    if (m.keywords.some((k) => low.includes(k))) {
      return { genre: m.genre, label: m.label };
    }
  }
  return null;
}

export async function askAnimeVerseAI(rawQuery: string, ctx: ContextSnapshot): Promise<AssistantReply> {
  const q = rawQuery.trim();
  const low = q.toLowerCase();

  // Greeting
  if (/^(hi|hello|hey|yo|konnichiwa|ohayo)\b/.test(low)) {
    return {
      text: "Hey there! I'm the AnimeVerse AI Guide. Ask me for recommendations by mood, genre, format, or ask what's airing today — I pull live rankings straight from AniList!",
      suggestedPrompts: INITIAL_SUGGESTIONS.slice(0, 4),
    };
  }

  // Personal watchlist stats
  if (low.includes('watchlist') || low.includes('my list') || low.includes('my stats') || low.includes('my favorites')) {
    const watching = ctx.watchlist.filter((w) => w.status === 'WATCHING').length;
    const completed = ctx.watchlist.filter((w) => w.status === 'COMPLETED').length;
    const planning = ctx.watchlist.filter((w) => w.status === 'PLANNING').length;
    const totalEps = ctx.watchlist.reduce((sum, w) => sum + w.progress, 0);

    if (ctx.watchlist.length === 0 && ctx.favoritesCount === 0) {
      return {
        text: "Your AnimeVerse collection is still empty! Start by adding any anime to your Watchlist or hitting the heart icon to build your favorites.",
        actionLink: { label: 'Explore Trending', to: '/explore' },
        suggestedPrompts: ['Top airing anime right now', 'Surprise me with a gem'],
      };
    }

    return {
      text: `You have ${ctx.watchlist.length} anime in your Watchlist (${watching} watching, ${completed} completed, ${planning} planned), ${totalEps} episodes logged, and ${ctx.favoritesCount} favorites saved!`,
      actionLink: { label: 'Open Watchlist', to: '/watchlist' },
      suggestedPrompts: ['Recommend something similar to my mood', 'What is airing today?'],
    };
  }

  // Surprise me / random gem
  if (low.includes('surprise') || low.includes('random') || low.includes('hidden gem')) {
    const pick = await getRandomGreatAnime();
    return {
      text: `Fate chose **${pick.title}** (${pick.score ? `★ ${pick.score}` : 'Unrated'} · ${pick.format})! ${pick.description.slice(0, 140)}...`,
      anime: [pick],
      suggestedPrompts: ['Surprise me again', 'Top airing anime right now'],
    };
  }

  // Airing today / schedule
  if (low.includes('today') || low.includes('schedule') || low.includes('airing today') || low.includes('this week')) {
    const schedule = await getWeeklySchedule();
    const todayIdx = getDayIndexMonFirst(new Date());
    const todays = schedule
      .filter((item) => getDayIndexMonFirst(new Date(item.airingAt * 1000)) === todayIdx)
      .sort((a, b) => (b.anime.popularity ?? 0) - (a.anime.popularity ?? 0))
      .slice(0, 4)
      .map((s) => s.anime);

    if (todays.length > 0) {
      return {
        text: `Here are the most popular anime airing today on the live weekly schedule:`,
        anime: todays,
        actionLink: { label: 'View Full Schedule', to: '/schedule' },
        suggestedPrompts: ['Top airing anime right now', 'Best anime movies'],
      };
    }
    return {
      text: "I couldn't find upcoming slots for today specifically, so check out the full weekly calendar for every Mon–Sun simulcast!",
      actionLink: { label: 'Open Weekly Schedule', to: '/schedule' },
    };
  }

  // "Like X" query
  const likeMatch = q.match(/(?:like|similar to)\s+([a-z0-9\s:'\-!]+)/i);
  if (likeMatch?.[1]) {
    const refTitle = likeMatch[1].replace(/[?.!]+$/, '').trim();
    const searchRes = await searchAnime({ search: refTitle, sort: 'POPULARITY_DESC' }, 1, 1);
    const seed = searchRes.items[0];
    if (seed && seed.genres.length > 0) {
      const targetGenre = seed.genres[0];
      const recRes = await searchAnime({ genre: targetGenre, sort: 'SCORE_DESC' }, 1, 10);
      const filtered = recRes.items.filter((a) => a.id !== seed.id).slice(0, 4);
      return {
        text: `Because you like **${seed.title}** (${seed.genres.slice(0, 3).join(', ')}), here are top-rated ${targetGenre} picks with a similar energy:`,
        anime: filtered,
        actionLink: { label: `More ${targetGenre} Anime`, to: `/explore?genre=${encodeURIComponent(targetGenre)}` },
        suggestedPrompts: ['Top anime movies', 'Cozy slice-of-life to relax'],
      };
    }
  }

  // Best movies
  if (low.includes('movie') || low.includes('film')) {
    const detected = detectGenre(q);
    const res = await searchAnime(
      { format: 'MOVIE', genre: detected?.genre, sort: 'SCORE_DESC' },
      1,
      4
    );
    return {
      text: detected
        ? `Here are the highest-rated **${detected.label} anime movies**:`
        : `Here are the highest-rated **anime movies** of all time according to live community scores:`,
      anime: res.items,
      actionLink: { label: 'Browse All Movies', to: '/top-rated?format=MOVIE' },
      suggestedPrompts: ['Top airing anime right now', 'Surprise me with a gem'],
    };
  }

  // Top airing / trending / seasonal
  if (low.includes('trending') || low.includes('airing') || low.includes('now') || low.includes('seasonal') || low.includes('popular')) {
    const detected = detectGenre(q);
    const res = await searchAnime(
      {
        status: low.includes('airing') ? 'RELEASING' : undefined,
        genre: detected?.genre,
        sort: low.includes('trending') ? 'TRENDING_DESC' : 'POPULARITY_DESC',
      },
      1,
      4
    );
    return {
      text: detected
        ? `Here's what's buzzing right now in **${detected.label}** anime:`
        : `Here are the hottest trending anime dominating the charts right now:`,
      anime: res.items,
      actionLink: { label: 'See Full Explore', to: '/explore' },
      suggestedPrompts: ['What is airing today?', 'Best anime movies'],
    };
  }

  // Short anime
  if (low.includes('short') || low.includes('binge') || low.includes('12 ep') || low.includes('weekend')) {
    const detected = detectGenre(q);
    const res = await searchAnime(
      { genre: detected?.genre, sort: 'SCORE_DESC' },
      1,
      20
    );
    const shorts = res.items.filter((a) => a.episodes && a.episodes > 0 && a.episodes <= 13).slice(0, 4);
    if (shorts.length > 0) {
      return {
        text: `Perfect for a weekend binge! Here are top-rated short series (13 episodes or fewer):`,
        anime: shorts,
        actionLink: { label: 'Explore Top Rated', to: '/top-rated' },
      };
    }
  }

  // Genre / mood match
  const detected = detectGenre(q);
  if (detected) {
    const res = await searchAnime({ genre: detected.genre, sort: 'SCORE_DESC' }, 1, 4);
    return {
      text: `Here are the highest-rated **${detected.label}** anime to check out right now:`,
      anime: res.items,
      actionLink: { label: `Browse ${detected.genre}`, to: `/explore?genre=${encodeURIComponent(detected.genre)}` },
      suggestedPrompts: ['What is airing today?', 'Surprise me with a gem'],
    };
  }

  // Fallback: direct search
  const direct = await searchAnime({ search: q, sort: 'POPULARITY_DESC' }, 1, 4);
  if (direct.items.length > 0) {
    return {
      text: `Here's what I found matching **"${q}"**:`,
      anime: direct.items,
      actionLink: { label: 'Full Search Results', to: `/explore?q=${encodeURIComponent(q)}` },
      suggestedPrompts: ['Surprise me with a gem', 'Top airing anime right now'],
    };
  }

  // Help / unknown
  return {
    text: `I couldn't find an exact match for "${q}". Try asking for a genre ("best sci-fi"), a mood ("cozy anime"), a comparison ("like Death Note"), or "what is airing today?"`,
    suggestedPrompts: INITIAL_SUGGESTIONS.slice(0, 4),
  };
}
