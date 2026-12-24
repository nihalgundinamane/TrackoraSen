// Looks up cover art via Jikan (MyAnimeList's free public API, CORS-open —
// no key needed). Used by the "Find cover" button in the edit form.
// If the person is offline or Jikan is unreachable, this just returns an
// empty array — the manual "paste an image URL" field always still works.
const JIKAN_SEARCH_URL = 'https://api.jikan.moe/v4/anime';

export const searchAnimeCovers = async (title, { signal } = {}) => {
  const q = title.trim();
  if (!q) return [];

  try {
    const res = await fetch(`${JIKAN_SEARCH_URL}?q=${encodeURIComponent(q)}&limit=6`, { signal });
    if (!res.ok) return [];
    const json = await res.json();
    return (json.data || [])
      .filter(a => a.images?.jpg?.image_url)
      .map(a => ({
        title: a.title,
        imageUrl: a.images.jpg.image_url,
        malUrl: a.url,
      }));
  } catch {
    // Aborted request or network/CORS failure — fail quietly, manual URL still works
    return [];
  }
};
