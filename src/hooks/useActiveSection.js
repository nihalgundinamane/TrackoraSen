import { useEffect, useMemo } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { RECOVERED_KEY } from '../utils/constants';

const LAST_KEY = 'trackorasen-last-section';

/**
 * Which section My List is showing: the ?section= link, else the one you used last,
 * else the airing section, else the first section that has anime.
 */
export const useActiveSection = (sections, counts, hasRecovered) => {
  const [params] = useSearchParams();
  const { pathname } = useLocation();

  const valid = useMemo(() => {
    const keys = new Set(sections.map(s => s.key));
    if (hasRecovered) keys.add(RECOVERED_KEY);
    return keys;
  }, [sections, hasRecovered]);

  const fallback = useMemo(() => {
    let stored = null;
    try { stored = localStorage.getItem(LAST_KEY); } catch { /* ignore */ }
    if (stored && valid.has(stored)) return stored;
    const airing = sections.find(s => s.airing && (counts[s.key] || 0) > 0);
    if (airing) return airing.key;
    return (sections.find(s => (counts[s.key] || 0) > 0) || sections[0])?.key;
  }, [sections, counts, valid]);

  const requested = params.get('section');
  const active = requested && valid.has(requested) ? requested : fallback;

  useEffect(() => {
    if (pathname === '/list' && active) {
      try { localStorage.setItem(LAST_KEY, active); } catch { /* ignore */ }
    }
  }, [pathname, active]);

  return active;
};
