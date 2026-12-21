import { useState } from 'react';
import ErrorMessage from '../ErrorMessage.jsx';
import {
  READINESS_LABELS,
  coverageFromCounts,
  effectiveSimuSettings,
  paceSeconds,
  proratedMinutes,
  readiness,
} from '../../domain/exams.js';
import { nameOf } from '../../domain/taxonomy.js';
import { formatDateTime } from '../../domain/time.js';
import { button, card, sectionTitle, stack } from '../../styles/ui.js';

const COUNTS = [
  { value: '10', label: '10' },
  { value: '20', label: '20' },
  { value: '40', label: '40' },
  { value: 'all', label: 'Toutes' },
];

/** Une information de la fiche d'examen. */
function Fact({ label, children }) {
  return (
    <div className="rounded-xl bg-wash px-3 py-2">
      <dt className="text-xs font-semibold tracking-wide text-muted uppercase">{label}</dt>
      <dd className="font-semibold text-ink tabular-nums">{children}</dd>
    </div>
  );
}

/** Fiche d'examen et couverture de la banque (RG-63, RG-68). */
export function ExamCard({ exam, works }) {
  const cov = coverageFromCounts(exam, works);
  const pace = paceSeconds(exam);
  // Avec des mots-clés, les nombres sont des minimums : on n'annonce pas de réduction.
  const short = cov.exact ? cov.rows.filter((r) => r.available < r.required) : [];
  return (
    <section className={card} aria-labelledby={`examen-${exam.code}`}>
      <p className="text-xs font-semibold tracking-wide text-muted uppercase">
        {exam.provider} · {exam.official_code} · {exam.version}
      </p>
      <h2 id={`examen-${exam.code}`} className={sectionTitle}>
        {nameOf(exam)}
      </h2>
      <dl className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
        <Fact label="Examen réel">{exam.question_count} questions</Fact>
        <Fact label="Durée">{exam.duration_minutes} min</Fact>
        <Fact label="Seuil">{exam.pass_threshold_percent} %</Fact>
        <Fact label="Allure">
          ≈ {Math.floor(pace / 60)} min {String(pace % 60).padStart(2, '0')} s / question
        </Fact>
        <Fact label="Banque">
          {cov.exact ? '' : 'au moins '}
          {cov.available} questions
        </Fact>
      </dl>
      <p className="mt-3 text-sm text-ink-soft">
        Langue : {exam.languages.join(', ').toUpperCase()} · retour arrière{' '}
        {exam.allow_back_navigation ? 'autorisé' : 'interdit'} · « À revoir »{' '}
        {exam.allow_flagging ? 'autorisé' : 'interdit'} · pauses{' '}
        {exam.breaks_allowed ? 'autorisées' : 'interdites'}.
      </p>
      {short.length > 0 && (
        <p className="mt-2 rounded-lg border-l-4 border-warning bg-warning/10 px-3 py-2 text-sm text-ink">
          ⚠️ La banque ne couvre pas entièrement {short.length} groupe(s) du blueprint : un examen
          blanc complet sera réduit (RG-63).
        </p>
      )}
      {exam.note_fr && <p className="mt-2 text-sm text-muted">{exam.note_fr}</p>}
    </section>
  );
}

/** Liste des examens blancs d'un examen (RG-64). */
function SimuList({ exam, simus, works, busy, onStart }) {
  const { available, exact } = coverageFromCounts(exam, works);
  return (
    <ul className="flex flex-col gap-2">
      {simus.map((simu) => {
        const settings = effectiveSimuSettings(exam, simu);
        const wanted = simu.question_count ?? exam.question_count;
        const n = exact ? Math.min(wanted, available) : wanted;
        return (
          <li
            key={simu.code}
            className={`${card} flex flex-wrap items-center justify-between gap-3`}
          >
            <div>
              <strong className="block text-ink">{nameOf(simu)}</strong>
              <span className="text-sm text-ink-soft">
                {simu.mode === 'strict' ? 'Strict' : 'Entraînement'} · {n} questions ·{' '}
                {simu.duration_minutes ?? proratedMinutes(exam, n)} min · correction{' '}
                {settings.feedbackMode === 'end' ? 'à la fin' : 'immédiate'}
              </span>
            </div>
            <button
              type="button"
              className={button('primary')}
              disabled={busy}
              onClick={() => onStart(exam, simu)}
            >
              Lancer « {nameOf(simu)} »
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/** Entraînement libre par sections d'une œuvre, corrigé après chaque réponse. */
function TrainingForm({ work, busy, onStart }) {
  const sections = work.sections ?? [];
  const [picked, setPicked] = useState(() => sections.map((s) => s.code));
  const [count, setCount] = useState('20');
  const available = sections
    .filter((s) => picked.includes(s.code))
    .reduce((sum, s) => sum + s.question_count, 0);
  const toggle = (code) =>
    setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]));

  return (
    <form
      className={`${card} ${stack}`}
      onSubmit={(event) => {
        event.preventDefault();
        if (available && !busy) onStart({ work, sections: picked, count });
      }}
    >
      <fieldset>
        <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
          <legend className="font-semibold text-ink">
            Sections ({picked.length}/{sections.length} · {available} questions)
          </legend>
          <span className="flex gap-1">
            <button
              type="button"
              className={button('ghost', 'min-h-9 px-3 text-sm')}
              onClick={() => setPicked(sections.map((s) => s.code))}
            >
              Tout sélectionner
            </button>
            <button
              type="button"
              className={button('ghost', 'min-h-9 px-3 text-sm')}
              onClick={() => setPicked([])}
            >
              Aucune
            </button>
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {sections.map((s) => {
            const on = picked.includes(s.code);
            return (
              <button
                type="button"
                key={s.code}
                aria-pressed={on}
                onClick={() => toggle(s.code)}
                className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 py-2 text-left text-sm transition-colors duration-200 ${
                  on
                    ? 'border-accent bg-accent-soft/40 text-ink'
                    : 'border-line bg-raised text-muted'
                }`}
              >
                <span className="font-mono text-xs font-semibold text-accent-strong">{s.code}</span>
                <span className="flex-1">{nameOf(s)}</span>
                <span className="text-xs tabular-nums">{s.question_count}</span>
                <span className="sr-only">{on ? ' — sélectionnée' : ' — non sélectionnée'}</span>
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-semibold text-ink">Nombre de questions</legend>
        <div className="flex flex-wrap gap-2">
          {COUNTS.map((c) => (
            <label
              key={c.value}
              className={`inline-flex min-h-11 cursor-pointer items-center rounded-lg border px-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent ${
                count === c.value
                  ? 'border-accent bg-accent-strong font-semibold text-on-accent'
                  : 'border-line bg-raised text-ink'
              }`}
            >
              <input
                type="radio"
                name="training-count"
                className="sr-only"
                checked={count === c.value}
                onChange={() => setCount(c.value)}
              />
              {c.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className={button('secondary')} disabled={!available || busy}>
          Commencer l’entraînement
        </button>
        <span className="text-sm text-muted">
          {available
            ? 'Correction et explication après chaque réponse, sans chrono.'
            : 'Sélectionne au moins une section.'}
        </span>
      </div>
    </form>
  );
}

/** Dernières sessions et indice de préparation (RG-45, RG-67). */
function HistoryPanel({ history, exams, onClear }) {
  if (!history.length) {
    return (
      <p className="text-ink-soft">
        Aucune session pour l’instant. Tes résultats s’afficheront ici, enregistrés sur ce
        navigateur uniquement.
      </p>
    );
  }
  return (
    <div className={stack}>
      <ul className="divide-y divide-line">
        {history.slice(0, 8).map((h) => (
          <li
            key={h.id}
            className="flex flex-wrap items-baseline justify-between gap-2 py-2 text-sm"
          >
            <span className="text-ink">
              {h.kind === 'simu' ? h.title : 'Entraînement'} · {h.delivered} questions
              <span className="block text-xs text-muted">{formatDateTime(h.date)}</span>
            </span>
            <span
              className={`font-semibold tabular-nums ${h.passed ? 'text-success' : 'text-error'}`}
            >
              {h.passed ? '✅' : '❌'} {h.percent} %
            </span>
          </li>
        ))}
      </ul>
      {exams.map((exam) => {
        const r = readiness(
          exam,
          history.filter((h) => h.kind === 'simu' && h.examCode === exam.code),
        );
        return (
          <p key={exam.code} className="rounded-xl bg-wash px-4 py-3 text-sm text-ink">
            <strong>
              Préparation {exam.code} : {READINESS_LABELS[r.status]}
            </strong>
            {r.mean != null && <> · moyenne {r.mean} %</>}
            <span className="block text-xs text-muted">
              Indication d’entraînement, sans valeur de prédiction officielle (RG-67).
            </span>
          </p>
        );
      })}
      <div>
        <button type="button" className={button('ghost', 'min-h-9 px-3 text-sm')} onClick={onClear}>
          Effacer l’historique
        </button>
      </div>
    </div>
  );
}

/** Accueil de la page Examens : fiches, examens blancs, entraînement libre, historique. */
export default function ExamOverview({
  taxonomy,
  history,
  launch,
  onStartSimu,
  onStartTraining,
  onClearHistory,
}) {
  const exams = taxonomy.exams ?? [];
  const simus = taxonomy.simu_exams ?? [];
  const works = taxonomy.works ?? [];
  const trainingWorks = works.filter((w) => (w.sections ?? []).length > 0 && w.question_count > 0);
  const busy = launch.status === 'loading';

  return (
    <div className={stack}>
      <header>
        <h1 className="text-gradient-brand text-3xl font-bold tracking-tight sm:text-4xl">
          Prépare ton examen
        </h1>
        <p className="mt-2 text-ink-soft">
          Les examens blancs respectent le blueprint de l’examen réel, au même rythme.
          L’entraînement libre corrige chaque réponse, section par section.
        </p>
      </header>

      {/* Sous l'en-tête collant : visible même si on lance un entraînement en bas de page. */}
      <div role="status" className={busy ? 'sticky top-20 z-10' : 'sr-only'}>
        {busy && (
          <p className="rounded-xl border-2 border-info/50 bg-raised px-4 py-3 text-ink">
            <span aria-hidden="true">⏳ </span>
            Chargement des questions : {launch.title}…
          </p>
        )}
      </div>
      {launch.status === 'error' && (
        <div className="sticky top-20 z-10">
          <ErrorMessage
            message={`Impossible de charger les questions : ${launch.title}. ${launch.message} Vérifie ta connexion, puis réessaie.`}
            actionLabel="Réessayer"
            onAction={launch.run}
          />
        </div>
      )}

      {exams.length === 0 && (
        <p className="text-ink-soft">Aucun examen n’est décrit dans la taxonomie.</p>
      )}

      {exams.map((exam) => (
        <div key={exam.code} className={stack}>
          <ExamCard exam={exam} works={works} />
          <h2 className={sectionTitle}>Examens blancs</h2>
          <SimuList
            exam={exam}
            simus={simus.filter((s) => s.exam_code === exam.code)}
            works={works}
            busy={busy}
            onStart={onStartSimu}
          />
        </div>
      ))}

      {trainingWorks.map((work) => (
        <section key={work.code} className={stack} aria-labelledby={`entrainement-${work.code}`}>
          <h2 id={`entrainement-${work.code}`} className={sectionTitle}>
            Entraînement libre · {nameOf(work)}
          </h2>
          <TrainingForm work={work} busy={busy} onStart={onStartTraining} />
        </section>
      ))}

      <section className={stack} aria-labelledby="historique">
        <h2 id="historique" className={sectionTitle}>
          Tes dernières sessions
        </h2>
        <HistoryPanel history={history} exams={exams} onClear={onClearHistory} />
      </section>
    </div>
  );
}
