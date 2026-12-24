/**
 * Safe localStorage access.
 *
 * Reads never throw. Writes report failure instead of swallowing it: the first
 * failed write (storage full, or storage blocked) is handed to whoever
 * registered with setStorageFailureHandler — the app turns that into a
 * visible warning. After a write succeeds again, the next failure is
 * reported afresh.
 */
let failureHandler = null;
let pendingFailure = null; // a failure that happened before any handler was registered
let alreadyWarned = false;

const isQuotaError = (e) =>
  !!e && (
    e.name === 'QuotaExceededError' ||
    e.name === 'NS_ERROR_DOM_QUOTA_REACHED' ||
    e.code === 22 ||
    e.code === 1014
  );

/** Register the callback that receives { full, error }. Returns an unsubscribe function. */
export const setStorageFailureHandler = (fn) => {
  failureHandler = fn;
  if (pendingFailure) {
    const info = pendingFailure;
    pendingFailure = null;
    fn(info);
  }
  return () => { if (failureHandler === fn) failureHandler = null; };
};

export const readJSON = (key) => {
  try {
    const raw = localStorage.getItem(key);
    return raw == null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
};

/** Returns true when the value was stored, false when the browser refused it. */
export const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    alreadyWarned = false;
    return true;
  } catch (error) {
    if (!alreadyWarned) {
      alreadyWarned = true;
      const info = { full: isQuotaError(error), error };
      if (failureHandler) failureHandler(info);
      else pendingFailure = info;
    }
    return false;
  }
};
