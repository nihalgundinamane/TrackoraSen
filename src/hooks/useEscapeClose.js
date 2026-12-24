import { useEffect } from 'react';

/** Closes a modal on Escape — shared so every modal behaves the same way. */
export const useEscapeClose = (onClose, isOpen = true) => {
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [onClose, isOpen]);
};
