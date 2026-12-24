/** Look-and-feel settings. Pure helpers so backups and the hook share one definition. */
export const THEMES = [
  { key: 'blue',    name: 'Blue',       note: 'Dark, cool' },
  { key: 'emerald', name: 'Emerald',    note: 'Dark, fresh' },
  { key: 'light',   name: 'Soft Light', note: 'Light, soft' },
  { key: 'softdark', name: 'Soft Dark', note: 'Dark, soft' },
];

export const LAYOUTS = [
  { key: 'side', name: 'Sidebar',             note: 'Sections always in view' },
  { key: 'top',  name: 'Top bar',             note: 'More room for cards' },
  { key: 'both', name: 'Sidebar and top bar', note: 'Both, the fullest view' },
];

export const DEFAULT_SETTINGS = {
  theme: 'emerald',
  layout: 'both',
  airingView: 'list',   // what opens first in a section with airing days: 'list' | 'week'
  weekPanel: true,      // show the "This week" panel beside the cards in List view
};

/** Accepts anything (old storage, a backup file) and returns a complete, valid settings object. */
export const normalizeSettings = (raw) => {
  const r = raw && typeof raw === 'object' ? raw : {};
  return {
    theme: THEMES.some(t => t.key === r.theme) ? r.theme : DEFAULT_SETTINGS.theme,
    layout: LAYOUTS.some(l => l.key === r.layout) ? r.layout : DEFAULT_SETTINGS.layout,
    airingView: r.airingView === 'week' ? 'week' : 'list',
    weekPanel: typeof r.weekPanel === 'boolean' ? r.weekPanel : DEFAULT_SETTINGS.weekPanel,
  };
};
