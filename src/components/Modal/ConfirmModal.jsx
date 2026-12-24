import React from 'react';
import Modal from './Modal';

/** Small "are you sure?" dialog. `extra` adds a third button (e.g. "View existing"). */
const ConfirmModal = ({
  title = 'Are you sure?', message,
  confirmLabel = 'Delete', cancelLabel = 'Cancel',
  extraLabel, onExtra,
  onConfirm, onCancel,
}) => (
  <Modal title={title} onClose={onCancel} size="modal-sm" role="alertdialog" hideClose>
    {message && <p className="muted" style={{ fontSize: 14 }}>{message}</p>}
    <div className="modal-actions">
      <button className="btn btn-glass" onClick={onCancel} autoFocus>{cancelLabel}</button>
      {extraLabel && <button className="btn btn-glass" onClick={onExtra}>{extraLabel}</button>}
      <button className="btn btn-primary" onClick={onConfirm}>{confirmLabel}</button>
    </div>
  </Modal>
);

export default ConfirmModal;
