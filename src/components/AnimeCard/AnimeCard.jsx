import React, { useState, useRef, useEffect, useCallback } from 'react';
import CoverImage from './CoverImage';
import { MinusIcon, PlusIcon, EditIcon, TrashIcon, ChevronIcon, CheckIcon } from '../Icons';
import { progress, totalWatched, totalEpisodes, seasonDisplayLabel } from '../../utils/helpers';
import { airingLabel, dayShort } from '../../utils/airing';
import { burstConfetti } from '../../utils/confetti';

const FORMAT_TEXT = { episodes: 'Episodes', movie: 'Movie', ova: 'OVA', special: 'Special' };

const SeasonRow = ({ season, label, onChangeWatched }) => {
  const isMovie = season.format === 'movie';
  const total = isMovie ? 1 : season.totalEp;
  const pct = total ? Math.min(100, (season.watchedEp / total) * 100) : 0;
  return (
    <div className="season-row">
      <span className="season-name">{label}</span>
      <div className="season-ctrl">
        {isMovie ? (
          <button onClick={() => onChangeWatched(season.watchedEp > 0 ? 0 : 1)} aria-pressed={season.watchedEp > 0}
            aria-label={season.watchedEp > 0 ? `Mark ${label} unwatched` : `Mark ${label} watched`}><CheckIcon /></button>
        ) : (
          <>
            <button onClick={() => onChangeWatched(Math.max(0, season.watchedEp - 1))} aria-label={`Remove an episode of ${label}`}><MinusIcon /></button>
            <span className="stat-num">{season.watchedEp} / {season.totalEp || '?'}</span>
            <button onClick={() => onChangeWatched(season.totalEp ? Math.min(season.totalEp, season.watchedEp + 1) : season.watchedEp + 1)} aria-label={`Add an episode of ${label}`}><PlusIcon /></button>
          </>
        )}
      </div>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
    </div>
  );
};

/** One anime. variant "wide": cover beside the details (airing section). variant "tall": cover on top. */
const AnimeCard = ({
  anime, variant = 'tall', showAiring, alsoShown, highlight,
  onEdit, onDelete, onSeasonWatched, onWatchedChange, registerRef,
}) => {
  const [open, setOpen] = useState(false);
  const cardEl = useRef(null);
  useEffect(() => { if (registerRef && cardEl.current) registerRef(anime.id, cardEl.current); }, [anime.id, registerRef]);

  const hasSeasons = anime.seasons?.length > 0;
  const isMovie = !hasSeasons && anime.format === 'movie';
  const watched = totalWatched(anime);
  const total = totalEpisodes(anime);
  const pct = Math.round(progress(anime) * 100);

  const step = useCallback((delta, e) => {
    const cap = anime.totalEpisodes ? anime.totalEpisodes : Infinity;
    const next = Math.min(cap, Math.max(0, anime.watchedEpisodes + delta));
    if (next === anime.watchedEpisodes) return;
    onWatchedChange(anime.id, next);
    if (delta > 0 && anime.totalEpisodes && next === anime.totalEpisodes) burstConfetti(e?.currentTarget);
  }, [anime, onWatchedChange]);

  const seasonStep = useCallback((seasonId, n) => {
    const s = anime.seasons.find(x => x.id === seasonId);
    onSeasonWatched(anime.id, seasonId, n);
    if (s && s.totalEp && n === s.totalEp && n > s.watchedEp) burstConfetti(cardEl.current);
  }, [anime, onSeasonWatched]);

  // Urgency in words: airing day first, otherwise how much is left
  let chip = '';
  if (showAiring && anime.airingNow) chip = airingLabel(anime);
  else if (isMovie) chip = anime.watchedEpisodes > 0 ? 'Watched' : 'Not watched yet';
  else if (total && watched >= total) chip = 'Finished';
  else if (total && watched === 0) chip = 'Not started';
  else if (total) chip = `${total - watched} episode${total - watched === 1 ? '' : 's'} left`;

  const meta = hasSeasons
    ? `${anime.seasons.length} season${anime.seasons.length === 1 ? '' : 's'} · ${watched} / ${total || '?'} episodes`
    : (isMovie ? 'Movie' : `${FORMAT_TEXT[anime.format] || 'Episodes'} · ${watched} / ${anime.totalEpisodes || '?'}`);

  return (
    <article
      ref={cardEl}
      className={`card glass card-${variant}${alsoShown ? ' is-also' : ''}${highlight ? ' is-highlight' : ''}`}
      aria-label={anime.title}
    >
      <div className="cover">
        <CoverImage src={anime.coverUrl} title={anime.title} />
        {showAiring && anime.airingNow && anime.airingDay && <span className="tag-day cover-day">{dayShort(anime.airingDay).toUpperCase()}</span>}
        {alsoShown && <span className="chip cover-also" title="The same anime as the one in Watch Again">Also in Watch Again</span>}
      </div>

      <div className="card-body">
        <h3 className="card-title">{anime.title}</h3>
        <p className="card-meta">{meta}</p>
        {chip ? <span className="chip">{chip}</span> : <span className="chip-slot" />}

        <div className="stat-line">
          <span className="label">Rating</span>
          {anime.rating
            ? <><div className="bar"><i style={{ width: `${anime.rating}%` }} /></div><span className="stat-num">{anime.rating}%</span></>
            : <span className="muted">Not rated yet</span>}
        </div>

        {!isMovie && total > 0 ? (
          <div className="stat-line" role="img" aria-label={`Progress ${pct} percent`}>
            <span className="label">Progress</span>
            <div className="bar"><i style={{ width: `${pct}%` }} /></div>
            <span className="stat-num">{watched} / {total}</span>
          </div>
        ) : !isMovie && !hasSeasons ? (
          <div className="stat-line"><span className="label">Progress</span><span className="muted">{watched} watched · total unknown</span></div>
        ) : <div className="stat-line" />}

        <div className="card-extras">
          {hasSeasons && (
            <>
              <button className="seasons-toggle" aria-expanded={open} onClick={() => setOpen(o => !o)}>
                {open ? 'Hide seasons' : 'Show seasons'}<ChevronIcon />
              </button>
              {open && (
                <div className="season-list inset-box">
                  {anime.seasons.map(s => (
                    <SeasonRow key={s.id} season={s} label={seasonDisplayLabel(s, anime.seasons)}
                      onChangeWatched={(n) => seasonStep(s.id, n)} />
                  ))}
                </div>
              )}
            </>
          )}
          {anime.comment && <p className="card-quote">“{anime.comment}”</p>}
        </div>

        <div className="card-actions">
          <div className="group">
            {isMovie ? (
              <button className="btn-icon" aria-pressed={anime.watchedEpisodes > 0}
                aria-label={anime.watchedEpisodes > 0 ? 'Mark as not watched' : 'Mark as watched'}
                onClick={(e) => { const next = anime.watchedEpisodes > 0 ? 0 : 1; onWatchedChange(anime.id, next); if (next) burstConfetti(e.currentTarget); }}>
                <CheckIcon />
              </button>
            ) : !hasSeasons && (
              <>
                <button className="btn-icon" onClick={(e) => step(-1, e)} aria-label="Remove an episode"><MinusIcon /></button>
                <button className="btn-icon" onClick={(e) => step(1, e)} aria-label="Add an episode"><PlusIcon /></button>
              </>
            )}
          </div>
          <div className="group">
            <button className="btn-ghost-icon" onClick={() => onEdit(anime)} aria-label={`Edit ${anime.title}`}><EditIcon /></button>
            <button className="btn-ghost-icon" onClick={() => onDelete(anime.id)} aria-label={`Delete ${anime.title}`}><TrashIcon /></button>
          </div>
        </div>
      </div>
    </article>
  );
};

export default React.memo(AnimeCard);
