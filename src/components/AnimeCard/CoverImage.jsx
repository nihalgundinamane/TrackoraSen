import React, { useState, useEffect } from 'react';
import { initials } from '../../utils/helpers';

/**
 * Cover art — shown whole, never cropped. The poster keeps its own proportions and sits on a
 * soft blurred copy of itself that fills the rest of the tile. No link → the title's initials.
 * A link that can't load (dead link, blocked host, offline) → a "couldn't load" tile.
 */
const CoverImage = ({ src, title }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);

  if (!src) return <span aria-hidden="true">{initials(title)}</span>;
  if (failed) {
    return (
      <span className="cover-broken" style={{ display: 'flex' }} role="img" aria-label="Cover image unavailable" title="This cover image couldn't be loaded">
        <span>{initials(title)}</span>
        <small>No image</small>
      </span>
    );
  }
  return (
    <>
      <img className="cover-bg" src={src} alt="" aria-hidden="true" loading="lazy" />
      <img className="cover-img" src={src} alt="" loading="lazy" onError={() => setFailed(true)} />
    </>
  );
};

export default CoverImage;
