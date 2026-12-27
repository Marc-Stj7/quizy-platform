import { DEFAULT_PASS_THRESHOLD, settingLabel } from '../domain/constants.js';
import { effectiveCount, estimateSeconds, segmentCount } from '../domain/quizEngine.js';
import { formatEstimate } from '../domain/time.js';
import { button, sectionTitle, stack } from '../styles/ui.js';

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

/**
 * Étape 3 « Résumé » (RG-16) : ce qui va se passer, recalculé à chaque changement.
 * `status` : état du chargement des questions de la source ('loading', 'error' ou 'ready').
 */
export default function QuizSummary({ source, settings, pool, status = 'ready', onRetry }) {
  let content;
  if (!source) {
    content = <p className="text-ink-soft">Choisis une source de questions pour commencer.</p>;
  } else if (status === 'loading') {
    content = (
      <p className="text-ink-soft">
        <span aria-hidden="true">⏳ </span>
        Chargement des questions : {source.title}…
      </p>
    );
  } else if (status === 'error') {
    content = (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-semibold text-error">
          <span aria-hidden="true">⚠️ </span>
          Impossible de charger les questions : {source.title}. Vérifie ta connexion, puis réessaie.
          Tes réglages sont gardés.
        </p>
        <button type="button" className={button('secondary')} onClick={onRetry}>
          Réessayer
        </button>
      </div>
    );
  } else if (pool.length === 0) {
    content = (
      <p className="font-semibold text-error">
        Aucune question ne correspond à cette difficulté. Choisis une autre difficulté.
      </p>
    );
  } else {
    const count = effectiveCount(pool.length, settings.questionCount);
    const segments = segmentCount(count, settings.segmentSize);
    const seconds = estimateSeconds(pool, settings.questionCount, settings.timerEnabled);
    content = (
      <>
        <p className="text-lg text-ink">
          <strong>{source.title}</strong> · {settingLabel('difficulty', settings.difficulty)} ·{' '}
          {plural(pool.length, 'question')} disponible{pool.length > 1 ? 's' : ''} →{' '}
          <strong className="text-accent-strong">{plural(count, 'question')}</strong>
        </p>
        <p className="text-ink-soft">
          {plural(segments, 'tranche')} · Chrono {settings.timerEnabled ? 'activé' : 'désactivé'} ·
          Correction {settingLabel('feedbackMode', settings.feedbackMode).toLowerCase()} ·{' '}
          {settingLabel('presentationMode', settings.presentationMode)}
        </p>
        <p className="text-ink-soft">
          Durée estimée : <strong className="text-ink">{formatEstimate(seconds)}</strong> · Seuil de
          réussite :{' '}
          <strong className="text-ink">
            {source.passThreshold ?? DEFAULT_PASS_THRESHOLD}&nbsp;%
          </strong>
        </p>
      </>
    );
  }

  return (
    <section className={stack} aria-labelledby="etape-resume">
      <h2 id="etape-resume" className={sectionTitle}>
        <span className="text-accent-strong">③</span> Résumé
      </h2>
      <div
        aria-live="polite"
        data-testid="resume"
        className="flex flex-col gap-1 rounded-2xl border border-line border-l-4 border-l-accent bg-wash p-5 tabular-nums"
      >
        {content}
      </div>
    </section>
  );
}
