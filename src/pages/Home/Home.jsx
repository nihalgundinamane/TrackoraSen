import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import CoverImage from '../../components/AnimeCard/CoverImage';
import { totalWatched, totalMinutesWatched, formatWatchTime, progress, totalEpisodes } from '../../utils/helpers';
import { airingToday, daysUntil, dayLong, airingLabel } from '../../utils/airing';
import { isFinishedSection } from '../../utils/progressRules';
import { useUI } from '../../context/UIContext';
import { APP_VERSION } from '../../version';

const Mini = ({ a, line, onOpen }) => (
  <button className="mini glass" onClick={() => onOpen(a.id)} aria-label={`Show ${a.title} in your list`}>
    <span className="cover"><CoverImage src={a.coverUrl} title={a.title} /></span>
    <span className="mini-body"><strong>{a.title}</strong><span className="muted">{line}</span></span>
  </button>
);

const Home = ({ animeList, sections }) => {
  const { jumpTo } = useUI();
  const airingKeys = useMemo(() => new Set(sections.filter(s => s.airing).map(s => s.key)), [sections]);
  const airing = useMemo(() => animeList.filter(a => airingKeys.has(a.section) && a.airingNow), [animeList, airingKeys]);
  const today = useMemo(() => airingToday(airing), [airing]);

  const next = useMemo(() => {
    const dated = airing.filter(a => a.airingDay).map(a => ({ a, n: daysUntil(a.airingDay) })).sort((x, y) => x.n - y.n);
    return dated[0]?.a || null;
  }, [airing]);

  const names = today.slice(0, 3).map(a => a.title);
  const title = today.length > 0
    ? `${today.length} episode${today.length === 1 ? ' is' : 's are'} waiting today.`
    : 'Nothing airs today.';
  const sub = today.length > 0
    ? `${names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0]} ${today.length === 1 ? 'airs' : 'air'} today${today.length > 3 ? ' and more' : ''}.`
    : (next ? `Next up: ${next.title}, ${dayLong(next.airingDay)}.` : 'Mark anime as airing, in the edit form, to see them here.');

  const resume = useMemo(() => animeList
    .filter(a => !isFinishedSection(a.section) && totalWatched(a) > 0 && progress(a) < 1)
    .sort((x, y) => progress(y) - progress(x)).slice(0, 4), [animeList]);

  const minutes = totalMinutesWatched(animeList);
  const episodes = animeList.reduce((s, a) => s + totalWatched(a), 0);

  return (
    <div>
      <h1 className="hero-title">{title}</h1>
      <p className="hero-sub">{sub}</p>
      <div className="hero-actions">
        <Link to="/list" className="btn btn-primary">Open My List</Link>
        <Link to="/watch" className="btn btn-glass">What to watch?</Link>
      </div>

      <div className="stat-grid">
        <div className="stat-tile glass"><span className="stat-big mono">{animeList.length.toLocaleString()}</span><span className="muted">Anime tracked</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{airing.length}</span><span className="muted">Airing and watching</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{episodes.toLocaleString()}</span><span className="muted">Episodes watched</span></div>
        <div className="stat-tile glass"><span className="stat-big mono">{formatWatchTime(minutes)}</span><span className="muted">Time watched</span></div>
      </div>

      {today.length > 0 && (
        <>
          <div className="section-head"><div className="row"><h2>Airing today</h2><span className="count inset mono">{today.length}</span></div></div>
          <div className="home-cols">
            {today.slice(0, 4).map(a => <Mini key={a.id} a={a} onOpen={jumpTo} line={`${totalWatched(a)} / ${totalEpisodes(a) || '?'} · ${airingLabel(a)}`} />)}
          </div>
        </>
      )}

      {resume.length > 0 && (
        <>
          <div className="section-head"><div className="row"><h2>Pick up where you left off</h2><span className="count inset mono">{resume.length}</span></div></div>
          <div className="home-cols">
            {resume.map(a => <Mini key={a.id} a={a} onOpen={jumpTo} line={`${totalWatched(a)} / ${totalEpisodes(a) || '?'} episodes`} />)}
          </div>
        </>
      )}

      <p className="home-version mono">TrackoraSen · Version {APP_VERSION}</p>
    </div>
  );
};

export default Home;
