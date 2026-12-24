import React, { useMemo } from 'react';
import { totalWatched, totalMinutesWatched, formatWatchTime, genreFrequency } from '../../utils/helpers';

const Bars = ({ rows }) => (
  <div className="bars">
    {rows.map(r => (
      <div key={r.name} className="bars-row">
        <span className="name">{r.name}</span>
        <div className="bar"><i style={{ width: `${r.pct}%` }} /></div>
        <span className="val mono">{r.value}</span>
      </div>
    ))}
  </div>
);
const Box = ({ title, children }) => (
  <section className="glass panel"><h2>{title}</h2>{children}</section>
);

const BUCKETS = [
  { name: '90–100%', min: 90, max: 100 }, { name: '70–89%', min: 70, max: 89 },
  { name: '50–69%', min: 50, max: 69 },   { name: 'Under 50%', min: 1, max: 49 },
];

const StatsPage = ({ animeList, sections }) => {
  const minutes = totalMinutesWatched(animeList);
  const episodes = animeList.reduce((s, a) => s + totalWatched(a), 0);
  const rated = animeList.filter(a => a.rating);
  const avg = rated.length ? Math.round(rated.reduce((s, a) => s + a.rating, 0) / rated.length) : null;

  // Watch time by genre (an anime's watched minutes count for each of its genres)
  const byGenre = useMemo(() => {
    const m = {};
    for (const a of animeList) {
      const min = totalMinutesWatched([a]);
      if (!min) continue;
      for (const g of (a.genre || [])) m[g] = (m[g] || 0) + min;
    }
    const rows = Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 6);
    const max = rows[0]?.[1] || 1;
    return rows.map(([name, v]) => ({ name, pct: (v / max) * 100, value: formatWatchTime(v) }));
  }, [animeList]);

  const spread = useMemo(() => {
    const counts = BUCKETS.map(b => ({ ...b, n: rated.filter(a => a.rating >= b.min && a.rating <= b.max).length }));
    const max = Math.max(...counts.map(c => c.n), 1);
    return counts.map(c => ({ name: c.name, pct: (c.n / max) * 100, value: c.n }));
  }, [rated]);

  const perSection = useMemo(() => {
    const rows = sections.map(s => ({ name: s.label, n: animeList.filter(a => a.section === s.key).length }));
    const max = Math.max(...rows.map(r => r.n), 1);
    return rows.map(r => ({ name: r.name, pct: (r.n / max) * 100, value: r.n }));
  }, [animeList, sections]);

  const top = [...rated].sort((a, b) => b.rating - a.rating).slice(0, 5);
  const topGenres = genreFrequency(animeList).slice(0, 6);
  const maxG = topGenres[0]?.[1] || 1;

  return (
    <div>
      <div className="page-head">
        <div><h1 className="page-title">Stats</h1><p className="page-sub">{animeList.length.toLocaleString()} anime, at a glance</p></div>
      </div>
      <div className="stat-grid">
        <div className="stat-tile glass"><span className="stat-big mono">{formatWatchTime(minutes)}</span><span className="muted">Total watch time</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{episodes.toLocaleString()}</span><span className="muted">Episodes watched</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{avg === null ? '—' : `${avg}%`}</span><span className="muted">Average rating · {rated.length} rated</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{animeList.length.toLocaleString()}</span><span className="muted">Anime tracked</span></div>
      </div>
      <div className="stats-cols">
        <Box title="Watch time by genre">{byGenre.length ? <Bars rows={byGenre} /> : <p className="muted">Watch some episodes of anime that have genres.</p>}</Box>
        <Box title="Rating spread">{rated.length ? <Bars rows={spread} /> : <p className="muted">No ratings yet.</p>}</Box>
      </div>
      <div className="stats-cols">
        <Box title="Anime per section"><Bars rows={perSection} /></Box>
        <Box title="Top rated">
          {top.length === 0 ? <p className="muted">Rate some anime to see your top five.</p> : (
            <div className="top-list">{top.map((a, i) => (
              <div key={a.id} className="row row-between"><span><span className="mono muted">#{i + 1}</span>&nbsp;&nbsp;{a.title}</span><strong className="mono">{a.rating}%</strong></div>
            ))}</div>
          )}
          <hr className="divider" />
          <h2>Most common genres</h2>
          {topGenres.length ? <Bars rows={topGenres.map(([name, n]) => ({ name, pct: (n / maxG) * 100, value: n }))} /> : <p className="muted">Add genres to your anime.</p>}
        </Box>
      </div>
    </div>
  );
};

export default StatsPage;
