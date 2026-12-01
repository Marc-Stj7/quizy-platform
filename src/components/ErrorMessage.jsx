import { button } from '../styles/ui.js';

/** Message d'erreur qui dit quoi faire, avec un bouton facultatif (écran 9, B6). */
export default function ErrorMessage({ message, actionLabel, onAction }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-2xl border-2 border-error/60 bg-raised p-6 text-center"
    >
      <p className="text-ink">
        <span aria-hidden="true">⚠️ </span>
        {message}
      </p>
      {onAction && (
        <button type="button" className={button('secondary')} onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
