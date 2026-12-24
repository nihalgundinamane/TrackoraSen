/** Keys of the five built-in sections. Custom sections get their own generated keys. */
export const SECTION = {
  WATCHING:    'watching',
  FUTURE:      'future',
  AIRING:      'airing',
  WATCH_AGAIN: 'watchAgain',
  COMPLETED:   'completed',
};

/** Title shown for anime whose section no longer exists, and its URL key. */
export const RECOVERED_TITLE = 'Recovered section';
export const RECOVERED_KEY   = '__recovered';

/** Days an episode can air on. Monday first. */
export const DAYS = [
  { key: 'mon', short: 'Mon', long: 'Monday' },
  { key: 'tue', short: 'Tue', long: 'Tuesday' },
  { key: 'wed', short: 'Wed', long: 'Wednesday' },
  { key: 'thu', short: 'Thu', long: 'Thursday' },
  { key: 'fri', short: 'Fri', long: 'Friday' },
  { key: 'sat', short: 'Sat', long: 'Saturday' },
  { key: 'sun', short: 'Sun', long: 'Sunday' },
];
export const DAY_KEYS = DAYS.map(d => d.key);
