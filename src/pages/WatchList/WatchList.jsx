import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import AnimeCard from '../../components/AnimeCard/AnimeCard';
import WeekRail from '../../components/Week/WeekRail';
import WeekView from '../../components/Week/WeekView';
import FilterPanel, { EMPTY_FILTERS, filtersActive } from '../../components/Filter/FilterPanel';
import SearchBox from '../../components/Layout/SearchBox';
import { PlusIcon, SearchIcon, FilterIcon } from '../../components/Icons';
import { sortAnime, progress, totalWatched, allGenreCounts } from '../../utils/helpers';
import { dayKeyOf, groupByDay } from '../../utils/airing';
import { DAYS, SECTION, RECOVERED_KEY, RECOVERED_TITLE } from '../../utils/constants';
import { useUI } from '../../context/UIContext';
import { useIsPhone } from '../../hooks/useMediaQuery';

const SORTS = [
  { key: 'title', label: 'A–Z' }, { key: 'rating', label: 'Top rated' },
  { key: 'progress', label: 'Progress' }, { key: 'dateAdded', label: 'Newest' },
];
const PAGE_SIZE = 24;

const matchesFilters = (a, f) => {
  if (f.genres.length && !f.genres.every(g => (a.genre || []).includes(g))) return false;
  if (f.ratingMin > 0 && (a.rating || 0) < f.ratingMin) return false;
  if (f.ratingMax < 100 && (a.rating || 0) > f.ratingMax) return false;
  const watched = totalWatched(a); const p = progress(a);
  if (f.progress === 'notstarted' && watched > 0) return false;
  if (f.progress === 'inprogress' && !(watched > 0 && p < 1)) return false;
  if (f.progress === 'completed' && p < 1) return false;
  return true;
};

const WatchList = ({ list, bySection, sections, counts, orphans, activeSection, settings, onWatchedChange, onSeasonWatched }) => {
  const { openAdd, openEdit, requestDelete } = useUI();
  const location = useLocation();
  const navigate = useNavigate();
  const phone = useIsPhone();
  const [sort, setSort] = useState('dateAdded');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [showFilters, setShowFilters] = useState(false);
  const [view, setView] = useState(settings.airingView);
  const [limit, setLimit] = useState(PAGE_SIZE);
  const [showSearch, setShowSearch] = useState(false);
  const [highlightId, setHighlightId] = useState(null);
  const cardRefs = useRef({});
  const handledNav = useRef(null);
  const registerRef = useCallback((id, el) => { cardRefs.current[id] = el; }, []);

  const isRecovered = activeSection === RECOVERED_KEY;
  const section = sections.find(s => s.key === activeSection);
  const sectionTitle = isRecovered ? RECOVERED_TITLE : (section?.label || 'My List');
  const isAiring = Boolean(section?.airing);

  // The section's anime. Completed also displays the Watch Again titles (one record, two views).
  const watchAgain = bySection[SECTION.WATCH_AGAIN];
  const alsoIds = useMemo(
    () => new Set(activeSection === SECTION.COMPLETED ? (watchAgain || []).map(a => a.id) : []),
    [activeSection, watchAgain]
  );
  const items = useMemo(() => {
    if (isRecovered) return orphans;
    const own = bySection[activeSection] || [];
    return activeSection === SECTION.COMPLETED ? [...own, ...(watchAgain || [])] : own;
  }, [isRecovered, orphans, bySection, activeSection, watchAgain]);

  // New section → start fresh
  useEffect(() => { setLimit(PAGE_SIZE); setShowFilters(false); setFilters(EMPTY_FILTERS); setView(settings.airingView); }, [activeSection, settings.airingView]);

  const genreCounts = useMemo(() => allGenreCounts(items), [items]);
  const filtered = useMemo(() => sortAnime(items.filter(a => matchesFilters(a, filters)), sort), [items, filters, sort]);
  const visible = filtered.slice(0, limit);
  const active = filtersActive(filters);

  // Search jump / "view existing": show that anime, scroll to it, pulse it
  useEffect(() => {
    const id = location.state?.highlight;
    const key = location.state?.at;
    if (!id || handledNav.current === key) return;
    const index = sortAnime(items, sort).findIndex(a => a.id === id);
    if (index < 0) return;
    handledNav.current = key;
    setFilters(EMPTY_FILTERS); setView('list');
    setLimit(l => Math.max(l, index + 1));
    setHighlightId(id);
    const t = setTimeout(() => cardRefs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 120);
    const t2 = setTimeout(() => setHighlightId(null), 2800);
    return () => { clearTimeout(t); clearTimeout(t2); };
  }, [location.state, items, sort]);

  const todayCount = isAiring ? (groupByDay(items)[dayKeyOf()] || []).length : 0;
  const sub = `${list.length} anime${todayCount ? ` · ${todayCount} new episode${todayCount === 1 ? '' : 's'} out today` : ''}`;
  const cardProps = { onEdit: openEdit, onDelete: requestDelete, onWatchedChange, onSeasonWatched, registerRef };

  return (
    <div>
      {/* Phone header */}
      {phone && (
        <>
          <div className="page-head">
            <h1 className="page-title">My List</h1>
            <div className="actions">
              <button className="btn-icon" aria-label="Search" aria-expanded={showSearch} onClick={() => setShowSearch(s => !s)}><SearchIcon /></button>
              <button className="btn-icon is-primary" aria-label="Add anime" onClick={() => openAdd({ section: activeSection })}><PlusIcon /></button>
            </div>
          </div>
          {showSearch && <div style={{ marginTop: 12 }}><SearchBox animeList={list} sections={sections} /></div>}
          <div className="field" style={{ marginTop: 14 }}>
            <label className="label" htmlFor="section-pick">Section</label>
            <select id="section-pick" className="select" value={activeSection} onChange={e => navigate(`/list?section=${e.target.value}`)}>
              {sections.map(s => <option key={s.key} value={s.key}>{s.label} ({counts[s.key] || 0})</option>)}
              {orphans.length > 0 && <option value={RECOVERED_KEY}>{RECOVERED_TITLE} ({orphans.length})</option>}
            </select>
          </div>
        </>
      )}

      {/* Desktop header: only where there is no top bar to carry the title */}
      {!phone && settings.layout !== 'both' && (
        <div className="page-head">
          <div><h1 className="page-title">My List</h1><p className="page-sub">{sub}</p></div>
          {settings.layout === 'side' && <div className="actions"><SearchBox className="search-w" animeList={list} sections={sections} /></div>}
        </div>
      )}

      {/* Top-bar layout has no sidebar, so the sections become tabs */}
      {!phone && settings.layout === 'top' && (
        <div className="tags" style={{ marginTop: 20 }} role="tablist" aria-label="Sections">
          {sections.map(s => (
            <Link key={s.key} role="tab" aria-selected={s.key === activeSection} to={`/list?section=${s.key}`}
              className={`tag${s.key === activeSection ? ' on' : ''}`} style={{ display: 'inline-flex', alignItems: 'center' }}>
              {s.label}&nbsp;<span className="mono">{counts[s.key] || 0}</span>
            </Link>
          ))}
          {orphans.length > 0 && <Link className={`tag${isRecovered ? ' on' : ''}`} style={{ display: 'inline-flex', alignItems: 'center' }} to={`/list?section=${RECOVERED_KEY}`}>{RECOVERED_TITLE}&nbsp;<span className="mono">{orphans.length}</span></Link>}
        </div>
      )}

      <div className="toolbar">
        <div className="inset seg" role="group" aria-label="Sort">
          {SORTS.map(o => <button key={o.key} className={`seg-btn${sort === o.key ? ' on' : ''}`} aria-pressed={sort === o.key} onClick={() => setSort(o.key)}>{o.label}</button>)}
        </div>
        <button className="btn btn-glass" aria-expanded={showFilters} onClick={() => setShowFilters(s => !s)}>
          <FilterIcon />Filter{active ? ' · on' : ''}
        </button>
      </div>
      {showFilters && (
        <div style={{ marginTop: 16 }}>
          <FilterPanel genres={genreCounts} filters={filters} onChange={setFilters} />
          {active && <button className="btn btn-text btn-sm" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>}
        </div>
      )}

      <div className="section-head">
        <div className="row">
          <h2>{sectionTitle}</h2>
          <span className="count inset mono">{filtered.length === items.length ? items.length : `${filtered.length} of ${items.length}`}</span>
        </div>
        {isAiring && (
          <div className="inset seg" role="group" aria-label="View">
            <button className={`seg-btn${view === 'list' ? ' on' : ''}`} aria-pressed={view === 'list'} onClick={() => setView('list')}>List</button>
            <button className={`seg-btn${view === 'week' ? ' on' : ''}`} aria-pressed={view === 'week'} onClick={() => setView('week')}>Week</button>
          </div>
        )}
      </div>
      {isRecovered && <p className="section-note">These anime belong to a section that no longer exists. Open one with the pencil and pick a section to move it.</p>}

      {items.length === 0 ? (
        <div className="empty glass">
          <div className="empty-mark inset"><PlusIcon /></div>
          <h3>Nothing in {sectionTitle} yet</h3>
          <p className="muted">Add an anime to start this section.</p>
          <button className="btn btn-primary" onClick={() => openAdd({ section: activeSection })}><PlusIcon />Add anime</button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty glass">
          <h3>No anime match these filters</h3>
          <button className="btn btn-glass" onClick={() => setFilters(EMPTY_FILTERS)}>Clear filters</button>
        </div>
      ) : isAiring && view === 'week' ? (
        <WeekView list={filtered} />
      ) : isAiring ? (
        <>
          {phone && (
            <div className="day-strip" aria-label="This week">
              {DAYS.map(d => {
                const has = (groupByDay(items)[d.key] || []).length > 0;
                return <div key={d.key} className={d.key === dayKeyOf() ? 'today' : ''}><span className="mono">{d.short}</span><i className={has ? 'has' : ''} /></div>;
              })}
            </div>
          )}
          <div className="airing-layout">
            <div className="cards-wide">
              {visible.map(a => <AnimeCard key={a.id} anime={a} variant="wide" showAiring highlight={highlightId === a.id} {...cardProps} />)}
            </div>
            {settings.weekPanel && <WeekRail list={items} />}
          </div>
        </>
      ) : (
        <div className="cards-tall">
          {visible.map(a => <AnimeCard key={a.id} anime={a} variant="tall" alsoShown={alsoIds.has(a.id)} highlight={highlightId === a.id}
            {...cardProps} registerRef={alsoIds.has(a.id) ? undefined : registerRef} />)}
        </div>
      )}

      {filtered.length > visible.length && (
        <div className="load-more">
          <button className="btn btn-glass" onClick={() => setLimit(l => l + PAGE_SIZE)}>
            Show {Math.min(PAGE_SIZE, filtered.length - visible.length)} more · {filtered.length - visible.length} left
          </button>
        </div>
      )}
    </div>
  );
};

export default WatchList;
