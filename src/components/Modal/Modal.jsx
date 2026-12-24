import React, { useRef } from 'react';
import { useFocusTrap } from '../../hooks/useFocusTrap';
import { useEscapeClose } from '../../hooks/useEscapeClose';
import { XIcon } from '../Icons';

/**
 * Shared dialog chrome. The scrim and the panel sit in ONE layer that fades in as a
 * group, so overlapping translucent parts never flash through each other.
 * On phones the panel becomes a bottom sheet (forms.css).
 */
const Modal = ({ title, onClose, size = '', role = 'dialog', hideClose = false, suspended = false, children }) => {
  const boxRef = useRef(null);
  // `suspended`: another dialog is open on top, so this one stops listening for Esc / Tab
  useFocusTrap(boxRef, !suspended);
  useEscapeClose(onClose, !suspended);
  return (
    <div className="modal-layer" role={role} aria-modal="true" aria-label={title}>
      <div className="modal-scrim" onClick={onClose} />
      <div className={`modal glass ${size}`} ref={boxRef}>
        <div className="modal-title">
          <h2>{title}</h2>
          {!hideClose && (
            <button className="btn-icon" onClick={onClose} aria-label="Close"><XIcon /></button>
          )}
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
