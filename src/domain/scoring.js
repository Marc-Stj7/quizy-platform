/**
 * Calcul du score et du résultat d'une partie (RG-05 à RG-09, RG-13, RG-26).
 * Les mêmes fonctions servent pendant la partie et au réimport d'un résultat :
 * un fichier modifié à la main est donc toujours recalculé (SECURITY.md R9).
 */
import {
  APPRECIATIONS,
  DEFAULT_PASS_THRESHOLD,
  DIFFICULTIES,
  PAUSE_MAX_SECONDS,
  SPEED_BONUS,
} from './constants.js';
import { elapsedSeconds, fromIso, toIso } from './time.js';

/**
 * Règles de points d'une réponse. Le total d'une réponse est la somme de toutes les règles.
 * Chaque règle reçoit `{ difficulty, correct, seconds, timerEnabled }`.
 * Pour ajouter une règle (par exemple un bonus de série), il suffit d'ajouter une entrée.
 */
export const SCORING_RULES = [
  {
    name: 'Points de la difficulté (RG-05)',
    points: ({ difficulty, correct }) => (correct ? DIFFICULTIES[difficulty].points : 0),
  },
  {
    name: 'Bonus de rapidité, chrono activé seulement (RG-06)',
    points: ({ correct, seconds, timerEnabled }) =>
      correct && timerEnabled && seconds < SPEED_BONUS.underSeconds ? SPEED_BONUS.points : 0,
  },
];

/** Points d'une réponse. Une mauvaise réponse ou un temps écoulé vaut 0 ; jamais négatif (RG-07). */
export function answerPoints(context) {
  const total = SCORING_RULES.reduce((sum, rule) => sum + rule.points(context), 0);
  return Math.max(0, total);
}

/** Vrai si la proposition choisie est la bonne. `choiceIndex` vaut `null` si le temps est écoulé. */
export function isCorrect(choiceIndex, correctIndex) {
  return choiceIndex !== null && choiceIndex === correctIndex;
}

/** Pourcentage de bonnes réponses, arrondi à l'entier. */
export function percentageOf(correctCount, total) {
  if (total === 0) return 0;
  return Math.round((correctCount * 100) / total);
}

/** Message d'appréciation selon le pourcentage (RG-09). */
export function appreciation(percentage) {
  return APPRECIATIONS.find((a) => percentage >= a.min).message;
}

/** Verdict : réussi si le pourcentage atteint le seuil (RG-13). */
export function isPassed(percentage, passThreshold = DEFAULT_PASS_THRESHOLD) {
  return percentage >= passThreshold;
}

/** Bilan par tranche : `[{ segment, correct, total }]`, dans l'ordre des tranches. */
export function segmentStats(answers) {
  const bySegment = new Map();
  for (const answer of answers) {
    const stat = bySegment.get(answer.segment) ?? { segment: answer.segment, correct: 0, total: 0 };
    stat.total += 1;
    if (answer.correct) stat.correct += 1;
    bySegment.set(answer.segment, stat);
  }
  return [...bySegment.values()].sort((a, b) => a.segment - b.segment);
}

/** Durée d'une pause en secondes, plafonnée à 10 minutes (RG-25). */
export function pauseSeconds(startedAtMs, endedAtMs) {
  return Math.min(PAUSE_MAX_SECONDS, elapsedSeconds(startedAtMs, endedAtMs));
}

const toMs = (value) => (typeof value === 'string' ? fromIso(value) : value);

/**
 * Calcule le résultat complet d'une partie.
 * Les dates peuvent être données en millisecondes ou en texte ISO ; le résultat contient du ISO.
 *
 * @param {object} game
 * @param {{ title: string, source: 'banque' | 'import', category: string | null }} game.quiz
 * @param {object} game.settings       Réglages de la partie
 * @param {number} [game.passThreshold] Seuil de réussite en %
 * @param {number|string} game.startedAt
 * @param {number|string} game.finishedAt
 * @param {Array} game.pauses          `[{ afterSegment, startedAt, endedAt }]`
 * @param {Array} game.answers         Une entrée par question, avec le texte de la question
 */
export function computeResult(game) {
  const passThreshold = game.passThreshold ?? DEFAULT_PASS_THRESHOLD;
  const { timerEnabled } = game.settings;

  const answers = game.answers.map((a) => {
    const correct = !a.timedOut && isCorrect(a.choiceIndex, a.correctIndex);
    return {
      questionId: a.questionId,
      question: a.question,
      options: [...a.options],
      correctIndex: a.correctIndex,
      choiceIndex: a.timedOut ? null : a.choiceIndex,
      correct,
      timedOut: Boolean(a.timedOut),
      seconds: a.seconds,
      points: answerPoints({ difficulty: a.difficulty, correct, seconds: a.seconds, timerEnabled }),
      segment: a.segment,
      difficulty: a.difficulty,
      explanation: a.explanation ?? '',
      answeredAt: a.answeredAt,
    };
  });

  const pauses = game.pauses.map((p) => ({
    afterSegment: p.afterSegment,
    startedAt: toIso(toMs(p.startedAt)),
    endedAt: toIso(toMs(p.endedAt)),
    seconds: pauseSeconds(toMs(p.startedAt), toMs(p.endedAt)),
  }));

  const totalPause = pauses.reduce((sum, p) => sum + p.seconds, 0);
  const correctCount = answers.filter((a) => a.correct).length;
  const total = answers.length;
  const percentage = percentageOf(correctCount, total);

  return {
    quiz: { ...game.quiz },
    settings: { ...game.settings },
    startedAt: toIso(toMs(game.startedAt)),
    finishedAt: toIso(toMs(game.finishedAt)),
    playSeconds: Math.max(
      0,
      elapsedSeconds(toMs(game.startedAt), toMs(game.finishedAt)) - totalPause,
    ),
    pauseSeconds: totalPause,
    pauses,
    score: answers.reduce((sum, a) => sum + a.points, 0),
    // Score maximum hors bonus de rapidité : toutes les réponses justes.
    maxScore: answers.reduce((sum, a) => sum + DIFFICULTIES[a.difficulty].points, 0),
    correctCount,
    total,
    percentage,
    passThreshold,
    passed: isPassed(percentage, passThreshold),
    message: appreciation(percentage),
    segments: segmentStats(answers),
    answers,
  };
}

// ------------------------------------------------------------ examens blancs et matrice de maîtrise (v2)

/**
 * RG-37 : maîtrisé, réussi par chance, confusion, lacune.
 * Une question sans réponse compte comme une lacune.
 */
export function mastery({ answered, correct, dontKnow }) {
  if (!answered) return 'gap';
  if (correct) return dontKnow ? 'lucky' : 'mastered';
  return dontKnow ? 'gap' : 'confused';
}

const round1 = (x) => Math.round(x * 10) / 10;

/** items : [{ answered, correct, dontKnow }] */
export function scoreSession(items, threshold = DEFAULT_PASS_THRESHOLD) {
  const total = items.length;
  const correct = items.filter((i) => i.answered && i.correct).length;
  const percent = total ? round1((correct / total) * 100) : 0;
  const counts = { mastered: 0, lucky: 0, confused: 0, gap: 0 };
  for (const i of items) counts[mastery(i)]++;
  return { total, correct, percent, passed: percent >= threshold, threshold, mastery: counts };
}

/** Statistiques par clé (section, groupe du blueprint, mot-clé). */
export function groupStats(items, keyOf) {
  const out = {};
  for (const i of items) {
    const keys = [].concat(keyOf(i) ?? []);
    for (const k of keys) {
      out[k] ??= { questions: 0, correct: 0, percent: 0 };
      out[k].questions++;
      if (i.answered && i.correct) out[k].correct++;
    }
  }
  for (const k of Object.keys(out))
    out[k].percent = round1((out[k].correct / out[k].questions) * 100);
  return out;
}
