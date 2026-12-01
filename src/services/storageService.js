/**
 * Meilleurs scores dans le localStorage (UC-07, UC-08, RG-10, RG-11).
 * Le localStorage peut être modifié par n'importe qui (R4) : chaque entrée lue est validée
 * champ par champ et toute donnée illisible donne une liste vide (SECURITY.md §4).
 */
import {
  ALL_CATEGORIES,
  DIFFICULTIES,
  HIGH_SCORES,
  IMPORTED_CATEGORY,
  MIXED,
} from '../domain/constants.js';
import { isIsoDate } from '../domain/time.js';

const DIFFICULTY_VALUES = [...Object.keys(DIFFICULTIES), MIXED];

/** Catégorie de classement d'un quiz : sa catégorie, « toutes » ou « importe » (RG-10). */
export function highScoreCategory(quiz) {
  if (quiz.source === 'import') return IMPORTED_CATEGORY;
  return quiz.category ?? ALL_CATEGORIES;
}

/** Vrai si le pseudo respecte RG-11. */
export function isValidPseudo(pseudo) {
  return typeof pseudo === 'string' && HIGH_SCORES.pseudoPattern.test(pseudo.trim());
}

/** Vrai si une entrée lue du stockage est complète et plausible. */
export function isValidEntry(entry) {
  return (
    entry !== null &&
    typeof entry === 'object' &&
    isValidPseudo(entry.pseudo) &&
    Number.isInteger(entry.score) &&
    entry.score >= 0 &&
    entry.score <= HIGH_SCORES.maxScore &&
    Number.isInteger(entry.percentage) &&
    entry.percentage >= 0 &&
    entry.percentage <= 100 &&
    DIFFICULTY_VALUES.includes(entry.difficulty) &&
    typeof entry.category === 'string' &&
    entry.category.length >= 1 &&
    entry.category.length <= 50 &&
    isIsoDate(entry.date)
  );
}

/** Ordre du classement : meilleur score d'abord, puis le plus ancien à égalité. */
const byRank = (a, b) => b.score - a.score || Date.parse(a.date) - Date.parse(b.date);

/** Garde les 10 meilleurs scores de chaque catégorie. */
function keepTopPerCategory(entries) {
  const counts = new Map();
  return [...entries].sort(byRank).filter((entry) => {
    const count = counts.get(entry.category) ?? 0;
    counts.set(entry.category, count + 1);
    return count < HIGH_SCORES.perCategory;
  });
}

/** Lit tous les meilleurs scores valides. */
export function loadHighScores(storage = window.localStorage) {
  try {
    const raw = JSON.parse(storage.getItem(HIGH_SCORES.storageKey) ?? '[]');
    if (!Array.isArray(raw)) return [];
    return keepTopPerCategory(
      raw.filter(isValidEntry).map((e) => ({
        pseudo: e.pseudo.trim(),
        score: e.score,
        percentage: e.percentage,
        difficulty: e.difficulty,
        category: e.category,
        date: e.date,
      })),
    );
  } catch {
    return [];
  }
}

/** Classement d'une catégorie, du premier au dixième. */
export function topScores(category, storage = window.localStorage) {
  return loadHighScores(storage).filter((e) => e.category === category);
}

/** Vrai si un score entre dans le top 10 de sa catégorie (UC-07). */
export function qualifiesForHighScore(category, score, storage = window.localStorage) {
  const top = topScores(category, storage);
  return top.length < HIGH_SCORES.perCategory || score > top[top.length - 1].score;
}

/**
 * Enregistre un meilleur score.
 * @returns {{ ok: true } | { ok: false, error: string }}
 */
export function saveHighScore(entry, storage = window.localStorage) {
  if (!isValidPseudo(entry.pseudo)) {
    return {
      ok: false,
      error: 'Le pseudo doit contenir de 3 à 20 lettres, chiffres, tirets ou espaces.',
    };
  }
  const clean = { ...entry, pseudo: entry.pseudo.trim() };
  if (!isValidEntry(clean)) return { ok: false, error: 'Ce score ne peut pas être enregistré.' };
  try {
    const all = keepTopPerCategory([...loadHighScores(storage), clean]);
    storage.setItem(HIGH_SCORES.storageKey, JSON.stringify(all));
    return { ok: true };
  } catch {
    return { ok: false, error: "Impossible d'enregistrer le score dans ce navigateur." };
  }
}

/** Efface tous les meilleurs scores. */
export function clearHighScores(storage = window.localStorage) {
  try {
    storage.removeItem(HIGH_SCORES.storageKey);
  } catch {
    // Stockage indisponible : il n'y a rien à effacer.
  }
}

// ------------------------------------------------------- historique des examens blancs (v2, RG-45)

/** Historique local des examens blancs et entraînements de la page Examens. */
export const HISTORY = { storageKey: 'quizy:history', max: 50 };

/** Entrée d'historique valide, champ par champ (SECURITY.md R4) : une donnée retouchée est ignorée. */
function isHistoryEntry(s) {
  return (
    s !== null &&
    typeof s === 'object' &&
    typeof s.id === 'string' &&
    s.id.length <= 64 &&
    !Number.isNaN(Date.parse(s.date)) &&
    ['simu', 'training'].includes(s.kind) &&
    Number.isInteger(s.delivered) &&
    s.delivered >= 0 &&
    s.delivered <= 1000 &&
    typeof s.percent === 'number' &&
    s.percent >= 0 &&
    s.percent <= 100 &&
    (s.examCode == null || typeof s.examCode === 'string') &&
    (s.groups == null || typeof s.groups === 'object')
  );
}

/** Lit l'historique ; renvoie [] si le stockage est vide, illisible ou indisponible. */
export function loadHistory(storage = window.localStorage) {
  try {
    const raw = JSON.parse(storage.getItem(HISTORY.storageKey) ?? '[]');
    return Array.isArray(raw) ? raw.filter(isHistoryEntry).slice(0, HISTORY.max) : [];
  } catch {
    return [];
  }
}

/** Enregistre les `HISTORY.max` entrées les plus récentes ; ignore un stockage indisponible. */
export function saveHistory(list, storage = window.localStorage) {
  try {
    storage.setItem(HISTORY.storageKey, JSON.stringify(list.slice(0, HISTORY.max)));
  } catch {
    // Stockage plein ou désactivé : l'historique reste en mémoire pour la session.
  }
}
