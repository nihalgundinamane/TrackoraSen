import { APP_VERSION, BACKUP_VERSION } from '../version';
import { readJSON, writeJSON } from './storage';
import { normalizeSections } from './sections';
import { normalizeSettings } from './settings';

/**
 * TrackoraSen backup files.
 *
 * Version 3 layout (a JSON object):
 *   app, appVersion, backupVersion, exportedAt,
 *   settings   — colour, layout and airing-view preferences
 *   sections   — every section: key, label, icon, airing flag (order is kept)
 *   watchLog   — the watching log, if the app is keeping one (see below)
 *   anime      — the list itself, one record per anime, ratings 0–100 %
 *
 * Version 2 backups (ratings 1–10, a season theme instead of settings) and version 1
 * backups (a bare array of anime) still import; their ratings are converted to percent.
 */

/** Where the watching log lives in localStorage. */
export const WATCH_LOG_KEY = 'trackorasen-watch-log';

export const buildBackup = ({ anime, sections, settings }) => ({
  app: 'TrackoraSen',
  appVersion: APP_VERSION,
  backupVersion: BACKUP_VERSION,
  exportedAt: new Date().toISOString(),
  settings,
  sections: sections.map(({ key, label, icon, isDefault, airing }) => ({ key, label, icon, isDefault: !!isDefault, airing: !!airing })),
  watchLog: readJSON(WATCH_LOG_KEY) ?? [],
  anime,
});

export const downloadBackup = (backup) => {
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `trackorasen-backup-${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  URL.revokeObjectURL(url);
};

const looksLikeNativeEntry = (e) =>
  !!e && typeof e === 'object' && typeof e.title === 'string' && typeof e.section === 'string';

/**
 * Recognise a TrackoraSen backup, old or new.
 * Returns { entries, meta } or null when the data is something else (AniList, …).
 *
 * meta.source is 'native' so the importer knows to keep the list exactly as it
 * was (including titles you deliberately saved twice).
 */
export const parseNativeBackup = (data) => {
  // Version 2 — envelope
  if (data && !Array.isArray(data) && typeof data === 'object' && Array.isArray(data.anime)) {
    const sections = Array.isArray(data.sections) && data.sections.length > 0
      ? normalizeSections(data.sections)
      : null;
    return {
      entries: data.anime,
      meta: {
        source: 'native',
        backupVersion: data.backupVersion ?? 2,
        legacyRatings: (data.backupVersion ?? 2) < 3,
        sections,
        settings: data.settings && typeof data.settings === 'object' ? normalizeSettings(data.settings) : null,
        watchLog: Array.isArray(data.watchLog) ? data.watchLog : null,
      },
    };
  }

  // Version 1 — bare array of anime that carry a `section` key
  if (Array.isArray(data) && data.length > 0 && data.slice(0, 5).every(looksLikeNativeEntry)) {
    return {
      entries: data,
      meta: { source: 'native', backupVersion: 1, legacyRatings: true, sections: null, settings: null, watchLog: null },
    };
  }

  return null;
};

/** Put a backup's watching log back. Replace overwrites; merge adds records that aren't there yet. */
export const restoreWatchLog = (incoming, mode) => {
  if (!Array.isArray(incoming)) return;
  if (mode === 'replace') {
    writeJSON(WATCH_LOG_KEY, incoming);
    return;
  }
  const current = readJSON(WATCH_LOG_KEY);
  const existing = Array.isArray(current) ? current : [];
  const seen = new Set(existing.map(r => JSON.stringify(r)));
  const fresh = incoming.filter(r => !seen.has(JSON.stringify(r)));
  if (fresh.length) writeJSON(WATCH_LOG_KEY, [...existing, ...fresh]);
};
