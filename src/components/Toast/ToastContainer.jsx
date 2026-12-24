import React from 'react';
import { useToasts, useDismissToast } from '../../hooks/useToast';
import { XIcon } from '../Icons';

const ToastContainer = () => {
  const toasts = useToasts();
  const dismiss = useDismissToast();
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast${t.danger ? ' is-warning' : ''}${t.leaving ? ' leaving' : ''}`}>
          <span className="toast-message">{t.message}</span>
          {t.actionLabel && (
            <button className="toast-action" onClick={() => { t.onAction?.(); dismiss(t.id); }}>{t.actionLabel}</button>
          )}
          <button className="toast-close" aria-label="Dismiss" onClick={() => dismiss(t.id)}><XIcon style={{ width: 16, height: 16 }} /></button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
