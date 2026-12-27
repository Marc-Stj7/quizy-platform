// qz import <fichier> (CLI §6.2, EF-44, UC-29) : ajoute des questions à la banque d'une œuvre.
import path from 'node:path';
import { DUPLICATE_POLICIES, mergeQuestions } from '../../src/domain/bank.js';
import { LIMITS } from '../../src/domain/constants.js';
import { withCounts } from '../../src/domain/taxonomy.js';
import { csvWorkCodes, parseQuestionsCsv } from '../../src/formats/questionsCsv.js';
import { validateQuestionsFile } from '../../src/formats/validation.js';
import { plural } from '../terminal.js';
import {
  CliError,
  UsageError,
  editTaxonomy,
  readBank,
  readJsonFile,
  readTextFile,
  resolveWorkspace,
} from '../workspace.js';
import { optionalChoice, requiredCode } from './options.js';
import { find } from './structure.js';

/** Lit le fichier : œuvres qu'il cite (`null` : aucune) et lecture validée des questions d'une œuvre. */
async function readSource(file) {
  const ext = path.extname(file).toLowerCase();
  if (ext === '.csv') {
    const text = await readTextFile(file);
    const works = csvWorkCodes(text);
    return {
      works,
      parse: (taxonomy, workCode) =>
        parseQuestionsCsv(text, {
          taxonomy,
          workCode,
          onlyWork: works.includes(null) ? null : workCode,
        }),
    };
  }
  if (ext !== '.json')
    throw UsageError(
      `Extension non prise en charge : ${ext || '(aucune)'} (.json ou .csv attendu).`,
    );
  const data = await readJsonFile(file);
  if (data?.format === 'react-quiz/taxonomy')
    throw UsageError(`${file} est une taxonomie. Utilisez : qz taxonomy import`);
  return {
    works: [data?.taxonomy?.work_code ?? null],
    parse: (taxonomy, workCode) => validateQuestionsFile(data, { taxonomy, workCode }),
  };
}

/** Œuvres à remplir : celle de --work, sinon celles du fichier. Les deux ne doivent pas se contredire. */
function targetWorks(values, works) {
  if (values.work == null) {
    if (works.length && !works.includes(null)) return works;
    throw UsageError("Le fichier ne donne pas l'œuvre de chaque question : ajoutez --work CODE.");
  }
  const code = requiredCode(values, 'work');
  const others = works.filter((work) => work !== null && work !== code);
  if (others.length)
    throw UsageError(
      `Le fichier vise ${others.join(', ')}, mais --work donne ${code}. Retirez --work, ou corrigez le fichier.`,
    );
  return [code];
}

function refuse(title, { errors, total }) {
  const lines = errors.map((e) => `  - ${e.where} · ${e.field} : ${e.message}`);
  if (total > errors.length) lines.push(`  … et ${total - errors.length} autre(s).`);
  throw new CliError(`${title}\n${lines.join('\n')}`, 2);
}

/** Banque de départ d'une œuvre qui n'en a pas : ses noms, sa langue et son seuil. */
function newBank(taxonomy, work, data) {
  const course = find(taxonomy, 'course', work.course_code);
  return {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_en: work.name_en ?? null,
    title_fr: work.name_fr ?? null,
    language_primary: work.language_primary ?? data.language_primary,
    language_secondary: data.language_secondary,
    pass_threshold_percent: work.pass_threshold_percent ?? data.pass_threshold_percent,
    taxonomy: { domain_code: course.domain_code, course_code: course.code, work_code: work.code },
    questions: [],
  };
}

function refuseDuplicates(workCode, duplicates) {
  const shown = duplicates.slice(0, LIMITS.maxErrors).join(', ');
  const more = duplicates.length - LIMITS.maxErrors;
  throw new CliError(
    `Import refusé, rien n'a été écrit : ${plural(duplicates.length, 'identifiant')} déjà dans ${workCode} : ${shown}${more > 0 ? ` et ${more} autre(s)` : ''}.\nAjoutez --on-duplicate skip pour garder les questions de la banque, ou --on-duplicate replace pour les remplacer.`,
    2,
  );
}

/** Banque complétée d'une œuvre, entièrement contrôlée, et son bilan. */
async function fillBank({ root, taxonomy, workCode, source, policy }) {
  const work = find(taxonomy, 'work', workCode);
  const incoming = source.parse(taxonomy, workCode);
  if (!incoming.ok)
    refuse(
      `Import refusé, rien n'a été écrit : ${plural(incoming.total, 'erreur')} pour ${workCode}.`,
      incoming,
    );
  const existing = await readBank(root, workCode);
  if (existing) {
    const check = validateQuestionsFile(existing, { taxonomy, workCode });
    if (!check.ok)
      refuse(`La banque de ${workCode} est invalide, corrigez-la avant d'importer :`, check);
  }
  const base = existing ?? newBank(taxonomy, work, incoming.data);
  const merged = mergeQuestions(base.questions, incoming.data.questions, policy);
  const { questions, duplicates, added, replaced, skipped } = merged;
  if (policy === 'fail' && duplicates.length) refuseDuplicates(workCode, duplicates);
  if (questions.length > LIMITS.maxQuestions)
    throw new CliError(
      `Import refusé : ${workCode} aurait ${questions.length} questions ; ${LIMITS.maxQuestions} au plus (RG-21).`,
      2,
    );
  return {
    work: withCounts(work, questions),
    // Rien à ajouter ni à remplacer : le fichier de la banque n'est pas réécrit.
    bank: added || replaced ? { ...base, questions } : null,
    summary: { work_code: workCode, added, replaced, skipped, question_count: questions.length },
  };
}

const summaryLine = (s) =>
  [
    `${s.work_code} : ${plural(s.added, 'ajoutée')}`,
    s.replaced && plural(s.replaced, 'remplacée'),
    s.skipped && plural(s.skipped, 'ignorée'),
    `${plural(s.question_count, 'question')} en tout`,
  ]
    .filter(Boolean)
    .join(' · ');

export async function importQuestions({ positionals, values, out, saving }) {
  const [file] = positionals;
  if (!file)
    throw UsageError('Précisez un fichier : qz import <fichier.json|fichier.csv> --work CODE');
  const policy = optionalChoice(values, 'on-duplicate', DUPLICATE_POLICIES) ?? 'fail';
  const source = await readSource(file);
  const targets = targetWorks(values, source.works);
  const root = resolveWorkspace(values.workspace);
  const dryRun = Boolean(values['dry-run']);

  const { works } = await editTaxonomy(
    root,
    async (taxonomy) => {
      const filled = [];
      for (const workCode of targets)
        filled.push(await fillBank({ root, taxonomy, workCode, source, policy }));
      const byCode = new Map(filled.map(({ work }) => [work.code, work]));
      return {
        taxonomy: { ...taxonomy, works: taxonomy.works.map((w) => byCode.get(w.code) ?? w) },
        banks: Object.fromEntries(
          filled.filter(({ bank }) => bank).map(({ work, bank }) => [work.code, bank]),
        ),
        works: filled.map(({ summary }) => summary),
      };
    },
    { dryRun, ...saving },
  );

  if (values.json) out.line(JSON.stringify({ dry_run: dryRun, works }, null, 2));
  else if (!values.quiet) {
    for (const summary of works) out.text(summaryLine(summary));
    if (dryRun) out.line("Rien n'a été écrit (--dry-run).");
  }
  return 0;
}
