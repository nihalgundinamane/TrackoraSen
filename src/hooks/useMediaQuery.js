import { useState, useEffect } from 'react';

/** True while the given CSS media query matches. Updates live (rotate, resize). */
export const useMediaQuery = (query) => {
  const get = () => (typeof window !== 'undefined' && window.matchMedia ? window.matchMedia(query).matches : false);
  const [matches, setMatches] = useState(get);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
};

/** The same breakpoint the CSS uses for "phone layout". */
export const PHONE_QUERY = '(max-width: 760px)';
export const useIsPhone = () => useMediaQuery(PHONE_QUERY);
