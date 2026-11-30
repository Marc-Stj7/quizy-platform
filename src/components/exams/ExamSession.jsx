import { useEffect, useRef } from 'react';
import { pick, pickOptions } from '../../domain/i18n.js';
import { formatCountdown } from '../../domain/time.js';
import { button, card } from '../../styles/ui.js';
import AnswerButton from '../AnswerButton.jsx';
import ProgressBar from '../ProgressBar.jsx';
import Rich from '../Rich.jsx';

const LETTERS = 'ABCD';
/** Grille de navigation (RG-38) : état de chaque question, sans compter sur la couleur seule. */
function QuestionGrid({ session, go }) {
  const immediate = session.settings.feedbackMode === 'immediate';
  return (
    <nav aria-label="Grille des questions" className={card}>
      <ol className="grid grid-cols-[repeat(auto-fill,minmax(2.75rem,1fr))] gap-1.5">
        {session.items.map((item, k) => {
          const a = session.answers[k];
          let tone = 'border-line bg-raised text-ink';
          let state = 'à faire';
          if (a.pos != null) {
            if (immediate && a.locked) {
              const ok = item.order[a.pos] === item.q.correct_answer_index;
              tone = ok
                ? 'border-success bg-success/15 text-ink'
                : 'border-error bg-error/15 text-ink';
              state = ok ? 'juste' : 'fausse';
            } else if (!immediate) {
              tone = 'border-accent bg-accent-soft/50 text-ink';
              state = 'répondue';
            }
          }
          const current = k === session.cur;
          const reachable = session.settings.allowBackNavigation || k >= session.cur;
          return (
            <li key={k}>
              <button
                type="button"
                disabled={!reachable}
                onClick={() => go(k)}
                aria-current={current ? 'step' : undefined}
                aria-label={`Question ${k + 1}, ${state}${a.flag ? ', à revoir' : ''}`}
                className={`relative h-11 w-full rounded-md border text-sm font-semibold tabular-nums enabled:cursor-pointer disabled:opacity-45 ${tone} ${
                  current ? 'ring-2 ring-ink ring-offset-1 ring-offset-raised' : ''
                } ${a.flag ? 'border-b-4 border-b-warning' : ''}`}
              >
                {k + 1}
                {a.flag && (
                  <span aria-hidden="true" className="absolute -top-1 right-0.5 text-xs">
                    ⚑
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Une question d'examen blanc ou d'entraînement libre, avec la grille et le chrono global. */
export default function ExamSession({ exam, onQuit }) {
  const {
    session,
    clock,
    confirmEnd,
    setConfirmEnd,
    choose,
    validate,
    toggleDontKnow,
    toggleFlag,
    go,
    next,
    finish,
  } = exam;
  const k = session.cur;
  const item = session.items[k];
  const a = session.answers[k];
  const st = session.settings;
  const immediate = st.feedbackMode === 'immediate';
  const locked = immediate && a.locked;
  const isLast = k === session.items.length - 1;
  const text = pick(item.q, 'question', st.language);
  const options = pickOptions(item.q, st.language);
  const explanation = pick(item.q, 'explanation', text.lang).text;
  const selected = immediate ? (a.locked ? a.pos : session.sel) : a.pos;
  const good = locked && item.order[a.pos] === item.q.correct_answer_index;
  const answeredCount = session.answers.filter((x) => x.pos != null).length;
  const unanswered = session.items.length - answeredCount;
  const flagged = session.answers.filter((x) => x.flag).length;
  const remaining = session.deadline ? session.deadline - clock : null;

  const nextRef = useRef(null);
  useEffect(() => {
    if (locked) nextRef.current?.focus();
  }, [locked, k]);

  const statusOf = (orig, p) => {
    if (locked) {
      if (orig === item.q.correct_answer_index) return 'correct';
      if (p === a.pos) return 'wrong';
      return 'other';
    }
    return p === selected ? 'chosen' : 'idle';
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="font-semibold text-ink">
          {session.kind === 'simu'
            ? `Examen blanc · ${st.mode === 'strict' ? 'strict' : 'entraînement'} · ${session.title}`
            : session.title}
        </span>
        <span className="flex flex-wrap items-center gap-2">
          <span className="rounded-full border border-line bg-raised px-3 py-1 tabular-nums">
            {answeredCount}/{session.items.length} répondues
          </span>
          {remaining != null && (
            <span
              role="timer"
              aria-label="Temps restant"
              className={`rounded-full border px-3 py-1 font-mono tabular-nums ${
                remaining < 300_000
                  ? 'border-warning bg-warning/15 text-ink'
                  : 'border-line bg-raised text-ink'
              }`}
            >
              ⏱ {formatCountdown(remaining / 1000)}
            </span>
          )}
          <button
            type="button"
            className={button('ghost', 'min-h-9 px-3 text-sm')}
            onClick={onQuit}
          >
            Quitter
          </button>
        </span>
      </div>
      <ProgressBar value={k + 1} max={session.items.length} label="Progression" />

      <article className={`${card} flex flex-col gap-4`}>
        <p className="flex flex-wrap justify-between gap-2 text-xs font-semibold tracking-wide text-muted uppercase">
          <span>{item.group}</span>
          <span>
            Question {k + 1} / {session.items.length} · {text.lang.toUpperCase()}
            {text.fallback ? ' (traduction indisponible)' : ''}
          </span>
        </p>
        <h2 lang={text.lang} className="text-xl font-bold text-ink sm:text-2xl">
          <Rich t={text.text} />
        </h2>
        <div
          role="group"
          aria-label="Propositions de réponse"
          className="flex flex-col gap-2"
          lang={text.lang}
        >
          {item.order.map((orig, p) => (
            <AnswerButton
              key={`${k}-${p}`}
              letter={LETTERS[p]}
              text={<Rich t={options[orig]} />}
              status={statusOf(orig, p)}
              disabled={locked}
              onClick={() => choose(p)}
            />
          ))}
        </div>

        <label className="flex min-h-11 cursor-pointer items-center gap-2 text-ink">
          <input
            type="checkbox"
            className="size-5 accent-[var(--warning)]"
            checked={a.dk}
            disabled={locked}
            onChange={toggleDontKnow}
          />
          <span aria-hidden="true">?</span> Je n’en savais rien{' '}
          <kbd className="text-xs text-muted">(U)</kbd>
        </label>

        <div aria-live="polite">
          {locked && (
            <div
              className={`rounded-xl border-l-4 px-4 py-3 ${good ? 'border-success bg-success/10' : 'border-error bg-error/10'}`}
            >
              <strong className="block text-ink">
                {good ? (
                  '✅ Correct.'
                ) : (
                  <>
                    ❌ Incorrect. La bonne réponse est :{' '}
                    <Rich t={options[item.q.correct_answer_index]} />
                  </>
                )}
              </strong>
              {explanation && (
                <p className="mt-1 text-ink-soft" lang={text.lang}>
                  <Rich t={explanation} />
                </p>
              )}
            </div>
          )}
        </div>
      </article>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {st.allowBackNavigation && (
            <button
              type="button"
              className={button('secondary')}
              disabled={k === 0}
              onClick={() => go(k - 1)}
            >
              ← Précédente
            </button>
          )}
          {st.allowFlagging && !immediate && (
            <button
              type="button"
              aria-pressed={a.flag}
              onClick={toggleFlag}
              className={button(
                'secondary',
                a.flag ? 'border-warning bg-warning/15' : 'border-dashed',
              )}
            >
              ⚑ {a.flag ? 'À revoir' : 'Marquer à revoir'}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          {!immediate && !isLast && (
            <button
              type="button"
              className={button('secondary')}
              onClick={() => setConfirmEnd(true)}
            >
              Terminer
            </button>
          )}
          {immediate && !locked ? (
            <button
              type="button"
              className={button('primary')}
              disabled={session.sel == null}
              onClick={validate}
            >
              Valider
            </button>
          ) : (
            <button type="button" ref={nextRef} className={button('primary')} onClick={next}>
              {isLast && immediate ? 'Voir le résultat' : isLast ? 'Terminer' : 'Suivante →'}
            </button>
          )}
        </div>
      </div>

      {confirmEnd && (
        <div
          role="alertdialog"
          aria-label="Terminer l'examen blanc"
          className={`${card} flex flex-wrap items-center justify-between gap-3 border-warning`}
        >
          <p className="text-ink">
            {unanswered ? `${unanswered} question(s) sans réponse. ` : ''}
            {flagged ? `${flagged} question(s) à revoir. ` : ''}
            Terminer maintenant ?
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              className={button('secondary')}
              onClick={() => setConfirmEnd(false)}
            >
              Continuer
            </button>
            <button type="button" className={button('primary')} onClick={() => finish('submit')}>
              Terminer et voir le résultat
            </button>
          </div>
        </div>
      )}

      <QuestionGrid session={session} go={go} />

      <p className="text-xs text-muted">
        Clavier : A–D ou 1–4 pour choisir · U « Je n’en savais rien »
        {st.allowFlagging && !immediate ? ' · F à revoir' : ''} · Entrée pour valider ou avancer
        {st.allowBackNavigation ? ' · ← → pour naviguer' : ''} · Échap pour quitter
      </p>
    </div>
  );
}
