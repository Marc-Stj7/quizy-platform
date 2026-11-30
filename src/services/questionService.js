/**
 * Banque intégrée de l'application (UC-01, UC-15) : toutes les œuvres de `public/banks/`.
 * Les banques v2 sont lues et validées par bankService (seul module qui fait des requêtes réseau,
 * DAT §9), puis chaque question est convertie au format du quiz : une catégorie par cours.
 */
import { DIFFICULTIES, categoryOfCourse } from '../domain/constants.js';
import { pick, pickOptions } from '../domain/i18n.js';
import { loadBank as loadWorkBank, loadTaxonomy } from './bankService.js';

/**
 * Question v2 → question du quiz `{ id, category, difficulty, question, options, correctIndex,
 * explanation, points }`, dans la langue voulue si elle existe (repli sur l'autre, RG-34).
 */
export function toQuizQuestion(question, courseCode, lang = 'fr') {
  const text = pick(question, 'question', lang);
  const explanation = pick(question, 'explanation', text.lang);
  return {
    id: question.id,
    category: categoryOfCourse(courseCode),
    difficulty: question.difficulty,
    question: text.text,
    options: pickOptions(question, lang).slice(),
    correctIndex: question.correct_answer_index,
    explanation: explanation.text ?? '',
    points: DIFFICULTIES[question.difficulty].points,
  };
}

/** Charge la taxonomie et toutes les banques, puis renvoie leurs questions au format du quiz. */
export async function loadBank(fetchFn = fetch) {
  const taxonomy = await loadTaxonomy(fetchFn);
  const works = taxonomy.works ?? [];
  const banks = await Promise.all(works.map((work) => loadWorkBank(taxonomy, work.code, fetchFn)));
  return works.flatMap((work, i) => banks[i].map((q) => toQuizQuestion(q, work.course_code)));
}
