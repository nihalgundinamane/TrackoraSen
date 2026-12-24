import { useState, useEffect, useCallback } from 'react';

// Module-level pub/sub — lets any hook/component fire a toast via `showToast()`
// without needing a React context provider wrapped around the whole app.
let listeners = [];
let idCounter = 0;

/**
 * showToast(message, opts)
 *   icon        — emoji/char shown in the pill (default '✓')
 *   danger      — red-tinted, for destructive actions
 *   duration    — ms before auto-dismiss (ignored if sticky)
 *   sticky      — stays until manually closed or its action is used
 *   actionLabel — optional button text (e.g. 'Undo', 'Switch')
 *   onAction    — called when the action button is clicked; toast then closes
 */
export const showToast = (message, {
  icon = '✓',
  danger = false,
  duration = 2600,
  sticky = false,
  actionLabel = null,
  onAction = null,
} = {}) => {
  const id = ++idCounter;
  const toast = { id, message, icon, danger, actionLabel, onAction };
  listeners.forEach(fn => fn(prev => [...prev, toast]));

  const dismiss = () => {
    listeners.forEach(fn => fn(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      listeners.forEach(fn => fn(prev => prev.filter(t => t.id !== id)));
    }, 200);
  };

  if (!sticky) setTimeout(dismiss, duration);
  return { id, dismiss };
};

export const useToasts = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    listeners.push(setToasts);
    return () => { listeners = listeners.filter(fn => fn !== setToasts); };
  }, []);

  return toasts;
};

export const useDismissToast = () => {
  return useCallback((id) => {
    listeners.forEach(fn => fn(prev => prev.map(t => t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => {
      listeners.forEach(fn => fn(prev => prev.filter(t => t.id !== id)));
    }, 200);
  }, []);
};
