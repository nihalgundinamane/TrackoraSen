import { uid } from './helpers';
import { DAY_KEYS } from './constants';

/**
 * Cleaning anime records that come from storage or from a file.
 */

/**
 * Version 1 kept two records for every Watch Again title: the real one and an
 * auto-generated copy in Completed (mirrorOf / mirrorId). Version 2 keeps one
 * record per anime, so those copies are dropped here.
 *
 * Every copy goes as long as its original still exists — wherever the original
 * lives now. (Version 1 could leave a copy behind after its original was moved
 * out of Watch Again; those leftovers are ghosts of an anime that is listed
 * properly elsewhere, not entries in their own right.) Only a copy whose
 * original is truly gone is kept, since it is then the sole record.
 */
export const migrateLegacyList = (list) => {
  const rows = (Array.isArray(list) ? list : []).filter(e => e && typeof e === 'object');
  const ids = new Set(rows.map(e => e.id));
  const out = [];

  for (const e of rows) {
    if (e.mirrorOf && ids.has(e.mirrorOf)) continue; // a copy of a record that still exists
    const { mirrorOf, mirrorId, ...rest } = e;
    out.push(rest);
  }
  return out;
};

const toNumber = (v, fallback) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

const normalizeSeason = (s) => {
  const season = { ...(s && typeof s === 'object' ? s : {}) };
  season.id = season.id ? String(season.id) : uid();
  season.label = typeof season.label === 'string' ? season.label.trim() : '';
  season.watchedEp = toNumber(season.watchedEp, 0);
  season.totalEp = season.totalEp === null || season.totalEp === undefined || season.totalEp === ''
    ? null
    : toNumber(season.totalEp, null);
  // A total of 0 on an episode row just means "not known yet" — show ?, not 0
  if (season.totalEp === 0 && season.format !== 'movie') season.totalEp = null;
  // Older versions stored the minutes field as text ("24")
  if (typeof season.runtimeMinutes === 'string' && season.runtimeMinutes.trim() !== '') {
    season.runtimeMinutes = toNumber(season.runtimeMinutes, season.runtimeMinutes);
  }
  return season;
};

/**
 * Make sure a record has the basic shape the rest of the app relies on, so one
 * malformed entry in a file can't crash the page. Unknown extra fields are kept.
 */
export const normalizeEntry = (e) => {
  const entry = { ...e };
  entry.id = entry.id ? String(entry.id) : uid();
  entry.title = typeof entry.title === 'string' && entry.title.trim() ? entry.title : 'Untitled';
  entry.section = typeof entry.section === 'string' && entry.section ? entry.section : 'future';
  entry.genre = Array.isArray(entry.genre)
    ? entry.genre.filter(g => typeof g === 'string' && g.trim()).map(g => g.trim())
    : [];
  entry.seasons = Array.isArray(entry.seasons) ? entry.seasons.map(normalizeSeason) : [];
  entry.watchedEpisodes = toNumber(entry.watchedEpisodes, 0);
  entry.totalEpisodes = entry.totalEpisodes === null || entry.totalEpisodes === undefined || entry.totalEpisodes === ''
    ? null
    : toNumber(entry.totalEpisodes, null);
  const r = entry.rating ? toNumber(entry.rating, null) : null;
  entry.rating = r === null ? null : Math.min(100, Math.max(0, Math.round(r * 10) / 10)) || null;
  entry.airingNow = Boolean(entry.airingNow);
  entry.airingDay = DAY_KEYS.includes(entry.airingDay) ? entry.airingDay : null;
  entry.airingTime = typeof entry.airingTime === 'string' && /^\d{2}:\d{2}$/.test(entry.airingTime) ? entry.airingTime : '';
  entry.comment = typeof entry.comment === 'string' ? entry.comment : '';
  entry.dateAdded = toNumber(entry.dateAdded, Date.now());
  return entry;
};

/**
 * Versions 1 and 2 rated 1–10. Version 3 rates 0–100 %, so older ratings are
 * multiplied by 10 — once, when they come in from older storage or an older backup.
 */
export const convertLegacyRatings = (list) =>
  list.map(e => (e && e.rating ? { ...e, rating: Math.min(100, Math.round(Number(e.rating) * 10)) } : e));

/** Migrate + normalize a whole list in one go. Pass { legacyRatings: true } for data saved before version 3. */
export const prepareList = (raw, { legacyRatings = false } = {}) => {
  const migrated = migrateLegacyList(raw);
  return (legacyRatings ? convertLegacyRatings(migrated) : migrated).map(normalizeEntry);
};
