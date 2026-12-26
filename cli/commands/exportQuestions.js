// qz export questions (CLI §6.3, EF-44) : un fichier par œuvre, en JSON, CSV ou Markdown.
import path from 'node:path';
import { filterQuestions } from '../../src/domain/bank.js';
import { groupQuestions } from '../../src/domain/exams.js';
import { fileTimestamp, toIso } from '../../src/domain/time.js';
import { questionsToCsv } from '../../src/formats/questionsCsv.js';
import { revisionSheet } from '../../src/formats/revisionMarkdown.js';
import { validateQuestionsFile } from '../../src/formats/validation.js';
import { plural } from '../terminal.js';
import {
  CliError,
  UsageError,
  readBank,
  readTaxonomy,
  resolveWorkspace,
  writeNewFile,
} from '../workspace.js';
import { findExam } from './exam.js';
import { keywordList, optionalChoice, requiredCode, requiredCodes } from './options.js';
import { find, findSection } from './structure.js';

/** Contenu du fichier exporté, par format. */
const WRITERS = {
  json: ({ data, codes, now }) => {
    const { format, schema_version, ...header } = data;
    const file = { format, schema_version, exported_at: toIso(now), ...header, taxonomy: codes };
    return `${JSON.stringify(file, null, 2)}\n`;
  },
  csv: ({ data, codes }) => questionsToCsv(data.questions, codes),
  md: ({ data, work, taxonomy }) =>
    revisionSheet({ work, questions: data.questions, glossary: taxonomy.glossary }),
};

/** Banque validée d'une œuvre ; `null` tant qu'elle n'a pas de question. */
async function readValidBank(root, taxonomy, workCode) {
  const bank = await readBank(root, workCode);
  if (!bank) return null;
  const { ok, data } = validateQuestionsFile(bank, { taxonomy, workCode });
  if (!ok)
    throw new CliError(
      `La banque de ${workCode} est invalide. Détail des erreurs : qz validate --all`,
      2,
    );
  return data;
}

/** Banques demandées, réduites aux questions de l'examen ou des sections choisies. */
async function select({ root, taxonomy, values, keywords }) {
  if (values.exam != null) {
    const exam = findExam({ taxonomy }, requiredCode(values, 'exam'));
    const banks = {};
    for (const code of exam.source_works) banks[code] = await readValidBank(root, taxonomy, code);
    const lists = Object.fromEntries(
      Object.entries(banks).map(([code, data]) => [code, data?.questions]),
    );
    const inExam = new Set(
      groupQuestions(exam, lists).flatMap(({ items }) => items.map(({ question }) => question)),
    );
    return Object.entries(banks).map(([code, data]) => ({
      code,
      data,
      questions: filterQuestions(data?.questions ?? [], { keywords }).filter((x) => inExam.has(x)),
    }));
  }
  const work = find(taxonomy, 'work', requiredCode(values, 'work'));
  const sections = values.sections
    ? requiredCodes({ sections: values.sections.join(',') }, 'sections')
    : [];
  for (const section of sections) findSection(work, section);
  const data = await readValidBank(root, taxonomy, work.code);
  const questions = filterQuestions(data?.questions ?? [], { sections, keywords });
  return [{ code: work.code, data, questions }];
}

export async function exportQuestions({ values, out }) {
  if ((values.work == null) === (values.exam == null))
    throw UsageError('Précisez --work CODE ou --exam CODE (un seul des deux).');
  if (values.exam != null && values.sections)
    throw UsageError('--sections va avec --work : un examen a déjà ses sections.');
  const format = optionalChoice(values, 'format', Object.keys(WRITERS)) ?? 'json';
  const keywords = values.keywords == null ? [] : keywordList(values, 'keywords');
  const root = resolveWorkspace(values.workspace);
  const taxonomy = await readTaxonomy(root);
  const chosen = (await select({ root, taxonomy, values, keywords })).filter(
    ({ questions }) => questions.length,
  );
  if (!chosen.length) throw new CliError('Aucune question ne correspond : aucun fichier créé.', 1);

  const now = Date.now();
  const files = [];
  for (const { code, data, questions } of chosen) {
    const work = find(taxonomy, 'work', code);
    const course = find(taxonomy, 'course', work.course_code);
    const codes = { domain_code: course.domain_code, course_code: course.code, work_code: code };
    const content = WRITERS[format]({
      data: { ...data, questions },
      codes,
      work,
      taxonomy,
      now,
    });
    const name = `quiz-questions-${code.toLowerCase()}-${fileTimestamp(now)}.${format}`; // RG-27
    const file = await writeNewFile(path.resolve(values.out ?? 'exports'), name, content);
    files.push({ work_code: code, question_count: questions.length, file });
  }
  if (values.json) out.line(JSON.stringify(files, null, 2));
  else if (!values.quiet)
    for (const f of files)
      out.text(`${f.work_code} : ${plural(f.question_count, 'question')} dans ${f.file}`);
  return 0;
}
