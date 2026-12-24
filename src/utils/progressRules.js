import { progress, totalWatched } from './helpers';
import { SECTION } from './constants';

/**
 * Rules for what happens to episode progress when an anime changes section.
 * Pure functions — the store applies them on every update, and the edit form
 * uses the same functions to preview the effect before you save.
 */

const num = (v) => Number(v) || 0;

/** Sections whose anime count as "watched all the way through". */
export const isFinishedSection = (key) =>
  key === SECTION.COMPLETED || key === SECTION.WATCH_AGAIN;

/** Compact fingerprint of an anime's progress, to tell if someone edited it by hand. */
export const progressSignature = (a) =>
  JSON.stringify([
    num(a.watchedEpisodes),
    (a.seasons || []).map(s => [s.id, num(s.watchedEp)]),
  ]);

/** Progress fields with every episode whose total is known marked as watched. */
export const tickAllKnown = (a) => ({
  watchedEpisodes: a.format === 'movie'
    ? 1
    : (num(a.totalEpisodes) > 0 ? num(a.totalEpisodes) : num(a.watchedEpisodes)),
  seasons: (a.seasons || []).map(s => {
    if (s.format === 'movie') return { ...s, watchedEp: 1 };
    return num(s.totalEp) > 0 ? { ...s, watchedEp: num(s.totalEp) } : s;
  }),
});

/** Progress fields reset to the very start. */
export const restartProgress = (a) => ({
  watchedEpisodes: 0,
  seasons: (a.seasons || []).map(s => ({ ...s, watchedEp: 0 })),
});

/** Was this anime finished before it moved? (section says so, or every known episode is ticked) */
const wasFinished = (prev) => isFinishedSection(prev.section) || progress(prev) >= 1;

/**
 * What should a save do to progress?
 *   'tick'    — the anime is moving into Completed (or being added there)
 *   'restart' — a finished anime is moving to Now Watching: a rewatch begins
 *   null      — nothing; also null whenever progress was edited by hand in the same save
 *
 * `prev` is the stored anime (null for a brand-new one), `next` the anime as it
 * will be after the save.
 */
export const sectionChangeEffect = (prev, next) => {
  if (!prev) {
    return isFinishedSection(next.section) && totalWatched(next) === 0 ? 'tick' : null;
  }
  if (prev.section === next.section) return null;
  if (progressSignature(prev) !== progressSignature(next)) return null;

  if (next.section === SECTION.COMPLETED) return 'tick';
  if (next.section === SECTION.WATCHING && wasFinished(prev)) return 'restart';
  return null;
};

/** Returns `next` with the section-change effect (if any) applied to its progress. */
export const applySectionChange = (prev, next) => {
  const effect = sectionChangeEffect(prev, next);
  if (effect === 'tick')    return { ...next, ...tickAllKnown(next) };
  if (effect === 'restart') return { ...next, ...restartProgress(next) };
  return next;
};
