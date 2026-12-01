/**
 * Une proposition de réponse (écrans 2 à 4).
 * `status` : 'idle' (pas encore répondu), 'chosen' (réponse enregistrée, correction à la fin),
 * 'correct' (bonne réponse révélée), 'wrong' (choix faux), 'other' (autre proposition).
 * La couleur n'est jamais le seul indicateur : icône et texte caché accompagnent l'état (B3).
 */
const STATUS = {
  idle: {
    box: 'border-line bg-raised hover:enabled:border-accent hover:enabled:bg-wash',
    letter: 'bg-wash text-ink',
  },
  correct: {
    box: 'border-success bg-success/10 font-semibold',
    letter: 'bg-success text-raised',
    icon: '✅',
    text: ' — bonne réponse',
  },
  wrong: {
    box: 'border-error bg-error/10',
    letter: 'bg-error text-raised',
    icon: '❌',
    text: ' — ta réponse, fausse',
  },
  chosen: {
    box: 'border-info border-l-8 bg-info/10 font-semibold',
    letter: 'bg-info text-raised',
    text: ' — ta réponse',
  },
  other: { box: 'border-line bg-raised opacity-70', letter: 'bg-wash text-ink-soft' },
};

export default function AnswerButton({ letter, text, status, disabled, onClick }) {
  const style = STATUS[status];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`flex min-h-14 w-full min-w-0 items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-ink transition-colors duration-200 enabled:cursor-pointer ${style.box}`}
    >
      <span
        aria-hidden="true"
        className={`grid size-8 flex-none place-items-center rounded-full text-sm font-bold ${style.letter}`}
      >
        {letter}
      </span>
      <span className="min-w-0 flex-1 break-words">{text}</span>
      {style.icon && (
        <span aria-hidden="true" className="flex-none">
          {style.icon}
        </span>
      )}
      {style.text && <span className="sr-only">{style.text}</span>}
    </button>
  );
}
