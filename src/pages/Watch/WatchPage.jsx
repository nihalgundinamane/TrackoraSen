import React, { useState, useMemo, useRef, useEffect } from 'react';
import CoverImage from '../../components/AnimeCard/CoverImage';
import { DiceIcon } from '../../components/Icons';
import { totalEpisodes } from '../../utils/helpers';
import { SECTION } from '../../utils/constants';
import { useUI } from '../../context/UIContext';

/** What to Watch: a random pick from a section you choose, optionally narrowed by genre. */
const WatchPage = ({ animeList, sections, onStart }) => {
  const { jumpTo } = useUI();
  const [source, setSource] = useState(SECTION.FUTURE);
  const [genre, setGenre] = useState('');
  const [picked, setPicked] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [history, setHistory] = useState([]);
  const timer = useRef(null);
  useEffect(() => () => clearInterval(timer.current), []);

  const sourceKey = sections.some(s => s.key === source) ? source : sections[0]?.key;
  const pool = useMemo(() => animeList.filter(a => a.section === sourceKey), [animeList, sourceKey]);
  const genres = useMemo(() => [...new Set(pool.flatMap(a => a.genre || []))].sort((a, b) => a.localeCompare(b)), [pool]);
  const candidates = useMemo(() => genre ? pool.filter(a => (a.genre || []).includes(genre)) : pool, [pool, genre]);

  const spin = () => {
    if (!candidates.length || spinning) return;
    setSpinning(true);
    const final = candidates[Math.floor(Math.random() * candidates.length)];
    let ticks = 0;
    clearInterval(timer.current);
    timer.current = setInterval(() => {
      ticks += 1;
      if (ticks > 10) {
        clearInterval(timer.current);
        setPicked(final); setSpinning(false);
        setHistory(h => [final, ...h.filter(x => x.id !== final.id)].slice(0, 5));
      } else {
        setPicked(candidates[Math.floor(Math.random() * candidates.length)]);
      }
    }, 70);
  };

  const eps = picked ? totalEpisodes(picked) : 0;
  return (
    <div>
      <h1 className="page-title">What to Watch</h1>
      <p className="page-sub">Can't decide? Let the list choose.</p>

      <div className="pick-layout">
        <div className="stack">
          <div className="glass panel">
            <div className="field-row">
              <div className="field">
                <label className="label" htmlFor="pick-source">Pick from</label>
                <select id="pick-source" className="select" value={sourceKey} onChange={e => { setSource(e.target.value); setGenre(''); setPicked(null); }}>
                  {sections.map(s => <option key={s.key} value={s.key}>{s.label} ({animeList.filter(a => a.section === s.key).length})</option>)}
                </select>
              </div>
              <div className="field">
                <label className="label" htmlFor="pick-genre">Genre</label>
                <select id="pick-genre" className="select" value={genre} onChange={e => setGenre(e.target.value)}>
                  <option value="">Any genre</option>
                  {genres.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <div className="row">
              <button className="btn btn-primary" onClick={spin} disabled={!candidates.length || spinning}><DiceIcon />{picked ? 'Spin again' : 'Spin'}</button>
              <span className="muted">{candidates.length} to choose from</span>
            </div>
          </div>

          <div className="glass pick-stage" aria-live="polite">
            {!picked ? (
              <p className="pick-placeholder">{candidates.length ? 'Press Spin to get a pick.' : 'Nothing to pick from here. Choose another section.'}</p>
            ) : (
              <div className={`pick-result${spinning ? ' spinning' : ''}`}>
                <div className="cover"><CoverImage src={picked.coverUrl} title={picked.title} /></div>
                <div className="stack" style={{ gap: 12, flex: 1, minWidth: 0 }}>
                  <span className="label">{spinning ? 'Choosing…' : 'Tonight, watch'}</span>
                  <h2 className="pick-title">{picked.title}</h2>
                  <p className="muted">{eps ? `${eps} episodes` : 'Episode count unknown'}{picked.rating ? ` · rated ${picked.rating}%` : ''}</p>
                  {picked.genre?.length > 0 && <div className="tags">{picked.genre.slice(0, 5).map(g => <span key={g} className="pill" style={{ height: 32, padding: '0 14px' }}>{g}</span>)}</div>}
                  {!spinning && (
                    <div className="row" style={{ flexWrap: 'wrap' }}>
                      {picked.section !== SECTION.WATCHING && <button className="btn btn-primary" onClick={() => onStart(picked)}>Start watching</button>}
                      <button className="btn btn-glass" onClick={() => jumpTo(picked.id)}>View in list</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>

        <aside className="glass pick-history" aria-label="Recent picks">
          <h2 style={{ fontSize: 18, fontWeight: 700 }}>Recent picks</h2>
          {history.length === 0 ? <p className="muted">Your last five picks show up here.</p> : (
            <ul>{history.map(h => <li key={h.id}><span>{h.title}</span></li>)}</ul>
          )}
        </aside>
      </div>
    </div>
  );
};

export default WatchPage;
