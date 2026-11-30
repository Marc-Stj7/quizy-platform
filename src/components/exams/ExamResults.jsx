import { useState } from 'react';
import { pick, pickOptions } from '../../domain/i18n.js';
import { button, card, sectionTitle, stack } from '../../styles/ui.js';
import ProgressBar from '../ProgressBar.jsx';
import Rich from '../Rich.jsx';
import Verdict from '../Verdict.jsx';

/** Matrice de maîtrise (RG-37) : libellé, icône et couleur de chaque case. */
const MASTERY = {
  mastered: { label: 'Maîtrisé', icon: '✅', tone: 'border-success' },
  lucky: { label: 'Réussi par chance', icon: '🍀', tone: 'border-warning' },
  confused: { label: 'Confusion', icon: '🔀', tone: 'border-error' },
  gap: { label: 'Lacune', icon: '🕳️', tone: 'border-warning' },
};

/** Résultat d'un examen blanc ou d'un entraînement libre. */
export default function ExamResults({ result, onBack, onRetry }) {
  const [onlyWeak, setOnlyWeak] = useState(true);
  const { score, rows, groups, title, endedBy, warnings } = result;
  const weak = rows.filter((r) => !r.correct || r.dk);
  const shown = onlyWeak ? weak : rows;
  const lowGroups = Object.entries(groups)
    .filter(([, g]) => g.percent < score.threshold)
    .map(([code]) => code);

  return (
    <div className={stack}>
      <section
        className={`${card} ${stack} items-center text-center`}
        aria-labelledby="score-examen"
      >
        <p className="text-sm text-muted">
          {title}
          {endedBy === 'timeout' ? ' · ⏱ temps écoulé' : ''}
        </p>
        <h1
          id="score-examen"
          className="text-gradient-brand text-5xl font-bold tracking-tight tabular-nums"
        >
          {score.percent} %
        </h1>
        <Verdict passed={score.passed} passThreshold={score.threshold} />
        <p className="text-ink-soft">
          {score.correct} bonne(s) réponse(s) sur {score.total}.{' '}
          {lowGroups.length
            ? `À retravailler : ${lowGroups.join(', ')}.`
            : 'Aucun groupe sous le seuil.'}
        </p>
      </section>

      {warnings?.length > 0 && (
        <p className="rounded-lg border-l-4 border-warning bg-warning/10 px-3 py-2 text-sm text-ink">
          ⚠️ Banque incomplète pour ce blueprint : examen réduit à {score.total} questions.
        </p>
      )}

      <section aria-labelledby="maitrise" className={stack}>
        <h2 id="maitrise" className={sectionTitle}>
          Matrice de maîtrise
        </h2>
        <dl className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {Object.entries(MASTERY).map(([key, m]) => (
            <div key={key} className={`rounded-xl border-l-4 bg-raised px-3 py-2 ${m.tone}`}>
              <dt className="text-sm text-ink-soft">
                <span aria-hidden="true">{m.icon}</span> {m.label}
              </dt>
              <dd className="text-2xl font-bold text-ink tabular-nums">{score.mastery[key]}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="groupes" className={stack}>
        <h2 id="groupes" className={sectionTitle}>
          {result.kind === 'simu' ? 'Par groupe du blueprint' : 'Par section'}
        </h2>
        <ul className="flex flex-col gap-2">
          {Object.entries(groups).map(([code, g]) => {
            const ok = g.percent >= score.threshold;
            return (
              <li
                key={code}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 text-sm"
              >
                <span className="font-mono font-semibold text-ink">{code}</span>
                <span
                  className={`font-semibold tabular-nums ${ok ? 'text-success' : 'text-error'}`}
                >
                  {ok ? '✅' : '❌'} {g.correct}/{g.questions} · {g.percent} %
                </span>
                <ProgressBar
                  value={g.correct}
                  max={g.questions}
                  label={`${code} : ${g.percent} %`}
                  tone={ok ? 'success' : 'primary'}
                  className="col-span-2"
                />
              </li>
            );
          })}
        </ul>
      </section>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button('primary')} onClick={onBack}>
            Retour aux examens
          </button>
          {weak.length > 0 && (
            <button
              type="button"
              className={button('secondary')}
              onClick={() => onRetry(weak.map((r) => r.q))}
            >
              Réviser mes erreurs et incertitudes ({weak.length})
            </button>
          )}
        </div>
        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-ink">
          <input
            type="checkbox"
            className="size-5"
            checked={onlyWeak}
            onChange={(e) => setOnlyWeak(e.target.checked)}
          />
          Erreurs et « Je n’en savais rien » seulement
        </label>
      </div>

      <section aria-labelledby="correction-examen" className={stack}>
        <h2 id="correction-examen" className={sectionTitle}>
          Correction
        </h2>
        {shown.length ? (
          shown.map((r) => {
            const options = pickOptions(r.q, r.lang);
            const explanation = pick(r.q, 'explanation', r.lang).text;
            return (
              <article
                key={r.q.id}
                className={`rounded-xl border border-l-4 border-line bg-raised px-4 py-3 ${r.correct ? 'border-l-success' : 'border-l-error'}`}
              >
                <p className="text-xs font-semibold tracking-wide text-muted uppercase">
                  {r.group} · {MASTERY[r.mastery].icon} {MASTERY[r.mastery].label}
                </p>
                <p className="mt-1 font-semibold text-ink" lang={r.lang}>
                  <Rich t={pick(r.q, 'question', r.lang).text} />
                </p>
                <dl
                  className="mt-2 grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 gap-y-1 text-sm"
                  lang={r.lang}
                >
                  <dt className="text-muted">Ta réponse</dt>
                  <dd className="text-ink">
                    {r.userIndex == null ? (
                      <em>Sans réponse</em>
                    ) : (
                      <Rich t={options[r.userIndex]} />
                    )}
                    {r.dk ? " · Je n'en savais rien" : ''}
                  </dd>
                  {!r.correct && (
                    <>
                      <dt className="text-muted">Bonne réponse</dt>
                      <dd className="text-ink">
                        <Rich t={options[r.q.correct_answer_index]} />
                      </dd>
                    </>
                  )}
                </dl>
                {explanation && (
                  <p className="mt-2 text-sm text-ink-soft" lang={r.lang}>
                    <Rich t={explanation} />
                  </p>
                )}
              </article>
            );
          })
        ) : (
          <p className="text-ink-soft">Rien à revoir : toutes tes réponses sont justes et sûres.</p>
        )}
      </section>
    </div>
  );
}
