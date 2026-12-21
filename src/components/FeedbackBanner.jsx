import Rich from './Rich.jsx';

/**
 * Retour après une réponse (écran 4, RG-19). La zone est toujours présente et annoncée
 * par les lecteurs d'écran (`aria-live`) ; elle est vide tant que le joueur n'a pas répondu.
 */
export default function FeedbackBanner({ answer, explanation, feedbackMode, basePoints }) {
  let content = null;
  if (answer) {
    const immediate = feedbackMode === 'immediate';
    if (answer.timedOut) {
      content = (
        <p className="font-semibold text-warning">⏱ Temps écoulé{immediate ? ' — 0 point' : ''}</p>
      );
    } else if (!immediate) {
      content = <p className="font-semibold text-info">✔ Réponse enregistrée</p>;
    } else if (answer.correct) {
      content = (
        <p className="font-semibold text-success">
          ✅ Bonne réponse — +{answer.points} points
          {answer.points > basePoints ? ` (dont ${answer.points - basePoints} de bonus)` : ''}
        </p>
      );
    } else {
      content = <p className="font-semibold text-error">❌ Mauvaise réponse — 0 point</p>;
    }
    if (immediate && explanation) {
      content = (
        <>
          {content}
          <p className="rounded-xl bg-wash px-4 py-3 text-ink-soft">
            💡 <Rich t={explanation} />
          </p>
        </>
      );
    }
  }

  return (
    <div aria-live="polite" className="flex min-h-6 flex-col gap-2">
      {content}
    </div>
  );
}
