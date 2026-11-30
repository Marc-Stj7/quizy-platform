/**
 * Moteur du quiz : choix des questions, tirage au hasard, mélange et tranches.
 * Toutes les fonctions sont pures : mêmes entrées → même résultat.
 * Le générateur aléatoire `random` est injectable pour rendre les tests déterministes.
 */
import { DIFFICULTIES, MIXED, UNTIMED_ESTIMATE_SECONDS } from './constants.js';

/**
 * Critères de filtrage des questions (RG-01, RG-15).
 * Chaque critère reçoit une question et les critères demandés, et dit si la question est gardée.
 * Pour ajouter un critère (par exemple un mot-clé), il suffit d'ajouter une fonction ici.
 */
export const QUESTION_FILTERS = [
  (question, criteria) => !criteria.category || question.category === criteria.category,
  (question, criteria) =>
    !criteria.difficulty ||
    criteria.difficulty === MIXED ||
    question.difficulty === criteria.difficulty,
];

/** Garde les questions qui respectent tous les critères. */
export function filterQuestions(questions, criteria = {}) {
  return questions.filter((question) => QUESTION_FILTERS.every((keep) => keep(question, criteria)));
}

/** Questions de la source choisie (banque : une catégorie ou toutes ; import : le fichier). */
export function sourceQuestions(source, bank) {
  if (!source) return [];
  if (source.type === 'import') return source.questions;
  return filterQuestions(bank, { category: source.category });
}

/** Questions disponibles pour la source et la difficulté choisies. */
export function availableQuestions(source, bank, difficulty) {
  return filterQuestions(sourceQuestions(source, bank), { difficulty });
}

/** Mélange de Fisher-Yates : renvoie une nouvelle liste, l'originale n'est pas modifiée. */
export function shuffle(items, random = Math.random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Mélange les 4 propositions d'une question (RG-03) et recalcule `correctIndex`
 * pour qu'il désigne toujours la même bonne réponse.
 */
export function shuffleOptions(question, random = Math.random) {
  const order = shuffle([0, 1, 2, 3], random);
  return {
    ...question,
    options: order.map((i) => question.options[i]),
    correctIndex: order.indexOf(question.correctIndex),
  };
}

/** Nombre de questions réellement jouées : 0 = toutes ; jamais plus que disponible (RG-02). */
export function effectiveCount(available, questionCount) {
  if (!questionCount) return available;
  return Math.min(available, questionCount);
}

/** Tire `questionCount` questions au hasard (RG-01, RG-02). */
export function drawQuestions(pool, questionCount, random = Math.random) {
  return shuffle(pool, random).slice(0, effectiveCount(pool.length, questionCount));
}

/** Prépare une partie : tirage au hasard puis mélange des propositions de chaque question. */
export function buildQuiz(pool, settings, random = Math.random) {
  return drawQuestions(pool, settings.questionCount, random).map((q) => shuffleOptions(q, random));
}

/** Nombre de tranches (RG-24). Taille 0 = aucune tranche, donc une seule. */
export function segmentCount(total, segmentSize) {
  if (total === 0) return 0;
  if (!segmentSize) return 1;
  return Math.ceil(total / segmentSize);
}

/** Numéro de tranche (à partir de 1) de la question d'index `index` (à partir de 0). */
export function segmentOf(index, segmentSize) {
  if (!segmentSize) return 1;
  return Math.floor(index / segmentSize) + 1;
}

/** Découpe une liste en tranches de `segmentSize` éléments (la dernière peut être plus courte). */
export function splitIntoSegments(items, segmentSize) {
  if (!segmentSize) return items.length ? [items] : [];
  const segments = [];
  for (let i = 0; i < items.length; i += segmentSize) {
    segments.push(items.slice(i, i + segmentSize));
  }
  return segments;
}

/** Vrai si la question d'index `index` termine une tranche qui n'est pas la dernière (RG-25). */
export function endsSegment(index, total, segmentSize) {
  if (!segmentSize) return false;
  const position = index + 1;
  return position % segmentSize === 0 && position < total;
}

/** Temps limite d'une question en secondes, ou `null` si le chrono est désactivé (RG-04). */
export function timeLimitFor(question, timerEnabled) {
  if (!timerEnabled) return null;
  return DIFFICULTIES[question.difficulty].timeLimit;
}

/**
 * Durée estimée d'une partie en secondes (RG-16) :
 * nombre de questions × temps limite moyen des questions disponibles, ou × 20 s sans chrono.
 */
export function estimateSeconds(pool, questionCount, timerEnabled) {
  const count = effectiveCount(pool.length, questionCount);
  if (count === 0) return 0;
  if (!timerEnabled) return count * UNTIMED_ESTIMATE_SECONDS;
  const average = pool.reduce((sum, q) => sum + timeLimitFor(q, true), 0) / pool.length;
  return Math.round(count * average);
}
