/**
 * Questions des quiz de l'accueil (UC-01, UC-15). Les sources viennent de la taxonomie ; les
 * questions d'une catégorie sont lues quand elle est choisie, puis converties au format du quiz :
 * une catégorie par cours.
 */
import { DIFFICULTIES, categoryOfCourse } from '../domain/constants.js';
import { pick, pickOptions } from '../domain/i18n.js';
import { sourcesOf } from '../domain/taxonomy.js';
import { getQuestions, getTaxonomy } from './dataProvider.js';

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

/** Catégories de l'accueil et leur nombre de questions, sans lire les banques. */
export async function loadSources(fetchFn) {
  return sourcesOf(await getTaxonomy(fetchFn));
}

/** Questions d'une catégorie, au format du quiz. `null` : toutes les catégories. */
export async function loadCategory(category, fetchFn) {
  const { works = [] } = await getTaxonomy(fetchFn);
  const wanted = works.filter(
    (work) => category === null || categoryOfCourse(work.course_code) === category,
  );
  const banks = await Promise.all(wanted.map((work) => getQuestions(work.code, fetchFn)));
  return wanted.flatMap((work, i) => banks[i].map((q) => toQuizQuestion(q, work.course_code)));
}
