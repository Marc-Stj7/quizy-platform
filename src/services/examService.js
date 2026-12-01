/**
 * Données de la page Examens : taxonomie et banques utiles, lues par bankService
 * (seul module qui fait des requêtes réseau, DAT §9).
 */
import { loadBank, loadTaxonomy } from './bankService.js';

/** Œuvres à charger : celles des examens et celles qui ont des sections (entraînement libre). */
export function worksToLoad(taxonomy) {
  const codes = new Set((taxonomy.exams ?? []).flatMap((e) => e.source_works ?? []));
  for (const w of taxonomy.works ?? []) if ((w.sections ?? []).length) codes.add(w.code);
  return [...codes].filter((code) => (taxonomy.works ?? []).some((w) => w.code === code));
}

/** Charge la taxonomie et les banques utiles à la page (fonction remplaçable dans les tests). */
export async function loadExamData() {
  const taxonomy = await loadTaxonomy();
  const codes = worksToLoad(taxonomy);
  const lists = await Promise.all(codes.map((code) => loadBank(taxonomy, code)));
  return { taxonomy, banks: Object.fromEntries(codes.map((code, i) => [code, lists[i]])) };
}
