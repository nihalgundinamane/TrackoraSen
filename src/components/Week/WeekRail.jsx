import React from 'react';
import { DAYS } from '../../utils/constants';
import { dayKeyOf, groupByDay } from '../../utils/airing';

/** The "This week" panel shown beside the cards in List view. */
const WeekRail = ({ list }) => {
  const groups = groupByDay(list);
  const today = dayKeyOf();
  return (
    <aside className="week-rail glass" aria-label="This week">
      <div className="row row-between" style={{ marginBottom: 8 }}>
        <h2>This week</h2>
        <span className="chip">Today · {DAYS.find(d => d.key === today)?.short}</span>
      </div>
      {DAYS.map(d => {
        const items = groups[d.key];
        return (
          <div key={d.key} className={`week-rail-row${d.key === today ? ' today' : ''}`}>
            <span className="d mono">{d.short}</span>
            <span className="t">
              {items.length === 0 ? 'Nothing airs'
                : items.map(a => `${a.title}${a.airingTime ? ` · ${a.airingTime}` : ''}`).map((t, i) => <React.Fragment key={i}>{i > 0 && <br />}{t}</React.Fragment>)}
            </span>
          </div>
        );
      })}
      {groups.none.length > 0 && <p className="muted" style={{ margin: '10px 14px 0' }}>{groups.none.length} airing anime have no day set yet</p>}
    </aside>
  );
};

export default React.memo(WeekRail);
