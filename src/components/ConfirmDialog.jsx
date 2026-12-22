import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ open, title, body, confirmLabel, onCancel, onConfirm }) {
  const cancel = useRef(null);
  useEffect(() => {
    if (!open) return;
    cancel.current?.focus();
    const onKey = e => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);
  if (!open) return null;
  return (
    <div id="confirm" className="modal" onClick={e => e.target === e.currentTarget && onCancel()}>
      <div className="dialog" role="dialog" aria-modal="true" aria-labelledby="ct">
        <h2 id="ct">{title}</h2>
        <p>{body}</p>
        <div className="row">
          <button id="no" ref={cancel} onClick={onCancel}>Cancel</button>
          <button id="yes" className="primary" onClick={onConfirm}>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
