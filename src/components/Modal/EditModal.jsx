import React, { useState, useEffect, useCallback, useRef } from 'react';
import Modal from './Modal';
import { LinkIcon, PlusIcon, TrashIcon, XIcon, AlertIcon } from '../Icons';
import { uid, FORMAT_OPTIONS, DEFAULT_RUNTIME_MINUTES, ratingOutOfTen } from '../../utils/helpers';
import { sectionChangeEffect } from '../../utils/progressRules';
import { RECOVERED_TITLE, DAYS } from '../../utils/constants';
import { searchAnimeCovers } from '../../utils/jikan';

const GENRE_SUGGESTIONS = [
  'Action', 'Adventure', 'Comedy', 'Drama', 'Fantasy', 'Harem',
  'Historical', 'Horror', 'Isekai', 'Idol', 'Martial Arts', 'Mecha',
  'Medical', 'Music', 'Mystery', 'Romance', 'Sci-Fi', 'Slice of Life',
  'Sports', 'Supernatural', 'Thriller', 'Dark', 'Game', 'Cultivation',
];

const defaultForm = (anime, initialTitle, defaultSection) => ({
  title: anime?.title || initialTitle || '',
  coverUrl: anime?.coverUrl || '',
  section: anime?.section || defaultSection || 'future',
  genres: anime?.genre ? [...anime.genre] : [],
  format: anime?.format || 'episodes',
  runtimeMinutes: anime?.runtimeMinutes ?? DEFAULT_RUNTIME_MINUTES,
  totalEpisodes: anime?.totalEpisodes ?? '',
  watchedEpisodes: anime?.watchedEpisodes ?? 0,
  rating: anime?.rating ?? '',
  comment: anime?.comment || '',
  airingNow: Boolean(anime?.airingNow),
  airingDay: anime?.airingDay || null,
  airingTime: anime?.airingTime || '',
  seasons: anime?.seasons ? anime.seasons.map(s => ({ ...s, totalEp: s.totalEp ?? '', runtimeMinutes: s.runtimeMinutes ?? DEFAULT_RUNTIME_MINUTES })) : [],
});

/** A total of 0 / blank means "unknown" — only a known total can be exceeded. */
const isKnownTotal = (v) => v !== '' && v !== null && v !== undefined && Number(v) > 0;

/** Guard: watched can never be more than the total. */
const validateForm = (form) => {
  const errors = { flat: null, seasons: {} };
  if (form.seasons.length === 0 && form.format !== 'movie' && isKnownTotal(form.totalEpisodes)
      && Number(form.watchedEpisodes) > Number(form.totalEpisodes)) {
    errors.flat = `Watched (${Number(form.watchedEpisodes)}) can't be more than the total (${Number(form.totalEpisodes)}).`;
  }
  form.seasons.forEach((s, idx) => {
    if (s.format !== 'movie' && isKnownTotal(s.totalEp) && Number(s.watchedEp) > Number(s.totalEp)) {
      const name = (s.label || '').trim() || `Row ${idx + 1}`;
      errors.seasons[s.id] = `${name}: watched (${Number(s.watchedEp)}) can't be more than the total (${Number(s.totalEp)}).`;
    }
  });
  return errors;
};

const buildFields = (form) => ({
  title: form.title.trim(),
  coverUrl: form.coverUrl.trim(),
  section: form.section,
  genre: form.genres,
  // With season rows, each one carries its own format; the entry is just the container
  format: form.seasons.length ? 'episodes' : form.format,
  runtimeMinutes: form.runtimeMinutes !== '' ? Number(form.runtimeMinutes) : DEFAULT_RUNTIME_MINUTES,
  totalEpisodes: form.format === 'movie' ? 1 : (form.totalEpisodes !== '' ? Number(form.totalEpisodes) : null),
  watchedEpisodes: form.format === 'movie'
    ? (Number(form.watchedEpisodes) > 0 ? 1 : 0)
    : (Number(form.watchedEpisodes) || 0),
  rating: form.rating !== '' && Number(form.rating) > 0 ? Number(form.rating) : null,
  comment: form.comment,
  airingNow: form.airingNow,
  airingDay: form.airingDay,
  airingTime: form.airingTime,
  seasons: form.seasons.map(s => ({
    ...s,
    label: (s.label || '').trim(),
    runtimeMinutes: s.runtimeMinutes !== '' && s.runtimeMinutes != null ? Number(s.runtimeMinutes) : DEFAULT_RUNTIME_MINUTES,
    totalEp: s.totalEp !== '' && s.totalEp !== null ? Number(s.totalEp) : null,
    watchedEp: Number(s.watchedEp) || 0,
  })),
});

const GenreInput = ({ genres, onChange }) => {
  const [draft, setDraft] = useState('');
  const commit = (value = draft) => {
    const g = value.trim().replace(/,$/, '').trim();
    if (g && !genres.some(x => x.toLowerCase() === g.toLowerCase())) onChange([...genres, g]);
    setDraft('');
  };
  const suggestions = draft.trim().length > 1
    ? GENRE_SUGGESTIONS.filter(g => g.toLowerCase().startsWith(draft.trim().toLowerCase()) && !genres.includes(g)).slice(0, 6)
    : [];
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div className="tags">
        {genres.map(g => (
          <span key={g} className="pill">{g}
            <button type="button" className="pill-x" aria-label={`Remove ${g}`} onClick={() => onChange(genres.filter(x => x !== g))}><XIcon /></button>
          </span>
        ))}
        <input
          className="tag-input" value={draft} placeholder="Add genre" aria-label="Add genre"
          onChange={e => setDraft(e.target.value)}
          onKeyDown={e => {
            if (e.key === 'Enter' || e.key === ',') { e.preventDefault(); commit(); }
            if (e.key === 'Backspace' && !draft && genres.length) onChange(genres.slice(0, -1));
          }}
          onBlur={() => commit()}
        />
      </div>
      {suggestions.length > 0 && (
        <div className="tags">
          {suggestions.map(g => <button key={g} type="button" className="tag" onMouseDown={e => e.preventDefault()} onClick={() => commit(g)}>{g}</button>)}
        </div>
      )}
    </div>
  );
};

const EditModal = ({ anime, sections, initialTitle, defaultSection, suspended, onClose, onSave, onDelete }) => {
  const [form, setForm] = useState(() => defaultForm(anime, initialTitle, defaultSection));
  const [coverResults, setCoverResults] = useState([]);
  const [coverSearching, setCoverSearching] = useState(false);
  const [coverMessage, setCoverMessage] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);
  const abortRef = useRef(null);

  const set = useCallback((k, v) => setForm(f => ({ ...f, [k]: v })), []);

  useEffect(() => () => abortRef.current?.abort(), []);
  useEffect(() => { setPreviewFailed(false); }, [form.coverUrl]);

  const findCovers = useCallback(async () => {
    if (!form.title.trim()) { setCoverMessage('Type a title first.'); return; }
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setCoverSearching(true); setCoverResults([]); setCoverMessage('');
    const results = await searchAnimeCovers(form.title, { signal: controller.signal });
    setCoverSearching(false);
    setCoverResults(results);
    if (results.length === 0 && !controller.signal.aborted) setCoverMessage('No covers found. Paste an image link instead.');
  }, [form.title]);

  // Format of the entry itself — used when it has no season rows. Each season row has its own Format.
  const setFormat = (fmt) => setForm(f => ({
    ...f, format: fmt,
    totalEpisodes: fmt === 'movie' ? 1 : f.totalEpisodes,
    watchedEpisodes: fmt === 'movie' ? (Number(f.watchedEpisodes) > 0 ? 1 : 0) : f.watchedEpisodes,
  }));

  const addSeason = () => set('seasons', [
    ...form.seasons,
    // The name starts empty; the field shows a "Season n" hint instead of an auto-numbered value
    { id: uid(), label: '', format: form.format === 'movie' ? 'episodes' : form.format, runtimeMinutes: DEFAULT_RUNTIME_MINUTES, totalEp: '', watchedEp: 0 },
  ]);
  const removeSeason = (id) => set('seasons', form.seasons.filter(s => s.id !== id));
  const updateSeason = (id, k, v) => set('seasons', form.seasons.map(s => {
    if (s.id !== id) return s;
    if (k === 'format') return { ...s, format: v, totalEp: v === 'movie' ? 1 : s.totalEp, watchedEp: v === 'movie' ? (Number(s.watchedEp) > 0 ? 1 : 0) : s.watchedEp };
    if (k === 'totalEp') return { ...s, totalEp: v === '' ? '' : (parseInt(v, 10) || 0) };
    if (k === 'watchedEp') return { ...s, watchedEp: parseInt(v, 10) || 0 };
    return { ...s, [k]: v };
  }));

  const errors = validateForm(form);
  const hasErrors = Boolean(errors.flat) || Object.keys(errors.seasons).length > 0;
  const sectionEffect = sectionChangeEffect(anime || null, { ...(anime || {}), ...buildFields(form) });
  const sectionMissing = anime && !(sections || []).some(sec => sec.key === anime.section);
  const isAiringSection = Boolean((sections || []).find(s => s.key === form.section)?.airing);
  const ratingNum = form.rating === '' ? 0 : Number(form.rating);

  const handleSave = () => { if (!hasErrors) onSave(buildFields(form)); };

  return (
    <Modal title={anime ? 'Edit anime' : 'Add anime'} onClose={onClose} suspended={suspended} size="modal-form">
      {/* ── Cover, title, image link ── */}
      <div className="form-top">
        <div className="form-cover">
          <div className="cover" style={{ position: 'relative' }}>
            {form.coverUrl && !previewFailed
              ? <><img className="cover-bg" src={form.coverUrl} alt="" aria-hidden="true" /><img className="cover-img" src={form.coverUrl} alt="" onError={() => setPreviewFailed(true)} /></>
              : <span>{form.coverUrl ? '!' : (form.title.trim() ? form.title.trim().slice(0, 2).toUpperCase() : '')}</span>}
            {form.coverUrl && (
              <button type="button" className="form-cover-remove" aria-label="Remove cover image" onClick={() => set('coverUrl', '')}><XIcon style={{ width: 16, height: 16 }} /></button>
            )}
          </div>
        </div>
        <div className="form-top-fields">
          <div className="field">
            <label className="label" htmlFor="f-title">Title</label>
            <input id="f-title" className="input" value={form.title} placeholder="Title" autoFocus={!anime}
              onChange={e => set('title', e.target.value)} />
          </div>
          <div className="field">
            <label className="label" htmlFor="f-link">Image link</label>
            <div className="link-row">
              <div className="input-wrap">
                <LinkIcon />
                <input id="f-link" type="url" value={form.coverUrl} placeholder="Paste an image link, https://…"
                  onChange={e => set('coverUrl', e.target.value)} />
              </div>
              <button type="button" className="btn btn-glass" onClick={findCovers} disabled={coverSearching}>
                {coverSearching ? 'Searching…' : 'Find cover'}
              </button>
            </div>
            {form.coverUrl && previewFailed && (
              <p className="warn-pill" style={{ alignSelf: 'flex-start' }}><AlertIcon />This link could not be loaded. Check it or find a cover.</p>
            )}
            {coverMessage && <p className="muted">{coverMessage}</p>}
          </div>
        </div>
      </div>
      {coverResults.length > 0 && (
        <div className="cover-results inset-box" role="group" aria-label="Cover suggestions">
          {coverResults.map(r => (
            <button key={r.imageUrl} type="button" className="cover-result" title={r.title}
              onClick={() => { set('coverUrl', r.imageUrl); setCoverResults([]); }}>
              <img src={r.imageUrl} alt={r.title} />
            </button>
          ))}
        </div>
      )}

      {/* ── Section, then genres — one after the other ── */}
      <div className="form-stack">
        <div className="field">
          <label className="label" htmlFor="f-section">Section</label>
          <select id="f-section" className="select" value={form.section} onChange={e => set('section', e.target.value)}>
            {sectionMissing && <option value={anime.section}>{RECOVERED_TITLE} — pick a section</option>}
            {(sections || []).map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
          </select>
          {sectionEffect === 'tick' && <p className="field-hint">Saving will mark every episode with a known total as watched.</p>}
          {sectionEffect === 'restart' && <p className="field-hint">Starting a rewatch — progress will restart from 0.</p>}
        </div>
        <div className="field">
          <span className="label">Genres</span>
          <GenreInput genres={form.genres} onChange={g => set('genres', g)} />
        </div>
      </div>

      {/* ── Airing days: only for a section flagged "airing" ── */}
      {isAiringSection && (
        <div className="airing-box inset-box">
          <div className="setting-row">
            <div><strong>Airing now</strong><p className="muted">Only shown for sections with airing days</p></div>
            <button type="button" role="switch" aria-checked={form.airingNow} aria-label="Airing now" className="switch"
              onClick={() => set('airingNow', !form.airingNow)}><i /></button>
          </div>
          {form.airingNow && (
            <div className="airing-fields">
              <div className="field grow">
                <span className="label" id="f-day-label">Episode day</span>
                <div className="day-picker" role="group" aria-labelledby="f-day-label">
                  {DAYS.map(d => (
                    <button key={d.key} type="button" className={`day-btn${form.airingDay === d.key ? ' on' : ''}`}
                      aria-pressed={form.airingDay === d.key} onClick={() => set('airingDay', form.airingDay === d.key ? null : d.key)}>
                      {d.short}
                    </button>
                  ))}
                </div>
              </div>
              <div className="field time-field">
                <label className="label" htmlFor="f-time">Time</label>
                <input id="f-time" type="time" className="input input-mono" value={form.airingTime} onChange={e => set('airingTime', e.target.value)} />
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── Format (only for an entry without seasons — each season row has its own) beside the rating ── */}
      <div className={`form-2col${form.seasons.length === 0 ? ' format-rating' : ' rating-only'}`}>
        {form.seasons.length === 0 && (
          <div className="field">
            <label className="label" htmlFor="f-format">Format</label>
            <select id="f-format" className="select" value={form.format} onChange={e => setFormat(e.target.value)}>
              {FORMAT_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <div className="rating-head">
            <label className="label" htmlFor="f-rating">Rating</label>
            <div className="row" style={{ gap: 8 }}>
              <span className="rating-value mono">{ratingNum ? `${ratingNum}%` : '—'}</span>
              <span className="muted">{ratingNum ? `= ${ratingOutOfTen(ratingNum)} / 10` : 'any value 0–100'}</span>
              {ratingNum > 0 && <button type="button" className="btn btn-text btn-sm" onClick={() => set('rating', '')}>Clear</button>}
            </div>
          </div>
          <input id="f-rating" type="range" min="0" max="100" step="1" className="range" value={ratingNum}
            style={{ '--v': `${ratingNum}%` }} onChange={e => set('rating', Number(e.target.value))} />
        </div>
      </div>

      <div className="field">
        <label className="label" htmlFor="f-comment">Comment</label>
        <textarea id="f-comment" className="textarea" value={form.comment} placeholder="Add a note" onChange={e => set('comment', e.target.value)} />
      </div>

      {/* ── Episode counts: flat when there are no seasons, otherwise one row per season ── */}
      {form.seasons.length === 0 && (
        <div className="form-3col">
          <div className="field">
            <label className="label" htmlFor="f-runtime">Minutes each</label>
            <input id="f-runtime" type="number" min="0" className="input input-mono" value={form.runtimeMinutes} placeholder={String(DEFAULT_RUNTIME_MINUTES)} onChange={e => set('runtimeMinutes', e.target.value)} />
          </div>
          {form.format !== 'movie' && (
            <>
              <div className="field">
                <label className="label" htmlFor="f-watched">Episodes watched</label>
                <input id="f-watched" type="number" min="0" className="input input-mono" value={form.watchedEpisodes} aria-invalid={Boolean(errors.flat)}
                  onChange={e => set('watchedEpisodes', e.target.value)} />
              </div>
              <div className="field">
                <label className="label" htmlFor="f-total">Total episodes</label>
                <input id="f-total" type="number" min="0" className="input input-mono" value={form.totalEpisodes} placeholder="Unknown"
                  onChange={e => set('totalEpisodes', e.target.value)} />
              </div>
            </>
          )}
        </div>
      )}
      {errors.flat && <p className="field-error" role="alert"><AlertIcon />{errors.flat}</p>}

      <div>
        <div className="seasons-head">
          <span className="label">Seasons</span>
          <button type="button" className="btn btn-glass btn-sm" onClick={addSeason}><PlusIcon />Add season</button>
        </div>
        {form.seasons.length > 0 && (
          <>
            <div className="season-grid header" aria-hidden="true">
              <span className="label">Name</span><span className="label">Format</span><span className="label">Minutes</span>
              <span className="label">Watched</span><span className="label">Total</span><span />
            </div>
            <div className="season-rows">
              {form.seasons.map(s => (
                <div key={s.id} className="season-row-wrap">
                  <div className="season-grid">
                    <div className="col-name">
                      <span className="field-label-sm">Name</span>
                      <input className="input" aria-label="Season name" value={s.label} placeholder={{ episodes: 'Season n', movie: 'Movie title', ova: 'OVA name', special: 'Special name' }[s.format] || 'Season n'}
                        onChange={e => updateSeason(s.id, 'label', e.target.value)} />
                    </div>
                    <div className="col-format">
                      <span className="field-label-sm">Format</span>
                      <select className="select" aria-label="Format" value={s.format} onChange={e => updateSeason(s.id, 'format', e.target.value)}>
                        {FORMAT_OPTIONS.map(o => <option key={o.key} value={o.key}>{o.label}</option>)}
                      </select>
                    </div>
                    <div>
                      <span className="field-label-sm">Minutes</span>
                      <input type="number" min="0" className="input input-mono" aria-label="Minutes per episode" value={s.runtimeMinutes ?? ''} placeholder={String(DEFAULT_RUNTIME_MINUTES)} onChange={e => updateSeason(s.id, 'runtimeMinutes', e.target.value)} />
                    </div>
                    <div>
                      <span className="field-label-sm">Watched</span>
                      <input type="number" min="0" className="input input-mono" aria-label="Episodes watched" aria-invalid={Boolean(errors.seasons[s.id])} value={s.watchedEp} onChange={e => updateSeason(s.id, 'watchedEp', e.target.value)} />
                    </div>
                    <div>
                      <span className="field-label-sm">Total</span>
                      <input type="number" min="0" className="input input-mono" aria-label="Total episodes" value={s.format === 'movie' ? 1 : s.totalEp} placeholder="Unknown" disabled={s.format === 'movie'} onChange={e => updateSeason(s.id, 'totalEp', e.target.value)} />
                    </div>
                    <button type="button" className="btn-icon" aria-label="Remove season" onClick={() => removeSeason(s.id)}><TrashIcon /></button>
                  </div>
                  {errors.seasons[s.id] && <p className="field-error" role="alert"><AlertIcon />{errors.seasons[s.id]}</p>}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="modal-actions">
        {anime && <button type="button" className="btn btn-text" onClick={() => onDelete(anime.id)}>Delete</button>}
        <span className="spacer" />
        <button type="button" className="btn btn-glass" onClick={onClose}>Cancel</button>
        <button type="button" className="btn btn-primary" onClick={handleSave} disabled={hasErrors}
          title={hasErrors ? 'Fix the highlighted episode counts first' : undefined}>
          {anime ? 'Save changes' : 'Add anime'}
        </button>
      </div>
    </Modal>
  );
};

export default EditModal;
