/**
 * Données de la page Examens : la taxonomie à l'ouverture, puis les banques d'un examen blanc
 * ou d'un entraînement au moment où il est lancé.
 */
import { isUsable } from '../domain/exams.js';
import { getQuestions, getTaxonomy } from './dataProvider.js';

/**
 * Charge ce que la page affiche (fonction remplaçable dans les tests). Un examen dont les poids ne
 * font pas 100 % ne se passe pas : il n'est pas proposé, ni ses examens blancs (RG-61).
 */
export async function loadExamData(fetchFn) {
  const taxonomy = await getTaxonomy(fetchFn);
  const exams = (taxonomy.exams ?? []).filter(isUsable);
  const kept = new Set(exams.map((e) => e.code));
  const simus = (taxonomy.simu_exams ?? []).filter((s) => kept.has(s.exam_code));
  return { taxonomy: { ...taxonomy, exams, simu_exams: simus } };
}

/** Banques des œuvres demandées : `{ [workCode]: questions[] }`. */
export async function loadExamBanks(workCodes, fetchFn) {
  const lists = await Promise.all(workCodes.map((code) => getQuestions(code, fetchFn)));
  return Object.fromEntries(workCodes.map((code, i) => [code, lists[i]]));
}
