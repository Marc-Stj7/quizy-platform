/**
 * Lecture de la taxonomie : noms affichés et nombres de questions écrits dans la taxonomie (`question_count`)
 * par œuvre et par section. Ces nombres permettent d'afficher les sources et les examens sans lire les banques (ADR-03, DAT §4.10).
 */
import { categoryOfCourse } from './constants.js';

/** Nom affiché d'un élément de la taxonomie : français, sinon anglais, sinon code. */
export const nameOf = (item) => item?.name_fr ?? item?.name_en ?? item?.code;

/** Copie de l'œuvre avec le nombre de ses questions et celui de chaque section. */
export function withCounts(work, questions) {
  const counted = { ...work, question_count: questions.length };
  if (work.sections)
    counted.sections = work.sections.map((section) => ({
      ...section,
      question_count: questions.filter((q) => q.section_code === section.code).length,
    }));
  return counted;
}

/** Vrai si l'œuvre et toutes ses sections donnent leur nombre de questions. */
export const hasCounts = (work) =>
  [work, ...(work.sections ?? [])].every((x) => Number.isInteger(x.question_count));

/** Nombres écrits dans la taxonomie qui diffèrent de la banque. Un nombre absent est accepté. */
export function countMismatches(work, questions) {
  const actual = withCounts(work, questions);
  const label = `Œuvre ${work.code}`;
  const pairs = [
    [label, work, actual],
    ...(work.sections ?? []).map((s, i) => [`${label} section ${s.code}`, s, actual.sections[i]]),
  ];
  return pairs
    .filter(([, a, b]) => a.question_count != null && a.question_count !== b.question_count)
    .map(([where, a, b]) => ({
      where,
      declared: a.question_count,
      actual: b.question_count,
    }));
}

/** Sources proposées sur l'accueil : une par cours qui a des questions, dans l'ordre des œuvres. */
export function sourcesOf(taxonomy) {
  const counts = new Map();
  for (const work of taxonomy.works ?? []) {
    const category = categoryOfCourse(work.course_code);
    counts.set(category, (counts.get(category) ?? 0) + work.question_count);
  }
  return [...counts]
    .filter(([, count]) => count > 0)
    .map(([category, count]) => ({ category, count }));
}
