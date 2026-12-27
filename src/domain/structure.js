/**
 * Structure pédagogique : domaines, cours, œuvres, sections, mots-clés (RG-31 à RG-33).
 * Fonctions pures, utilisées par la CLI : elles rendent une nouvelle taxonomie sans modifier l'ancienne.
 */
import { CODE_RE, KEYWORD_RE, bankFileName } from './constants.js';

export const emptyTaxonomy = () => ({
  format: 'react-quiz/taxonomy',
  schema_version: '2.0',
  updated_at: null,
  domains: [],
  courses: [],
  works: [],
  glossary: [],
  exams: [],
  simu_exams: [],
});

const KEYWORD_LENGTH = { min: 2, max: 40 }; // DAF §4

export const isKeyword = (text) =>
  KEYWORD_RE.test(text) && text.length >= KEYWORD_LENGTH.min && text.length <= KEYWORD_LENGTH.max;

/** Mots sans accent, reliés par des tirets. */
const slug = (text) =>
  text
    .normalize('NFD')
    .replace(/[^A-Za-z0-9]+/g, (gap) => (/^\p{M}+$/u.test(gap) ? '' : '-'))
    .replace(/^-|-$/g, '');

/** Mot-clé valide le plus proche d'un texte, ou `null` (« Async IO » → `async-io`). */
export function suggestKeyword(text) {
  const keyword = slug(text).toLowerCase();
  return isKeyword(keyword) ? keyword : null;
}

/** Code valide le plus proche d'un texte, ou `null` (« py101 » → `PY101`). */
export function suggestCode(text) {
  const code = slug(text).toUpperCase();
  return CODE_RE.test(code) ? code : null;
}

/** L'œuvre, son cours et son domaine : les trois niveaux dont une question hérite les mots-clés. */
export function lineageOf(taxonomy, workCode) {
  const work = taxonomy.works.find((w) => w.code === workCode);
  const course = taxonomy.courses.find((c) => c.code === work?.course_code);
  const domain = taxonomy.domains.find((d) => d.code === course?.domain_code);
  return { work, course, domain };
}

/** Mots-clés utilisables par les questions d'une œuvre (RG-33). */
export function vocabularyOf(taxonomy, workCode) {
  const { work, course, domain } = lineageOf(taxonomy, workCode);
  return new Set([work, course, domain].flatMap((level) => level?.keywords ?? []));
}

const codesOf = (list) => new Set(list.map((x) => x.code));

/**
 * Tout ce que contient un domaine, un cours ou une œuvre, lui compris. `blockers` : examens gardés
 * qui piochent dans une œuvre de la branche, et qui deviendraient invalides.
 */
export function branchOf(taxonomy, kind, code) {
  const { domains, courses, works } = taxonomy;
  const exams = taxonomy.exams ?? [];
  const pick = (list, level, inParent) =>
    list.filter((x) => (kind === level ? x.code === code : inParent(x)));

  const branch = { domains: kind === 'domain' ? domains.filter((d) => d.code === code) : [] };
  const inDomain = codesOf(branch.domains);
  branch.courses =
    kind === 'work' ? [] : pick(courses, 'course', (c) => inDomain.has(c.domain_code));
  const inCourse = codesOf(branch.courses);
  branch.works = pick(works, 'work', (w) => inCourse.has(w.course_code));
  branch.exams = exams.filter((e) => inCourse.has(e.course_code));
  const inExam = codesOf(branch.exams);
  branch.simu_exams = (taxonomy.simu_exams ?? []).filter((s) => inExam.has(s.exam_code));

  const inWork = codesOf(branch.works);
  branch.blockers = exams.filter(
    (e) => !inExam.has(e.code) && e.source_works.some((w) => inWork.has(w)),
  );
  return branch;
}

/** Taxonomie sans les éléments d'une branche. */
export function withoutBranch(taxonomy, branch) {
  const next = { ...taxonomy };
  for (const list of ['domains', 'courses', 'works', 'exams', 'simu_exams']) {
    const removed = codesOf(branch[list]);
    next[list] = (taxonomy[list] ?? []).filter((x) => !removed.has(x.code));
  }
  return next;
}

// ------------------------------------------------------------------------------- fusion

const MERGED_LISTS = [
  { list: 'domains', label: 'Domaine', id: 'code' },
  { list: 'courses', label: 'Cours', id: 'code', parent: 'domain_code' },
  { list: 'works', label: 'Œuvre', id: 'code', parent: 'course_code' },
  { list: 'glossary', label: 'Terme', id: 'term' },
  { list: 'exams', label: 'Examen', id: 'code', parent: 'course_code' },
  { list: 'simu_exams', label: 'Examen blanc', id: 'code', parent: 'exam_code' },
];
/** Textes remplacés par ceux du fichier importé ; les autres champs ne sont que complétés. */
const TEXTS = ['name_en', 'name_fr', 'label_en', 'label_fr', 'definition_en', 'definition_fr'];

const areItems = (list) => Array.isArray(list) && list.every((x) => typeof x?.code === 'string');
const isReadable = (item, id) =>
  typeof item?.[id] === 'string' &&
  (item.keywords == null || Array.isArray(item.keywords)) &&
  (item.sections == null || areItems(item.sections));

const newSection = (section) => ({ ...section, question_count: 0 });
const newWork = (work) => ({
  ...work,
  file: work.file ?? bankFileName(work.code),
  ...(work.sections && { sections: work.sections.map(newSection) }),
  question_count: 0,
});

function mergeSections(current = [], incoming = []) {
  const merged = current.map((section) => {
    const update = incoming.find((s) => s.code === section.code);
    return update ? mergeItem(section, update) : section;
  });
  const known = codesOf(current);
  return [...merged, ...incoming.filter((s) => !known.has(s.code)).map(newSection)];
}

function mergeItem(current, incoming) {
  const merged = { ...current };
  for (const [key, value] of Object.entries(incoming)) {
    if (value == null || key === 'question_count') continue;
    if (key === 'keywords') merged.keywords = [...new Set([...(current.keywords ?? []), ...value])];
    else if (key === 'sections') merged.sections = mergeSections(current.sections, value);
    else if (TEXTS.includes(key) || current[key] == null) merged[key] = value;
  }
  return merged;
}

/**
 * Fusionne une taxonomie dans une autre, sans rien supprimer (CLI §4.7). Un code connu garde ses
 * réglages : ses noms sont mis à jour et ce qui lui manque est ajouté. Un code rattaché à un autre
 * parent est un conflit. La validité du résultat est contrôlée ensuite par `validateTaxonomy`.
 */
export function mergeTaxonomy(current, incoming) {
  const taxonomy = { ...current };
  const report = { created: [], updated: [], conflicts: [] };
  for (const { list, label, id, parent } of MERGED_LISTS) {
    const items = incoming[list] ?? [];
    if (!Array.isArray(items)) {
      report.conflicts.push(`${list} : tableau attendu.`);
      continue;
    }
    const merged = [...(current[list] ?? [])];
    items.forEach((item, i) => {
      if (!isReadable(item, id)) {
        report.conflicts.push(
          `${list} : élément ${i + 1} illisible (code, mots-clés ou sections).`,
        );
        return;
      }
      const name = `${label} ${item[id]}`;
      const at = merged.findIndex((x) => x[id] === item[id]);
      if (at < 0) {
        merged.push(list === 'works' ? newWork(item) : item);
        report.created.push(name);
        return;
      }
      if (parent && merged[at][parent] !== item[parent]) {
        report.conflicts.push(
          `${name} : déjà rattaché à « ${merged[at][parent]} », le fichier indique « ${item[parent]} ».`,
        );
        return;
      }
      const next = mergeItem(merged[at], item);
      if (JSON.stringify(next) === JSON.stringify(merged[at])) return;
      merged[at] = next;
      report.updated.push(name);
    });
    taxonomy[list] = merged;
  }
  return { taxonomy, ...report };
}
