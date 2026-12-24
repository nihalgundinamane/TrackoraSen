import React, { useState, useRef, useEffect } from 'react';
import { SearchIcon } from '../Icons';
import { useUI } from '../../context/UIContext';

/** Live search across every anime. Picking a result opens it in its section; no match offers "Add". */
const SearchBox = ({ animeList, sections, className = '', placeholder }) => {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const { jumpTo, openAdd } = useUI();

  useEffect(() => {
    const onDown = (e) => { if (!wrap.current?.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, []);

  const term = q.trim().toLowerCase();
  const results = term ? animeList.filter(a => a.title.toLowerCase().includes(term)).slice(0, 8) : [];
  const labelOf = (key) => sections.find(s => s.key === key)?.label || 'Recovered section';

  const pick = (a) => { setOpen(false); setQ(''); jumpTo(a.id); };
  const add = () => { setOpen(false); const t = q.trim(); setQ(''); openAdd({ title: t }); };

  return (
    <div className={`search ${className}`} ref={wrap}>
      <label className="search-field">
        <SearchIcon />
        <input
          type="search" value={q} placeholder={placeholder || `Search ${animeList.length} anime`}
          aria-label="Search your anime"
          onChange={e => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={e => { if (e.key === 'Escape') setOpen(false); if (e.key === 'Enter' && results[0]) pick(results[0]); }}
        />
      </label>
      {open && term && (
        <div className="search-menu glass">
          {results.map(a => (
            <button key={a.id} className="search-item" onClick={() => pick(a)}>
              <span>{a.title}</span><small>{labelOf(a.section)}</small>
            </button>
          ))}
          {results.length === 0 && <p className="search-empty">Nothing called “{q.trim()}” yet.</p>}
          {!results.some(a => a.title.toLowerCase() === term) && (
            <button className="search-item" onClick={add}><span>Add “{q.trim()}”</span><small>New anime</small></button>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBox;
