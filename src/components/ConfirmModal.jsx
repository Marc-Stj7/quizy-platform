import { useEffect, useRef } from 'react';
import { button } from '../styles/ui.js';

/**
 * Fenêtre de confirmation (écran 6, B5) : le focus reste piégé à l'intérieur,
 * Échap ferme la fenêtre, et le focus revient ensuite à l'élément qui l'a ouverte.
 */
export default function ConfirmModal({
  title,
  message,
  confirmLabel,
  cancelLabel = 'Annuler',
  onConfirm,
  onCancel,
}) {
  const dialogRef = useRef(null);
  const cancelRef = useRef(null);

  useEffect(() => {
    const opener = document.activeElement;
    cancelRef.current?.focus();
    return () => opener?.focus?.();
  }, []);

  const onKeyDown = (event) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      onCancel();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusable = dialogRef.current.querySelectorAll('button');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center overscroll-contain bg-brand-dark/60 p-4 backdrop-blur-sm">
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titre"
        aria-describedby="modal-message"
        onKeyDown={onKeyDown}
        className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-line bg-raised p-6 shadow-2xl"
      >
        <h2 id="modal-titre" className="text-2xl font-bold tracking-tight text-ink">
          {title}
        </h2>
        <p id="modal-message" className="text-ink-soft">
          {message}
        </p>
        <div className="flex flex-wrap justify-end gap-3 max-sm:flex-col">
          <button ref={cancelRef} type="button" className={button('secondary')} onClick={onCancel}>
            {cancelLabel}
          </button>
          <button type="button" className={button('primary')} onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
