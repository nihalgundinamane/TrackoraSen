import { DAYS, DAY_KEYS } from './constants';

/**
 * Airing days — only anime in a section flagged "airing" use them.
 * Fields on an anime: airingNow (bool), airingDay ('mon'…'sun' | null), airingTime ('HH:MM' | '').
 */

const JS_DAY_TO_KEY = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];

export const dayKeyOf = (date = new Date()) => JS_DAY_TO_KEY[date.getDay()];

export const dayShort = (key) => DAYS.find(d => d.key === key)?.short || '';
export const dayLong  = (key) => DAYS.find(d => d.key === key)?.long  || '';

/** Whole days from today until the next time `key` comes around (0 = today). */
export const daysUntil = (key, now = new Date()) => {
  const today = DAY_KEYS.indexOf(dayKeyOf(now));
  const target = DAY_KEYS.indexOf(key);
  if (target < 0) return null;
  return (target - today + 7) % 7;
};

/** "Airs tonight at 21:30", "Airs tomorrow", "Airs Thursday, in 5 days" — urgency in words, not colour. */
export const airingLabel = (anime, now = new Date()) => {
  if (!anime.airingNow) return '';
  if (!anime.airingDay) return 'No airing day set';
  const n = daysUntil(anime.airingDay, now);
  const at = anime.airingTime ? ` at ${anime.airingTime}` : '';
  if (n === 0) {
    const hour = anime.airingTime ? parseInt(anime.airingTime.slice(0, 2), 10) : null;
    if (hour !== null && hour >= 17) return `Airs tonight${at}`;
    return `Airs today${at}`;
  }
  if (n === 1) return `Airs tomorrow${at}`;
  return `Airs ${dayLong(anime.airingDay)}, in ${n} days`;
};

/** { mon: [anime…], … , none: [anime without a day] } for the anime that are airing now. */
export const groupByDay = (list) => {
  const map = Object.fromEntries(DAY_KEYS.map(k => [k, []]));
  map.none = [];
  for (const a of list) {
    if (!a.airingNow) continue;
    (a.airingDay && map[a.airingDay] ? map[a.airingDay] : map.none).push(a);
  }
  const byTime = (x, y) => (x.airingTime || '99:99').localeCompare(y.airingTime || '99:99');
  DAY_KEYS.forEach(k => map[k].sort(byTime));
  return map;
};

/** Anime airing today, earliest first. */
export const airingToday = (list, now = new Date()) =>
  list.filter(a => a.airingNow && a.airingDay === dayKeyOf(now))
      .sort((x, y) => (x.airingTime || '99:99').localeCompare(y.airingTime || '99:99'));
