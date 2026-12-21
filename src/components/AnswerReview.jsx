import { useState } from 'react';
import { formatTime } from '../domain/time.js';
import { sectionTitle } from '../styles/ui.js';
import ChoiceGroup from './ChoiceGroup.jsx';
import Rich from './Rich.jsx';

const FILTERS = [
  { value: 'all', label: 'Toutes' },
  { value: 'errors', label: 'Erreurs uniquement' },
];

const ACCENTS = {
  correct: 'border-l-success',
  wrong: 'border-l-error',
  timeout: 'border-l-warning',
};

/** Correction détaillée (UC-06), filtrable : toutes les questions ou les erreurs uniquement. */
export default function AnswerReview({ answers }) {
  const [filter, setFilter] = useState('all');
  const shown = answers
    .map((answer, i) => ({ ...answer, number: i + 1 }))
    .filter((answer) => filter === 'all' || !answer.correct);

  return (
    <section className="flex flex-col gap-4" aria-labelledby="titre-correction">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-3">
        <h2 id="titre-correction" className={sectionTitle}>
          Correction
        </h2>
        <ChoiceGroup
          name="filtre-correction"
          legend="Afficher"
          layout="inline"
          options={FILTERS}
          value={filter}
          onChange={setFilter}
        />
      </div>
      {shown.length === 0 && <p className="text-ink-soft">Aucune erreur : bravo !</p>}
      <ol className="flex flex-col gap-3">
        {shown.map((a) => {
          const kind = a.timedOut ? 'timeout' : a.correct ? 'correct' : 'wrong';
          const icon = { timeout: '⏱', correct: '✅', wrong: '❌' }[kind];
          const status = { timeout: 'Temps écoulé', correct: 'Bonne réponse', wrong: 'Erreur' }[
            kind
          ];
          return (
            <li
              key={a.number}
              // content-visibility : le navigateur ne dessine que les réponses visibles (jusqu'à 500).
              className={`flex flex-col gap-1.5 rounded-xl border border-l-4 border-line bg-raised px-4 py-3 [contain-intrinsic-size:auto_7rem] [content-visibility:auto] ${ACCENTS[kind]}`}
            >
              <p className="font-semibold break-words text-ink">
                <span aria-hidden="true">{icon} </span>
                <span className="sr-only">{status} : </span>
                {a.number}. <Rich t={a.question} />
              </p>
              <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft tabular-nums">
                {a.timedOut ? (
                  <span>Temps écoulé</span>
                ) : (
                  <span className="break-words">
                    Ta réponse : <Rich t={a.options[a.choiceIndex]} />
                  </span>
                )}
                {!a.correct && (
                  <span className="break-words">
                    Bonne réponse : <Rich t={a.options[a.correctIndex]} />
                  </span>
                )}
                <span>{a.seconds}&nbsp;s</span>
                <span>{formatTime(a.answeredAt)}</span>
                <span>{a.points}&nbsp;pts</span>
              </p>
              {a.explanation && (
                <p className="text-sm break-words text-ink-soft">
                  💡 <Rich t={a.explanation} />
                </p>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
