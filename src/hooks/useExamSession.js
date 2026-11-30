import { useCallback, useEffect, useRef, useState } from 'react';
import { DEFAULT_PASS_THRESHOLD } from '../domain/constants.js';
import { drawSimuExam } from '../domain/exams.js';
import { pick } from '../domain/i18n.js';
import { mulberry32, newSeed, shuffle } from '../domain/random.js';
import { groupStats, mastery, scoreSession } from '../domain/scoring.js';
import { loadHistory, saveHistory } from '../services/storageService.js';

/** Réglages de l'entraînement libre : correction immédiate, retour arrière, pas de chrono. */
export const TRAINING_SETTINGS = {
  mode: 'training',
  feedbackMode: 'immediate',
  allowBackNavigation: true,
  allowFlagging: false,
  segmentSize: 0,
};

const blankAnswers = (n) =>
  Array.from({ length: n }, () => ({ pos: null, dk: false, flag: false, locked: false }));

/** Lignes de correction d'une session terminée (une par question, dans l'ordre de passage). */
export function correctionRows(session) {
  return session.items.map((item, k) => {
    const a = session.answers[k];
    const answered = a.pos != null;
    const userIndex = answered ? item.order[a.pos] : null;
    const correct = answered && userIndex === item.q.correct_answer_index;
    return {
      q: item.q,
      userIndex,
      answered,
      correct,
      dk: a.dk,
      group: item.group,
      mastery: mastery({ answered, correct, dontKnow: a.dk }),
      lang: pick(item.q, 'question', session.settings.language).lang,
    };
  });
}

/**
 * Examens blancs et entraînement libre de la page Examens (RG-37 à RG-41, RG-60 à RG-67).
 * `now` et `random` sont remplaçables dans les tests.
 */
export function useExamSession({ now = Date.now, seed = newSeed } = {}) {
  const [session, setSession] = useState(null);
  const [result, setResult] = useState(null);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const [history, setHistory] = useState(() => loadHistory());
  const [clock, setClock] = useState(() => now());
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const begin = useCallback(
    (s) => {
      setResult(null);
      setConfirmEnd(false);
      setClock(now());
      setSession(s);
    },
    [now],
  );

  const startSimu = useCallback(
    (exam, simu, banks) => {
      const draw = drawSimuExam({ exam, simu, banks, seed: seed() });
      const startedAt = now();
      begin({
        kind: 'simu',
        title: simu.name_fr ?? simu.name_en ?? simu.code,
        examCode: exam.code,
        seed: draw.seed,
        settings: draw.settings,
        warnings: draw.coverageWarnings,
        startedAt,
        deadline: startedAt + draw.durationMinutes * 60_000,
        items: draw.items.map((it) => ({
          q: it.question,
          order: it.displayedOrder,
          group: it.groupCode,
        })),
        answers: blankAnswers(draw.items.length),
        cur: 0,
        sel: null,
      });
    },
    [begin, now, seed],
  );

  const startTraining = useCallback(
    ({ work, questions, count, title = 'Entraînement libre' }) => {
      const rng = mulberry32(seed());
      const n =
        count === 'all' || !count ? questions.length : Math.min(Number(count), questions.length);
      const picked = shuffle(questions, rng).slice(0, n);
      begin({
        kind: 'training',
        title,
        startedAt: now(),
        deadline: null,
        settings: {
          ...TRAINING_SETTINGS,
          language: work?.language_primary ?? 'fr',
          passThreshold: work?.pass_threshold_percent ?? DEFAULT_PASS_THRESHOLD,
        },
        items: picked.map((q) => ({
          q,
          order: shuffle([0, 1, 2, 3], rng),
          group: q.section_code ?? '—',
        })),
        answers: blankAnswers(n),
        cur: 0,
        sel: null,
      });
    },
    [begin, now, seed],
  );

  const finish = useCallback(
    (endedBy = 'submit') => {
      const s = sessionRef.current;
      if (!s) return;
      const rows = correctionRows(s);
      const score = scoreSession(
        rows.map((r) => ({ answered: r.answered, correct: r.correct, dontKnow: r.dk })),
        s.settings.passThreshold,
      );
      const groups = groupStats(rows, (r) => r.group);
      setResult({
        kind: s.kind,
        title: s.title,
        examCode: s.examCode ?? null,
        score,
        rows,
        groups,
        endedBy,
        warnings: s.warnings ?? [],
      });
      setHistory((h) => {
        const entry = {
          id: globalThis.crypto?.randomUUID?.() ?? String(now()),
          date: new Date(now()).toISOString(),
          kind: s.kind,
          title: s.title,
          examCode: s.examCode ?? null,
          delivered: score.total,
          percent: score.percent,
          passed: score.passed,
          groups: Object.fromEntries(
            Object.entries(groups).map(([k, g]) => [
              k,
              { questions: g.questions, correct: g.correct },
            ]),
          ),
        };
        const next = [entry, ...h];
        saveHistory(next);
        return next.slice(0, 50);
      });
      setSession(null);
      setConfirmEnd(false);
    },
    [now],
  );

  // Chrono global (RG-41) : recalculé depuis l'heure réelle à chaque seconde.
  const timed = Boolean(session?.deadline);
  useEffect(() => {
    if (!timed) return undefined;
    const id = setInterval(() => setClock(now()), 1000);
    return () => clearInterval(id);
  }, [timed, now]);
  useEffect(() => {
    if (timed && clock >= session.deadline) finish('timeout');
  }, [timed, clock, session, finish]);

  const update = (fn) => setSession((s) => (s ? fn(s) : s));
  const patchCurrent = (s, patch) => ({
    ...s,
    answers: s.answers.map((a, k) => (k === s.cur ? { ...a, ...patch } : a)),
  });

  // RG-39 : en correction immédiate, choisir ne valide pas ; en correction à la fin, le choix est enregistré.
  const choose = useCallback(
    (p) =>
      update((s) => {
        const a = s.answers[s.cur];
        if (s.settings.feedbackMode === 'immediate') return a.locked ? s : { ...s, sel: p };
        return patchCurrent(s, { pos: p });
      }),
    [],
  );
  const validate = useCallback(
    () =>
      update((s) =>
        s.sel == null ? s : { ...patchCurrent(s, { pos: s.sel, locked: true }), sel: null },
      ),
    [],
  );
  const toggleDontKnow = useCallback(
    () =>
      update((s) => (s.answers[s.cur].locked ? s : patchCurrent(s, { dk: !s.answers[s.cur].dk }))),
    [],
  );
  const toggleFlag = useCallback(
    () =>
      update((s) =>
        s.settings.allowFlagging && s.settings.feedbackMode !== 'immediate'
          ? patchCurrent(s, { flag: !s.answers[s.cur].flag })
          : s,
      ),
    [],
  );
  const go = useCallback((k) => {
    setConfirmEnd(false);
    update((s) =>
      k < 0 || k >= s.items.length || (k < s.cur && !s.settings.allowBackNavigation)
        ? s
        : { ...s, cur: k, sel: null },
    );
  }, []);
  const next = useCallback(() => {
    const s = sessionRef.current;
    if (!s) return;
    const immediate = s.settings.feedbackMode === 'immediate';
    if (immediate && !s.answers[s.cur].locked) {
      if (s.sel != null) validate();
      return;
    }
    if (s.cur === s.items.length - 1) {
      if (immediate) finish('submit');
      else setConfirmEnd(true);
      return;
    }
    go(s.cur + 1);
  }, [finish, go, validate]);

  const abandon = useCallback(() => {
    setSession(null);
    setConfirmEnd(false);
  }, []);
  const clearHistory = useCallback(() => {
    saveHistory([]);
    setHistory([]);
  }, []);
  const closeResult = useCallback(() => setResult(null), []);

  return {
    session,
    result,
    history,
    clock,
    confirmEnd,
    setConfirmEnd,
    startSimu,
    startTraining,
    choose,
    validate,
    toggleDontKnow,
    toggleFlag,
    go,
    next,
    finish,
    abandon,
    clearHistory,
    closeResult,
  };
}
