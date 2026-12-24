import React from 'react';
import CoverImage from '../AnimeCard/CoverImage';
import { DAYS } from '../../utils/constants';
import { dayKeyOf, groupByDay } from '../../utils/airing';
import { totalWatched, totalEpisodes } from '../../utils/helpers';
import { useUI } from '../../context/UIContext';

const Mini = ({ a, onOpen }) => (
  <button className="week-mini glass" onClick={() => onOpen(a)} aria-label={`Edit ${a.title}`}>
    <span className="cover"><CoverImage src={a.coverUrl} title={a.title} /></span>
    <span>
      <strong>{a.title}</strong>
      <span className="muted">{totalWatched(a)} / {totalEpisodes(a) || '?'}{a.airingTime ? ` · ${a.airingTime}` : ''}</span>
    </span>
  </button>
);

/** Full week: one row per day, today outlined, and a tray for airing anime with no day yet. */
const WeekView = ({ list }) => {
  const { openEdit } = useUI();
  const groups = groupByDay(list);
  const today = dayKeyOf();
  return (
    <div className="week-days">
      {DAYS.map(d => (
        <section key={d.key} className={`week-day ${d.key === today ? 'glass today' : 'inset-box'}`} aria-label={d.long}>
          <div className="week-day-label">
            <h3 className="mono">{d.short.toUpperCase()}</h3>
            {d.key === today && <span className="chip">Today</span>}
          </div>
          <div className="week-items">
            {groups[d.key].length === 0 ? <p className="muted">Nothing airs</p> : groups[d.key].map(a => <Mini key={a.id} a={a} onOpen={openEdit} />)}
          </div>
        </section>
      ))}
      {groups.none.length > 0 && (
        <section className="week-day glass" aria-label="No day set yet">
          <div className="week-day-label"><h3>No day set yet</h3><span className="count inset mono">{groups.none.length}</span></div>
          <div className="week-items">{groups.none.map(a => <Mini key={a.id} a={a} onOpen={openEdit} />)}</div>
        </section>
      )}
    </div>
  );
};

export default React.memo(WeekView);
