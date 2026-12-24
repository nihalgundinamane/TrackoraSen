import { useEffect, useRef } from 'react';

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Traps Tab focus inside a modal while it's open, moves focus into it on
 * mount, and restores focus to whatever triggered it on close/unmount.
 * Attach `containerRef` to the modal's outer box (not the overlay).
 */
export const useFocusTrap = (containerRef, isOpen = true) => {
  const previouslyFocused = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    previouslyFocused.current = document.activeElement;

    const container = containerRef.current;
    if (!container) return;

    // Focus the first focusable element (skip the × close button so
    // keyboard users land on something meaningful, e.g. the title field)
    const focusables = () => Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
    const initial = focusables().find(el => !el.classList.contains('modal-close')) || focusables()[0];
    initial?.focus();

    const handleKeyDown = (e) => {
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];

      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      // Restore focus to whatever opened the modal
      previouslyFocused.current?.focus?.();
    };
  }, [containerRef, isOpen]);
};
