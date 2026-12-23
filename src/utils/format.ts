export function stripHtml(raw?: string | null): string {
  if (!raw) return 'No synopsis available yet.';
  return raw
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&apos;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/\s*\(Source:.*?\)\s*$/i, '')
    .trim();
}

export function formatScore(score?: number | null): string {
  if (score === null || score === undefined || Number.isNaN(score) || score <= 0) return 'N/A';
  return score.toFixed(1);
}

export function formatFormat(format?: string | null): string {
  if (!format) return 'TV';
  const map: Record<string, string> = {
    TV: 'TV',
    TV_SHORT: 'TV Short',
    MOVIE: 'Movie',
    SPECIAL: 'Special',
    OVA: 'OVA',
    ONA: 'ONA',
    MUSIC: 'Music',
  };
  return map[format] ?? format;
}

export function formatStatus(status?: string | null): string {
  if (!status) return 'Unknown';
  const map: Record<string, string> = {
    RELEASING: 'Airing',
    FINISHED: 'Finished',
    NOT_YET_RELEASED: 'Upcoming',
    CANCELLED: 'Cancelled',
    HIATUS: 'On Hiatus',
  };
  return map[status] ?? status;
}

export function formatSeason(season?: string | null, year?: number | null): string {
  const s = season ? season.charAt(0).toUpperCase() + season.slice(1).toLowerCase() : '';
  if (s && year) return `${s} ${year}`;
  if (year) return `${year}`;
  return s || 'TBA';
}

export function formatSource(source?: string | null): string {
  if (!source) return 'Unknown';
  return source
    .replace(/_/g, ' ')
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function formatCountdown(airingAtUnix: number, nowMs: number = Date.now()): string {
  const diffSec = Math.max(0, Math.floor(airingAtUnix - nowMs / 1000));
  if (diffSec === 0) return 'Aired';
  const days = Math.floor(diffSec / 86400);
  const hours = Math.floor((diffSec % 86400) / 3600);
  const minutes = Math.floor((diffSec % 3600) / 60);
  if (days > 0) return `${days}d ${hours}h`;
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${minutes}m`;
}

export function formatCompactNumber(num?: number | null): string {
  if (!num) return '0';
  if (num >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`;
  if (num >= 1_000) return `${(num / 1_000).toFixed(1)}K`;
  return String(num);
}

export function getCurrentSeasonInfo(date = new Date()): { season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'; year: number } {
  const month = date.getMonth() + 1;
  const year = date.getFullYear();
  if (month <= 3) return { season: 'WINTER', year };
  if (month <= 6) return { season: 'SPRING', year };
  if (month <= 9) return { season: 'SUMMER', year };
  return { season: 'FALL', year };
}

export function getNextSeasonInfo(date = new Date()): { season: 'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'; year: number } {
  const current = getCurrentSeasonInfo(date);
  const order: Array<'WINTER' | 'SPRING' | 'SUMMER' | 'FALL'> = ['WINTER', 'SPRING', 'SUMMER', 'FALL'];
  const idx = order.indexOf(current.season);
  if (idx === 3) return { season: 'WINTER', year: current.year + 1 };
  return { season: order[idx + 1], year: current.year };
}

export function formatAirTimeLocal(airingAtUnix: number): string {
  const d = new Date(airingAtUnix * 1000);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getDayIndexMonFirst(date: Date): number {
  const day = date.getDay(); // 0=Sun..6=Sat
  return day === 0 ? 6 : day - 1; // 0=Mon..6=Sun
}
