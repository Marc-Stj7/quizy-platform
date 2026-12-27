/**
 * Données de la page Examens : la taxonomie à l'ouverture, puis les banques d'un examen blanc
 * ou d'un entraînement au moment où il est lancé.
 */
import { getQuestions, getTaxonomy } from './dataProvider.js';

/** Charge ce que la page affiche (fonction remplaçable dans les tests). */
export async function loadExamData(fetchFn) {
  return { taxonomy: await getTaxonomy(fetchFn) };
}

/** Banques des œuvres demandées : `{ [workCode]: questions[] }`. */
export async function loadExamBanks(workCodes, fetchFn) {
  const lists = await Promise.all(workCodes.map((code) => getQuestions(code, fetchFn)));
  return Object.fromEntries(workCodes.map((code, i) => [code, lists[i]]));
}
