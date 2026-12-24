import { useState, useCallback, useMemo, useEffect, useRef } from 'react';
import INITIAL_DATA from '../data/initialData';
import { uid, DEFAULT_RUNTIME_MINUTES } from '../utils/helpers';
import { findDuplicate, dedupeEntries, normalizeTitle } from '../utils/duplicates';
import { prepareList } from '../utils/entries';
import { applySectionChange } from '../utils/progressRules';
import { readJSON, writeJSON } from '../utils/storage';

const STORAGE_KEY = 'trackorasen-data-v3';
const V2_KEY      = 'trackorasen-data-v2'; // version 2 — ratings 1–10, read once for migration
const LEGACY_KEY  = 'trackorasen-data-v1'; // version 1 — read once for migration, never written or deleted

const load = () => {
  const current = readJSON(STORAGE_KEY);
  if (Array.isArray(current)) return prepareList(current);
  // Older versions rated 1–10; version 3 rates 0–100 %
  const v2 = readJSON(V2_KEY);
  if (Array.isArray(v2)) return prepareList(v2, { legacyRatings: true });
  const legacy = readJSON(LEGACY_KEY);
  if (Array.isArray(legacy)) return prepareList(legacy, { legacyRatings: true }); // also drops V1's auto-generated Completed copies
  return prepareList(INITIAL_DATA);
};

/**
 * The anime list. One record per anime — a Watch Again title is a single record
 * with section 'watchAgain'; the Completed section merely *displays* it too.
 */
export const useAnimeStore = () => {
  const [list, setList] = useState(load);

  // Always-current copy for the callbacks below, so they keep a stable identity
  // (cards don't all re-render when one anime changes).
  const listRef = useRef(list);
  listRef.current = list;

  // Persist after every change. A failed write is reported by utils/storage.
  useEffect(() => { writeJSON(STORAGE_KEY, list); }, [list]);

  const add = useCallback((fields, { allowDuplicate = false } = {}) => {
    if (!allowDuplicate) {
      const dup = findDuplicate(listRef.current, fields.title);
      if (dup) return { duplicate: dup };
    }

    const format = fields.format || 'episodes';
    let entry = {
      id: uid(),
      title: fields.title || 'Untitled',
      coverUrl: fields.coverUrl || '',
      section: fields.section || 'watching',
      genre: fields.genre || [],
      format,
      runtimeMinutes: fields.runtimeMinutes ? Number(fields.runtimeMinutes) : DEFAULT_RUNTIME_MINUTES,
      // A movie is one unit by definition — total is always 1 regardless of what was passed in
      totalEpisodes: format === 'movie' ? 1 : (fields.totalEpisodes ? Number(fields.totalEpisodes) : null),
      watchedEpisodes: Number(fields.watchedEpisodes) || 0,
      rating: fields.rating ? Number(fields.rating) : null,
      comment: fields.comment || '',
      airingNow: Boolean(fields.airingNow),
      airingDay: fields.airingDay || null,
      airingTime: fields.airingTime || '',
      seasons: fields.seasons || [],
      dateAdded: Date.now(),
    };

    // Added straight into Completed / Watch Again with nothing ticked → tick every known episode
    entry = applySectionChange(null, entry);

    setList(prev => [...prev, entry]);
    return { entry };
  }, []);

  const update = useCallback((id, patch, { allowDuplicate = false } = {}) => {
    const target = listRef.current.find(a => a.id === id);

    // Only warn when the title actually changed — otherwise editing a duplicate you
    // chose to keep ("Save anyway") would nag on every save.
    if (
      !allowDuplicate && target && patch.title !== undefined &&
      normalizeTitle(patch.title) !== normalizeTitle(target.title)
    ) {
      const dup = findDuplicate(listRef.current, patch.title, { excludeId: id });
      if (dup) return { duplicate: dup };
    }

    setList(prev => prev.map(a => {
      if (a.id !== id) return a;
      const effectivePatch = patch.format === 'movie' ? { ...patch, totalEpisodes: 1 } : patch;
      // Moving to Completed ticks everything known; a finished anime moved to
      // Now Watching restarts at zero (a rewatch) — unless progress was edited by hand.
      return applySectionChange(a, { ...a, ...effectivePatch });
    }));
    return { ok: true };
  }, []);

  const remove = useCallback((id) => {
    setList(prev => prev.filter(a => a.id !== id));
  }, []);

  // Undo for a delete: put back exactly the one record that was removed, at its
  // old position. Everything else you did in the meantime is left alone.
  const restore = useCallback((entry, index) => {
    setList(prev => {
      if (prev.some(a => a.id === entry.id)) return prev;
      const next = [...prev];
      next.splice(Math.min(Math.max(index ?? next.length, 0), next.length), 0, entry);
      return next;
    });
  }, []);

  const moveSection = useCallback((id, newSection) => {
    update(id, { section: newSection });
  }, [update]);

  // Bulk move all anime from one section key to another (for custom section deletion)
  const bulkMoveSection = useCallback((fromKey, toKey) => {
    setList(prev => prev.map(a => a.section === fromKey ? { ...a, section: toKey } : a));
  }, []);

  const setWatched = useCallback((id, n) => {
    update(id, { watchedEpisodes: Math.max(0, n) });
  }, [update]);

  const setSeasonWatched = useCallback((animeId, seasonId, n) => {
    setList(prev => prev.map(a => {
      if (a.id !== animeId) return a;
      return {
        ...a,
        seasons: a.seasons.map(s => s.id === seasonId ? { ...s, watchedEp: Math.max(0, n) } : s),
      };
    }));
  }, []);

  /**
   * Import from a backup / MAL / AniList.
   *   mode 'replace' — the list becomes the file's list.
   *   mode 'merge'   — only titles you don't have yet are added.
   *   exact          — the file is a TrackoraSen backup: keep it as it was (titles you
   *                    deliberately saved twice stay twice) when replacing.
   * Returns counts so the caller can report them.
   */
  const importAnime = useCallback((entries, mode = 'merge', { exact = false, legacyRatings = false } = {}) => {
    const prepared = prepareList(entries, { legacyRatings });

    if (mode === 'replace') {
      const { kept, skipped } = exact ? { kept: prepared, skipped: 0 } : dedupeEntries(prepared);
      setList(kept);
      return { added: kept.length, skippedDuplicates: skipped };
    }

    const { kept: withinFile, skipped: skippedWithinFile } = dedupeEntries(prepared);
    const current = listRef.current;
    const existingTitles = new Set(current.map(a => normalizeTitle(a.title)));
    const existingIds = new Set(current.map(a => a.id));

    const fresh = withinFile
      .filter(e => !existingTitles.has(normalizeTitle(e.title)))
      .map(e => (existingIds.has(e.id) ? { ...e, id: uid() } : e));

    setList(prev => [...prev, ...fresh]);

    return {
      added: fresh.length,
      skippedDuplicates: skippedWithinFile + (withinFile.length - fresh.length),
    };
  }, []);

  const bySection = useMemo(() => {
    const map = {};
    for (const a of list) {
      if (!map[a.section]) map[a.section] = [];
      map[a.section].push(a);
    }
    return map;
  }, [list]);

  return {
    list,
    bySection,
    add,
    update,
    remove,
    restore,
    moveSection,
    bulkMoveSection,
    setWatched,
    setSeasonWatched,
    importAnime,
  };
};
