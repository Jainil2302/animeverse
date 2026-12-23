export type MediaFormat = 'TV' | 'MOVIE' | 'OVA' | 'ONA' | 'SPECIAL' | 'TV_SHORT' | 'MUSIC' | string;
export type MediaStatus = 'RELEASING' | 'FINISHED' | 'NOT_YET_RELEASED' | 'CANCELLED' | 'HIATUS' | string;
export type MediaSeason = 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL' | string;

export interface AnimeTrailer {
  id: string;
  site: string;
  thumbnail?: string;
}

export interface AnimeCharacter {
  id: number;
  name: string;
  role: string;
  image: string;
  voiceActor?: {
    id: number;
    name: string;
    image?: string;
    language?: string;
  };
}

export interface AnimeRelation {
  relationType: string;
  anime: AnimeSummary;
}

export interface NextAiringEpisode {
  airingAt: number; // Unix timestamp seconds
  timeUntilAiring: number;
  episode: number;
}

export interface AnimeSummary {
  id: number;
  idMal?: number | null;
  sourceApi: 'anilist' | 'jikan';
  title: string;
  titleEnglish?: string | null;
  titleRomaji?: string | null;
  titleNative?: string | null;
  coverImage: string;
  bannerImage?: string | null;
  accentColor?: string | null;
  description: string;
  format: MediaFormat;
  status: MediaStatus;
  episodes?: number | null;
  duration?: number | null;
  season?: MediaSeason | null;
  seasonYear?: number | null;
  score?: number | null; // Normalized 0 - 10 scale (e.g., 9.2)
  popularity?: number | null;
  favourites?: number | null;
  rank?: number | null;
  genres: string[];
  tags?: string[];
  studios: string[];
  source?: string | null;
  isAdult?: boolean;
  trailer?: AnimeTrailer | null;
  nextAiringEpisode?: NextAiringEpisode | null;
}

export interface AnimeDetail extends AnimeSummary {
  characters: AnimeCharacter[];
  relations: AnimeRelation[];
  recommendations: AnimeSummary[];
  externalLinks: { site: string; url: string }[];
  startDate?: string | null;
  endDate?: string | null;
  hashtag?: string | null;
  averageScoreRaw?: number | null;
  meanScoreRaw?: number | null;
}

export interface AiringScheduleItem {
  id: number;
  airingAt: number; // Unix seconds
  episode: number;
  anime: AnimeSummary;
}

export type WatchStatus = 'WATCHING' | 'PLANNING' | 'COMPLETED' | 'PAUSED' | 'DROPPED';

export interface WatchlistEntry {
  anime: AnimeSummary;
  status: WatchStatus;
  progress: number;
  addedAt: number;
  updatedAt: number;
}

export interface FilterState {
  search: string;
  genre: string;
  format: string;
  status: string;
  season: string;
  year: string;
  sort: 'TRENDING_DESC' | 'POPULARITY_DESC' | 'SCORE_DESC' | 'START_DATE_DESC' | 'FAVOURITES_DESC';
}
