import React, { useState, useMemo } from 'react';
import { useIsPhone } from '../../hooks/useMediaQuery';

const PROGRESS_OPTIONS = [
  { key: 'all', label: 'All' },
  { key: 'notstarted', label: 'Not started' },
  { key: 'inprogress', label: 'In progress' },
  { key: 'completed', label: 'Finished' },
];
const PHONE_GENRE_LIMIT = 24;

export const EMPTY_FILTERS = { genres: [], ratingMin: 0, ratingMax: 100, progress: 'all' };
export const filtersActive = (f) => f.genres.length > 0 || f.ratingMin > 0 || f.ratingMax < 100 || f.progress !== 'all';

/**
 * `genres` is [[name, count], …] most-used first. Wide screens list every genre A–Z;
 * phones show the 24 most used (plus anything already selected) with a toggle for the rest.
 */
const FilterPanel = ({ genres, filters, onChange }) => {
  const [showAll, setShowAll] = useState(false);
  const isPhone = useIsPhone();
  const capped = isPhone && !showAll && genres.length > PHONE_GENRE_LIMIT;

  const visible = useMemo(() => {
    const names = genres.map(([n]) => n);
    if (!isPhone) return [...names].sort((a, b) => a.localeCompare(b));
    if (!capped) return names;
    const top = names.slice(0, PHONE_GENRE_LIMIT);
    return [...top, ...filters.genres.filter(g => !top.includes(g))];
  }, [genres, isPhone, capped, filters.genres]);

  const toggle = (g) => onChange({
    ...filters,
    genres: filters.genres.includes(g) ? filters.genres.filter(x => x !== g) : [...filters.genres, g],
  });

  return (
    <div className="filter-panel glass">
      <div className="filter-group">
        <span className="label">Genre</span>
        <div className="tags">
          {visible.map(g => (
            <button key={g} className={`tag${filters.genres.includes(g) ? ' on' : ''}`} aria-pressed={filters.genres.includes(g)} onClick={() => toggle(g)}>{g}</button>
          ))}
          {visible.length === 0 && <span className="muted">No genres yet.</span>}
        </div>
        {isPhone && genres.length > PHONE_GENRE_LIMIT && (
          <button className="filter-more" onClick={() => setShowAll(v => !v)}>
            {showAll ? `Show top ${PHONE_GENRE_LIMIT} only` : `Show all ${genres.length} genres`}
          </button>
        )}
      </div>

      <div className="filter-ranges">
        <div className="filter-group range-dual">
          <div className="row row-between"><label className="label" htmlFor="rf-min">Lowest rating</label><span className="mono">{filters.ratingMin}%</span></div>
          <input id="rf-min" type="range" min="0" max="100" className="range" value={filters.ratingMin} style={{ '--v': `${filters.ratingMin}%` }}
            onChange={e => onChange({ ...filters, ratingMin: Math.min(Number(e.target.value), filters.ratingMax) })} />
        </div>
        <div className="filter-group range-dual">
          <div className="row row-between"><label className="label" htmlFor="rf-max">Highest rating</label><span className="mono">{filters.ratingMax}%</span></div>
          <input id="rf-max" type="range" min="0" max="100" className="range" value={filters.ratingMax} style={{ '--v': `${filters.ratingMax}%` }}
            onChange={e => onChange({ ...filters, ratingMax: Math.max(Number(e.target.value), filters.ratingMin) })} />
        </div>
      </div>

      <div className="filter-group">
        <span className="label">Progress</span>
        <div className="tags">
          {PROGRESS_OPTIONS.map(o => (
            <button key={o.key} className={`tag${filters.progress === o.key ? ' on' : ''}`} aria-pressed={filters.progress === o.key} onClick={() => onChange({ ...filters, progress: o.key })}>{o.label}</button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilterPanel;
