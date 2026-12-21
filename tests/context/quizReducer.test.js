import { describe, expect, it } from 'vitest';
import { ACTIONS, initialState, quizReducer } from '../../src/context/quizReducer.js';
import { makeQuestions, T0 } from '../helpers.js';

const source = { type: 'banque', category: 'javascript', title: 'JavaScript', passThreshold: 50 };

/** Applique une suite d'actions à partir d'un état. */
const run = (state, ...actions) => actions.reduce(quizReducer, state);

/** État « partie en cours » avec `count` questions et les réglages donnés. */
function started(count = 3, settings = {}, questionOverrides = {}) {
  const base = {
    ...initialState,
    status: 'ready',
    source,
    settings: { ...initialState.settings, ...settings },
  };
  return quizReducer(base, {
    type: ACTIONS.START_QUIZ,
    questions: makeQuestions(count, questionOverrides),
    now: T0,
  });
}

const answer = (choiceIndex, now) => ({ type: ACTIONS.ANSWER, choiceIndex, now });
const next = (now) => ({ type: ACTIONS.NEXT_QUESTION, now });

describe('chargement des sources', () => {
  it('START_LOADING, DATA_RECEIVED et DATA_FAILED', () => {
    const loading = quizReducer(initialState, { type: ACTIONS.START_LOADING });
    expect(loading.status).toBe('loading');
    const sources = [{ category: 'javascript', count: 2 }];
    const ready = quizReducer(loading, { type: ACTIONS.DATA_RECEIVED, sources });
    expect(ready.status).toBe('ready');
    expect(ready.sources).toBe(sources);
    expect(quizReducer(loading, { type: ACTIONS.DATA_FAILED }).status).toBe('error');
  });

  it('une action inconnue ne change rien', () => {
    expect(quizReducer(initialState, { type: 'INCONNUE' })).toBe(initialState);
  });
});

describe('source et réglages', () => {
  const react = { ...source, category: 'react', title: 'React' };
  const received = (category, count) => ({
    type: ACTIONS.BANK_RECEIVED,
    category,
    questions: makeQuestions(count, { category }),
  });

  it('SELECT_SOURCE choisit la source et attend ses questions', () => {
    const state = run(initialState, { type: ACTIONS.SELECT_SOURCE, source });
    expect(state.source).toBe(source);
    expect(state).toMatchObject({ bank: [], bankStatus: 'loading' });
    const ready = quizReducer(state, received('javascript', 3));
    expect(ready.bankStatus).toBe('ready');
    expect(ready.bank).toHaveLength(3);
  });

  it('garde seulement les questions du dernier choix, même si l’ancien répond après', () => {
    const choices = run(
      initialState,
      { type: ACTIONS.SELECT_SOURCE, source },
      { type: ACTIONS.SELECT_SOURCE, source: react },
    );
    const late = run(choices, received('react', 2), received('javascript', 5), {
      type: ACTIONS.BANK_FAILED,
      category: 'javascript',
    });
    expect(late.source).toBe(react);
    expect(late.bankStatus).toBe('ready');
    expect(late.bank.map((q) => q.category)).toEqual(['react', 'react']);
  });

  it('BANK_FAILED garde le choix et les réglages', () => {
    const state = run(
      initialState,
      { type: ACTIONS.UPDATE_SETTINGS, settings: { questionCount: 50 } },
      { type: ACTIONS.SELECT_SOURCE, source },
      { type: ACTIONS.BANK_FAILED, category: 'javascript' },
    );
    expect(state).toMatchObject({ source, bank: [], bankStatus: 'error' });
    expect(state.settings.questionCount).toBe(50);
  });

  it('un fichier importé n’attend rien et ignore une banque qui arrive après', () => {
    const file = { type: 'import', category: 'importe', title: 'F', questions: makeQuestions(1) };
    const state = run(
      initialState,
      { type: ACTIONS.SELECT_SOURCE, source },
      { type: ACTIONS.SELECT_SOURCE, source: file },
      received('javascript', 4),
    );
    expect(state).toMatchObject({ source: file, bank: [], bankStatus: 'idle' });
  });

  it('UPDATE_SETTINGS ne garde que les réglages connus et autorisés', () => {
    const state = quizReducer(initialState, {
      type: ACTIONS.UPDATE_SETTINGS,
      settings: { timerEnabled: false, segmentSize: 33, pirate: true, questionCount: 50 },
    });
    expect(state.settings.timerEnabled).toBe(false);
    expect(state.settings.questionCount).toBe(50);
    expect(state.settings.segmentSize).toBe(20);
    expect(state.settings).not.toHaveProperty('pirate');
  });
});

describe('déroulement d’une question', () => {
  it('START_QUIZ démarre en étape Réponse avec le minuteur de la difficulté', () => {
    const state = started();
    expect(state.status).toBe('active');
    expect(state.startedAt).toBe(T0);
    expect(state.phase).toBe('answering');
    expect(state.secondsRemaining).toBe(30);
    expect(quizReducer(state, { type: ACTIONS.START_QUIZ, questions: [], now: T0 })).toBe(state);
  });

  it('20 secondes pour une question difficile, null sans chrono (RG-04)', () => {
    expect(started(2, {}, { difficulty: 'difficile' }).secondsRemaining).toBe(20);
    expect(started(2, { timerEnabled: false }).secondsRemaining).toBeNull();
  });

  it('ANSWER enregistre une réponse horodatée avec ses points', () => {
    const state = quizReducer(started(), answer(0, T0 + 6000));
    expect(state.phase).toBe('answered');
    expect(state.answers).toEqual([
      {
        questionId: 'q-001',
        choiceIndex: 0,
        correct: true,
        timedOut: false,
        seconds: 6,
        points: 25,
        segment: 1,
        answeredAt: '2026-11-27T14:30:06.000Z',
      },
    ]);
  });

  it('ANSWER est ignoré si la question a déjà une réponse (RG-08)', () => {
    const once = quizReducer(started(), answer(1, T0 + 5000));
    expect(quizReducer(once, answer(0, T0 + 6000))).toBe(once);
    expect(once.answers[0].correct).toBe(false);
    expect(once.answers[0].points).toBe(0);
  });

  it('pas de bonus quand le chrono est désactivé', () => {
    const state = quizReducer(started(2, { timerEnabled: false }), answer(0, T0 + 3000));
    expect(state.answers[0].points).toBe(20);
    expect(state.secondsRemaining).toBeNull();
  });

  it('TICK fait baisser le minuteur, puis compte un temps écoulé à 0', () => {
    let state = quizReducer(started(), { type: ACTIONS.TICK, now: T0 + 1000 });
    expect(state.secondsRemaining).toBe(29);
    expect(quizReducer(state, { type: ACTIONS.TICK, now: T0 + 1200 })).toBe(state);
    state = quizReducer(state, { type: ACTIONS.TICK, now: T0 + 30_000 });
    expect(state.phase).toBe('answered');
    expect(state.secondsRemaining).toBe(0);
    expect(state.answers[0]).toMatchObject({
      choiceIndex: null,
      correct: false,
      timedOut: true,
      seconds: 30,
      points: 0,
    });
  });

  it('TICK ne fait rien sans chrono ni après la réponse', () => {
    const untimed = started(2, { timerEnabled: false });
    expect(quizReducer(untimed, { type: ACTIONS.TICK, now: T0 + 99_000 })).toBe(untimed);
    const answered = quizReducer(started(), answer(0, T0 + 2000));
    expect(quizReducer(answered, { type: ACTIONS.TICK, now: T0 + 40_000 })).toBe(answered);
  });

  it('une réponse arrivée après la fin du temps compte comme un temps écoulé', () => {
    const state = quizReducer(started(), answer(0, T0 + 31_000));
    expect(state.answers[0]).toMatchObject({ timedOut: true, correct: false, choiceIndex: null });
  });
});

describe('présentation Lecture puis réponse (RG-18)', () => {
  it('commence en étape Lecture, sans minuteur ; REVEAL_OPTIONS démarre le minuteur', () => {
    const reading = started(2, { presentationMode: 'reading' });
    expect(reading.phase).toBe('reading');
    expect(reading.secondsRemaining).toBeNull();
    expect(quizReducer(reading, answer(0, T0 + 1000))).toBe(reading);
    expect(quizReducer(reading, { type: ACTIONS.TICK, now: T0 + 50_000 })).toBe(reading);

    const answering = quizReducer(reading, { type: ACTIONS.REVEAL_OPTIONS, now: T0 + 15_000 });
    expect(answering.phase).toBe('answering');
    expect(answering.questionStartedAt).toBe(T0 + 15_000);
    expect(answering.secondsRemaining).toBe(30);
    expect(quizReducer(answering, { type: ACTIONS.REVEAL_OPTIONS, now: T0 })).toBe(answering);

    // Le temps de lecture n'est pas compté : 4 s après l'affichage des propositions.
    const answered = quizReducer(answering, answer(0, T0 + 19_000));
    expect(answered.answers[0].seconds).toBe(4);
  });
});

describe('enchaînement, tranches et pauses', () => {
  it('NEXT_QUESTION est ignoré tant que la question n’a pas de réponse', () => {
    const state = started();
    expect(quizReducer(state, next(T0))).toBe(state);
  });

  it('NEXT_QUESTION passe à la question suivante', () => {
    const state = run(started(), answer(0, T0 + 1000), next(T0 + 2000));
    expect(state.index).toBe(1);
    expect(state.phase).toBe('answering');
    expect(state.questionStartedAt).toBe(T0 + 2000);
  });

  it('fin de tranche → segment-break, puis CONTINUE', () => {
    let state = started(4, { segmentSize: 2 });
    state = run(
      state,
      answer(0, T0 + 1000),
      next(T0 + 2000),
      answer(0, T0 + 3000),
      next(T0 + 4000),
    );
    expect(state.status).toBe('segment-break');
    expect(state.index).toBe(1);
    expect(quizReducer(state, answer(0, T0 + 5000))).toBe(state);
    state = quizReducer(state, { type: ACTIONS.CONTINUE, now: T0 + 5000 });
    expect(state.status).toBe('active');
    expect(state.index).toBe(2);
    expect(state.answers).toHaveLength(2);
    state = quizReducer(state, answer(0, T0 + 6000));
    expect(state.answers[2].segment).toBe(2);
  });

  it('START_PAUSE et END_PAUSE : la pause est horodatée et plafonnée à 10 min', () => {
    let state = started(4, { segmentSize: 2 });
    state = run(state, answer(0, T0), next(T0), answer(0, T0), next(T0));
    expect(quizReducer(started(), { type: ACTIONS.START_PAUSE, now: T0 }).status).toBe('active');
    state = quizReducer(state, { type: ACTIONS.START_PAUSE, now: T0 + 60_000 });
    expect(state.status).toBe('paused');
    expect(state.pauseStartedAt).toBe(T0 + 60_000);
    expect(quizReducer(state, { type: ACTIONS.CONTINUE, now: T0 })).toBe(state);

    state = quizReducer(state, { type: ACTIONS.END_PAUSE, now: T0 + 60_000 + 15 * 60_000 });
    expect(state.status).toBe('active');
    expect(state.index).toBe(2);
    expect(state.pauseStartedAt).toBeNull();
    expect(state.pauses).toEqual([
      { afterSegment: 1, startedAt: T0 + 60_000, endedAt: T0 + 60_000 + 10 * 60_000 },
    ]);
    expect(quizReducer(state, { type: ACTIONS.END_PAUSE, now: T0 })).toBe(state);
  });

  it('la dernière question termine la partie et calcule le résultat', () => {
    const state = run(
      started(2),
      answer(0, T0 + 5000),
      next(T0 + 6000),
      answer(1, T0 + 10_000),
      next(T0 + 12_000),
    );
    expect(state.status).toBe('finished');
    expect(state.result).toMatchObject({
      quiz: { title: 'JavaScript', source: 'banque', category: 'javascript' },
      score: 25,
      maxScore: 40,
      correctCount: 1,
      total: 2,
      percentage: 50,
      passed: true,
      startedAt: '2026-11-27T14:30:00.000Z',
      finishedAt: '2026-11-27T14:30:12.000Z',
      playSeconds: 12,
    });
    expect(state.result.answers[1]).toMatchObject({
      question: 'Question numéro 2 ?',
      choiceIndex: 1,
      correct: false,
      difficulty: 'moyen',
    });
  });
});

describe('fin, abandon et résultats importés', () => {
  it('ABANDON revient à « ready » sans enregistrer la partie (RG-12)', () => {
    const state = quizReducer(quizReducer(started(), answer(0, T0)), { type: ACTIONS.ABANDON });
    expect(state.status).toBe('ready');
    expect(state.answers).toEqual([]);
    expect(state.result).toBeNull();
    expect(state.source).toBe(source);
  });

  it('RESTART rejoue avec un nouveau tirage', () => {
    const finished = run(started(1), answer(0, T0), next(T0 + 1000));
    const replay = quizReducer(finished, {
      type: ACTIONS.RESTART,
      questions: makeQuestions(2),
      now: T0 + 60_000,
    });
    expect(replay.status).toBe('active');
    expect(replay.result).toBeNull();
    expect(replay.questions).toHaveLength(2);
    expect(replay.startedAt).toBe(T0 + 60_000);
  });

  it('LOAD_RESULT affiche un résultat importé en lecture seule', () => {
    const state = quizReducer(initialState, { type: ACTIONS.LOAD_RESULT, result: { score: 10 } });
    expect(state.status).toBe('finished');
    expect(state.result).toEqual({ score: 10, imported: true });
  });
});
