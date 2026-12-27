/**
 * État global du quiz et ses transitions (DAT §4.3 à §4.5).
 * Le reducer est une fonction PURE : il ne lit jamais l'horloge ni le hasard.
 * Les actions qui dépendent de l'heure reçoivent `now` (en millisecondes) (ADR-09).
 */
import { DEFAULT_SETTINGS, PAUSE_MAX_SECONDS, isAllowedSetting } from '../domain/constants.js';
import { endsSegment, segmentOf, timeLimitFor } from '../domain/quizEngine.js';
import { answerPoints, computeResult, isCorrect } from '../domain/scoring.js';
import { elapsedSeconds, toIso } from '../domain/time.js';

/** Noms des actions, pour éviter les fautes de frappe. */
export const ACTIONS = {
  START_LOADING: 'START_LOADING',
  DATA_RECEIVED: 'DATA_RECEIVED',
  DATA_FAILED: 'DATA_FAILED',
  SELECT_SOURCE: 'SELECT_SOURCE',
  BANK_RECEIVED: 'BANK_RECEIVED',
  BANK_FAILED: 'BANK_FAILED',
  UPDATE_SETTINGS: 'UPDATE_SETTINGS',
  START_QUIZ: 'START_QUIZ',
  REVEAL_OPTIONS: 'REVEAL_OPTIONS',
  ANSWER: 'ANSWER',
  TICK: 'TICK',
  NEXT_QUESTION: 'NEXT_QUESTION',
  START_PAUSE: 'START_PAUSE',
  END_PAUSE: 'END_PAUSE',
  CONTINUE: 'CONTINUE',
  ABANDON: 'ABANDON',
  RESTART: 'RESTART',
  LOAD_RESULT: 'LOAD_RESULT',
};

/** Champs d'une partie, remis à zéro à chaque nouvelle partie. */
const EMPTY_GAME = {
  questions: [],
  index: 0,
  phase: 'answering', // 'reading' | 'answering' | 'answered'
  questionStartedAt: null,
  secondsRemaining: null,
  answers: [],
  startedAt: null,
  pauses: [],
  pauseStartedAt: null,
  result: null,
};

export const initialState = {
  // 'idle' | 'loading' | 'ready' | 'error' | 'active' | 'segment-break' | 'paused' | 'finished'
  status: 'idle',
  sources: [], // catégories de la banque : { category, count }
  source: null, // { type: 'banque' | 'import', category, title, questions, passThreshold }
  bank: [], // questions de la catégorie choisie
  bankStatus: 'idle', // 'idle' | 'loading' | 'ready' | 'error'
  settings: { ...DEFAULT_SETTINGS },
  ...EMPTY_GAME,
};

/** Question en cours. */
export const currentQuestion = (state) => state.questions[state.index];

/** Affiche la question d'index `index` : étape Lecture ou directement étape Réponse (RG-17, RG-18). */
function showQuestion(state, index, now) {
  const reading = state.settings.presentationMode === 'reading';
  const question = state.questions[index];
  return {
    ...state,
    status: 'active',
    index,
    phase: reading ? 'reading' : 'answering',
    questionStartedAt: reading ? null : now,
    secondsRemaining: reading ? null : timeLimitFor(question, state.settings.timerEnabled),
  };
}

/** Vrai si la réponse du chargement concerne encore le dernier choix (sinon, elle est ignorée). */
const isCurrentBank = ({ source }, { category }) =>
  source?.type === 'banque' && source.category === category;

function startGame(state, questions, now) {
  if (!questions?.length) return state;
  return showQuestion({ ...state, ...EMPTY_GAME, questions, startedAt: now }, 0, now);
}

/** Enregistre la réponse horodatée à la question en cours (RG-04 à RG-08). */
function recordAnswer(state, choiceIndex, now, timedOut) {
  const question = currentQuestion(state);
  const { timerEnabled, segmentSize } = state.settings;
  const limit = timeLimitFor(question, timerEnabled);
  let seconds = elapsedSeconds(state.questionStartedAt, now);
  // Une réponse arrivée après la fin du temps compte comme un temps écoulé.
  const isTimeout = timedOut || (limit !== null && seconds >= limit);
  if (isTimeout) seconds = limit;
  const correct = !isTimeout && isCorrect(choiceIndex, question.correctIndex);

  const answer = {
    questionId: question.id,
    choiceIndex: isTimeout ? null : choiceIndex,
    correct,
    timedOut: isTimeout,
    seconds,
    points: answerPoints({ difficulty: question.difficulty, correct, seconds, timerEnabled }),
    segment: segmentOf(state.index, segmentSize),
    answeredAt: toIso(now),
  };

  return {
    ...state,
    answers: [...state.answers, answer],
    phase: 'answered',
    secondsRemaining: limit === null ? null : Math.max(0, limit - seconds),
  };
}

/** Termine la partie et calcule le résultat (UC-05). */
function finishGame(state, now) {
  const { source } = state;
  const result = computeResult({
    quiz: { title: source.title, source: source.type, category: source.category ?? null },
    settings: state.settings,
    passThreshold: source.passThreshold,
    startedAt: state.startedAt,
    finishedAt: now,
    pauses: state.pauses,
    answers: state.answers.map((answer, i) => {
      const q = state.questions[i];
      return {
        ...answer,
        question: q.question,
        options: q.options,
        correctIndex: q.correctIndex,
        difficulty: q.difficulty,
        explanation: q.explanation,
      };
    }),
  });
  return { ...state, status: 'finished', result };
}

/** Garde uniquement les réglages connus et leurs valeurs autorisées. */
function validSettings(changes = {}) {
  return Object.fromEntries(
    Object.entries(changes).filter(([key, value]) => isAllowedSetting(key, value)),
  );
}

export function quizReducer(state, action) {
  switch (action.type) {
    case ACTIONS.START_LOADING:
      return { ...state, status: 'loading' };

    case ACTIONS.DATA_RECEIVED:
      return { ...state, status: 'ready', sources: action.sources };

    case ACTIONS.DATA_FAILED:
      return { ...state, status: 'error' };

    case ACTIONS.SELECT_SOURCE:
      // Les questions d'une catégorie arrivent ensuite, par BANK_RECEIVED ou BANK_FAILED.
      return {
        ...state,
        source: action.source,
        bank: [],
        bankStatus: action.source?.type === 'banque' ? 'loading' : 'idle',
      };

    case ACTIONS.BANK_RECEIVED:
      if (!isCurrentBank(state, action)) return state;
      return { ...state, bank: action.questions, bankStatus: 'ready' };

    case ACTIONS.BANK_FAILED:
      if (!isCurrentBank(state, action)) return state;
      return { ...state, bankStatus: 'error' };

    case ACTIONS.UPDATE_SETTINGS:
      return { ...state, settings: { ...state.settings, ...validSettings(action.settings) } };

    case ACTIONS.START_QUIZ:
    case ACTIONS.RESTART:
      return startGame(state, action.questions, action.now);

    case ACTIONS.REVEAL_OPTIONS: {
      if (state.status !== 'active' || state.phase !== 'reading') return state;
      return {
        ...state,
        phase: 'answering',
        questionStartedAt: action.now,
        secondsRemaining: timeLimitFor(currentQuestion(state), state.settings.timerEnabled),
      };
    }

    case ACTIONS.ANSWER: {
      // RG-08 : une seule réponse par question, et seulement pendant l'étape Réponse.
      if (state.status !== 'active' || state.phase !== 'answering') return state;
      if (state.answers.length > state.index) return state;
      return recordAnswer(state, action.choiceIndex, action.now, false);
    }

    case ACTIONS.TICK: {
      if (state.status !== 'active' || state.phase !== 'answering') return state;
      const limit = timeLimitFor(currentQuestion(state), state.settings.timerEnabled);
      if (limit === null) return state;
      // Le temps restant est recalculé depuis l'heure réelle : un onglet ralenti ne fausse rien.
      const remaining = Math.max(0, limit - elapsedSeconds(state.questionStartedAt, action.now));
      if (remaining === 0) return recordAnswer(state, null, action.now, true);
      if (remaining === state.secondsRemaining) return state;
      return { ...state, secondsRemaining: remaining };
    }

    case ACTIONS.NEXT_QUESTION: {
      if (state.status !== 'active' || state.phase !== 'answered') return state;
      const total = state.questions.length;
      if (state.index === total - 1) return finishGame(state, action.now);
      if (endsSegment(state.index, total, state.settings.segmentSize)) {
        return { ...state, status: 'segment-break' };
      }
      return showQuestion(state, state.index + 1, action.now);
    }

    case ACTIONS.START_PAUSE:
      if (state.status !== 'segment-break') return state;
      return { ...state, status: 'paused', pauseStartedAt: action.now };

    case ACTIONS.END_PAUSE: {
      if (state.status !== 'paused') return state;
      // RG-25 : une pause dure 10 minutes au plus.
      const endedAt = Math.min(action.now, state.pauseStartedAt + PAUSE_MAX_SECONDS * 1000);
      const pause = {
        afterSegment: segmentOf(state.index, state.settings.segmentSize),
        startedAt: state.pauseStartedAt,
        endedAt,
      };
      const resumed = { ...state, pauses: [...state.pauses, pause], pauseStartedAt: null };
      return showQuestion(resumed, state.index + 1, action.now);
    }

    case ACTIONS.CONTINUE:
      if (state.status !== 'segment-break') return state;
      return showQuestion(state, state.index + 1, action.now);

    case ACTIONS.ABANDON:
      // RG-12 : la partie n'est pas enregistrée.
      return { ...state, ...EMPTY_GAME, status: 'ready' };

    case ACTIONS.LOAD_RESULT:
      return {
        ...state,
        ...EMPTY_GAME,
        status: 'finished',
        result: { ...action.result, imported: true },
      };

    default:
      return state;
  }
}
