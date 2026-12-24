import { SECTION } from './constants';

export const DEFAULT_SECTIONS = [
  { key: SECTION.WATCHING,    label: 'Now Watching',     icon: '▶',  isDefault: true, airing: false },
  { key: SECTION.FUTURE,      label: 'Next to Watch',    icon: '🎯', isDefault: true, airing: false },
  { key: SECTION.AIRING,      label: 'Airing in Future', icon: '📡', isDefault: true, airing: false },
  { key: SECTION.WATCH_AGAIN, label: 'Watch Again',      icon: '🔁', isDefault: true, airing: false },
  { key: SECTION.COMPLETED,   label: 'Completed',        icon: '✅', isDefault: true, airing: false },
];

export const SECTION_ICONS = ['📺','🎬','🗂','💾','🏆','🗑','⏸','📌','🔥','💎','🌟','🎭','🎪','👀','🧪'];

const DEFAULT_KEYS = new Set(DEFAULT_SECTIONS.map(s => s.key));

/**
 * Clean up a sections list that came from storage or a backup file:
 * drops junk and duplicate keys, re-derives isDefault from the key (a backup
 * can't make a custom section undeletable, or a default one deletable), and
 * guarantees the five built-in sections always exist.
 */
export const normalizeSections = (list) => {
  const seen = new Set();
  const out = [];

  for (const raw of Array.isArray(list) ? list : []) {
    if (!raw || typeof raw.key !== 'string' || !raw.key || seen.has(raw.key)) continue;
    seen.add(raw.key);
    const fallback = DEFAULT_SECTIONS.find(d => d.key === raw.key);
    out.push({
      key: raw.key,
      label: (typeof raw.label === 'string' && raw.label.trim()) || fallback?.label || 'Untitled section',
      icon: (typeof raw.icon === 'string' && raw.icon) || fallback?.icon || '📺',
      isDefault: DEFAULT_KEYS.has(raw.key),
      // "airing": this section's anime can carry an airing day. Older files don't have the
      // flag, so a custom section named "Currently airing…" gets it once.
      airing: typeof raw.airing === 'boolean'
        ? raw.airing
        : (!DEFAULT_KEYS.has(raw.key) && /currently\s+airing/i.test(raw.label || '')),
    });
  }

  for (const d of DEFAULT_SECTIONS) {
    if (!seen.has(d.key)) out.push({ ...d });
  }
  return out;
};

/** Add the incoming sections that don't exist yet; never touches the ones you already have. */
export const mergeSections = (current, incoming) => {
  const have = new Set(current.map(s => s.key));
  const extra = normalizeSections(incoming).filter(s => !have.has(s.key));
  return extra.length ? [...current, ...extra] : current;
};
