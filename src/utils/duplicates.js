// Shared duplicate-detection logic — used by every entry point that can add
// or rename an anime (manual add, search-add, import).
//
// Rule: two entries are duplicates if their titles match after trimming,
// collapsing internal whitespace, and case-folding.
//
// Duplicates are only ever *warned about* when something is added or renamed.
// A list that is already stored is never de-duplicated behind your back, so a
// "Save anyway" duplicate stays put after a reload.

export const normalizeTitle = (title = '') =>
  title.trim().toLowerCase().replace(/\s+/g, ' ');

/**
 * Find an existing entry whose title matches `title`.
 * Pass `excludeId` when checking a rename, so the anime doesn't flag itself.
 */
export const findDuplicate = (list, title, { excludeId } = {}) => {
  const norm = normalizeTitle(title);
  if (!norm) return null;
  return list.find(a =>
    a.id !== excludeId &&
    normalizeTitle(a.title) === norm
  ) || null;
};

/**
 * De-duplicate a batch of incoming entries against each other
 * (e.g. an imported file that lists the same title twice).
 * Keeps the first occurrence.
 */
export const dedupeEntries = (entries) => {
  const seen = new Set();
  const kept = [];
  let skipped = 0;
  for (const e of entries) {
    const norm = normalizeTitle(e.title);
    if (norm && seen.has(norm)) { skipped++; continue; }
    if (norm) seen.add(norm);
    kept.push(e);
  }
  return { kept, skipped };
};
