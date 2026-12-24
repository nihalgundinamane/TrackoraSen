/**
 * Utility helpers — pure functions, no side effects.
 */

/** Fallback runtime (minutes) for entries that don't specify their own —
 *  matches the flat-episode-length assumption most shows fit, but every
 *  anime can override this individually via its `runtimeMinutes` field. */
export const DEFAULT_RUNTIME_MINUTES = 24;

export const FORMAT_OPTIONS = [
  { key: 'episodes', label: 'Episodes' },
  { key: 'movie',    label: 'Movie'    },
  { key: 'ova',      label: 'OVA'      },
  { key: 'special',  label: 'Special'  },
];

/**
 * Given an anime object, return the total watched episode count
 * (summing across seasons if present).
 */
export const totalWatched = (anime) => {
  if (anime.seasons?.length > 0) {
    return anime.seasons.reduce((sum, s) => sum + (s.watchedEp || 0), 0);
  }
  return anime.watchedEpisodes || 0;
};

/**
 * Given an anime object, return the total episode count
 * (summing across seasons if present).
 */
export const totalEpisodes = (anime) => {
  if (anime.seasons?.length > 0) {
    return anime.seasons.reduce((sum, s) => sum + (s.totalEp || 0), 0);
  }
  return anime.totalEpisodes || 0;
};

/** Progress 0–1 */
export const progress = (anime) => {
  const total = totalEpisodes(anime);
  const watched = totalWatched(anime);
  if (!total) return 0;
  return Math.min(watched / total, 1);
};

/** Minutes watched across a list of anime. Multi-season entries (an anime
 *  can mix a TV run, a movie tie-in, an OVA, a special — each its own row
 *  with its own runtime) sum per-season; a flat entry with no seasons uses
 *  its own single format/runtime instead. */
export const totalMinutesWatched = (list) =>
  list.reduce((sum, a) => {
    if (a.seasons?.length > 0) {
      return sum + a.seasons.reduce((s2, se) =>
        s2 + (se.watchedEp || 0) * (se.runtimeMinutes || DEFAULT_RUNTIME_MINUTES), 0);
    }
    return sum + totalWatched(a) * (a.runtimeMinutes || DEFAULT_RUNTIME_MINUTES);
  }, 0);

/** Format minutes into "Xd Xh Xm" */
export const formatWatchTime = (minutes) => {
  const days = Math.floor(minutes / 1440);
  const hours = Math.floor((minutes % 1440) / 60);
  const mins = Math.floor(minutes % 60);
  const parts = [];
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (mins || !parts.length) parts.push(`${mins}m`);
  return parts.join(' ');
};

/** Collect genre frequency map from a list of anime */
export const genreFrequency = (list) => {
  const map = {};
  for (const a of list) {
    for (const g of (a.genre || [])) {
      map[g] = (map[g] || 0) + 1;
    }
  }
  return Object.entries(map)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 12);
};

/** Every genre with its count, most used first (ties A–Z). Used by the filter bar. */
export const allGenreCounts = (list) => {
  const map = {};
  for (const a of list) {
    for (const g of (a.genre || [])) {
      map[g] = (map[g] || 0) + 1;
    }
  }
  return Object.entries(map).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
};

/**
 * Name to show for a season row. If the person left the name blank, fall back
 * to a position-based name instead of rendering an empty label.
 */
export const seasonDisplayLabel = (season, seasons = []) => {
  const typed = (season.label || '').trim();
  if (typed) return typed;
  switch (season.format) {
    case 'movie':   return 'Movie';
    case 'ova':     return 'OVA';
    case 'special': return 'Special';
    default: {
      const n = seasons.filter(s => (s.format || 'episodes') === 'episodes').indexOf(season) + 1;
      return `Season ${n || 1}`;
    }
  }
};

/** Sort comparators */
export const SORT_OPTIONS = [
  { key: 'title', label: 'Title A–Z' },
  { key: 'rating', label: 'Top Rated' },
  { key: 'progress', label: 'Progress' },
  { key: 'dateAdded', label: 'Date Added' },
];

export const sortAnime = (list, key) => {
  const copy = [...list];
  switch (key) {
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'rating':
      return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    case 'progress':
      return copy.sort((a, b) => progress(b) - progress(a));
    case 'dateAdded':
      return copy.sort((a, b) => b.dateAdded - a.dateAdded);
    default:
      return copy;
  }
};

/** Generate a unique id */
export const uid = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

/** Debounce helper */
export const debounce = (fn, delay) => {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
};

/** Clamp a number */
export const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

/** Up to two capital letters from a title — shown on covers that have no picture. */
export const initials = (title = '') => {
  const words = title.split(/[^A-Za-z0-9\u00C0-\u024F]+/).filter(Boolean);
  if (words.length === 0) return '·';
  return (words.length === 1 ? words[0].slice(0, 2) : words[0][0] + words[1][0]).toUpperCase();
};

/** 0–100 % rating as the 1–10 scale some people still think in: 95 → "9.5". */
export const ratingOutOfTen = (r) => (Math.round(r) / 10).toFixed(1).replace(/\.0$/, '');
