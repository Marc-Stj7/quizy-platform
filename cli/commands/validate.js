// qz validate <fichier> | qz validate --all
import path from 'node:path';
import { validateQuestionsFile, validateTaxonomy } from '../../src/formats/validation.js';
import { LIMITS } from '../../src/domain/constants.js';
import { countMismatches } from '../../src/domain/taxonomy.js';
import { parseQuestionsCsv } from '../../src/formats/questionsCsv.js';
import {
  CliError,
  loadWorkspace,
  readJsonFile,
  readTextFile,
  resolveWorkspace,
} from '../workspace.js';

function report(out, label, result) {
  if (result.ok) {
    out.line(`${out.c.green('✓')} ${label}`);
    return;
  }
  out.line(`${out.c.red('✗')} ${label} : ${result.total} erreur(s)`);
  for (const e of result.errors) out.text(`  - ${e.where} · ${e.field} : ${e.message}`);
  if (result.total > result.errors.length)
    out.line(
      `  … et ${result.total - result.errors.length} autre(s) (RG-23 : 20 affichées au plus).`,
    );
}

async function validateFile(file, out, json) {
  const ext = path.extname(file).toLowerCase();
  let result;
  if (ext === '.csv') result = parseQuestionsCsv(await readTextFile(file));
  else if (ext === '.json') {
    const data = await readJsonFile(file);
    result =
      data?.format === 'react-quiz/taxonomy' ? validateTaxonomy(data) : validateQuestionsFile(data);
  } else
    throw new CliError(
      `Extension non prise en charge : ${ext || '(aucune)'} (.json ou .csv attendu).`,
      1,
    );
  if (json)
    out.line(
      JSON.stringify({ file, ok: result.ok, total: result.total, errors: result.errors }, null, 2),
    );
  else report(out, file, result);
  return result.ok;
}

/** Ajoute au rapport de la taxonomie les nombres de questions qui ne sont plus à jour. */
function reportCounts(tax, work, questions) {
  for (const { where, declared, actual } of countMismatches(work, questions)) {
    tax.ok = false;
    tax.total += 1;
    if (tax.errors.length === LIMITS.maxErrors) continue;
    tax.errors.push({
      where,
      field: 'question_count',
      message: `vaut ${declared}, mais la banque en a ${actual} (npm run count:banks).`,
    });
  }
}

export async function validate({ positionals, values, out }) {
  const json = Boolean(values.json);
  if (!values.all) {
    const file = positionals[0];
    if (!file)
      throw new CliError(
        "Précisez un fichier, ou --all pour tout l'espace de travail. Exemple : qz validate examples/ceh-312-50.questions.json",
        1,
      );
    return (await validateFile(file, out, json)) ? 0 : 2;
  }

  const ws = await loadWorkspace(resolveWorkspace(values.workspace));
  const results = [];
  const tax = validateTaxonomy(ws.taxonomy);
  results.push({ label: 'taxonomy.json', result: tax });
  for (const work of ws.taxonomy.works ?? []) {
    const bank = ws.banks[work.code];
    const label = path.basename(ws.bankFiles[work.code] ?? `${work.code} (banque)`);
    if (bank == null && work.question_count === 0) {
      results.push({
        label: `${label} (aucune question)`,
        result: { ok: true, total: 0, errors: [] },
      });
      continue;
    }
    if (bank == null) {
      results.push({
        label,
        result: {
          ok: false,
          total: 1,
          errors: [
            { where: label, field: '-', message: `banque absente pour l'œuvre « ${work.code} ».` },
          ],
        },
      });
      continue;
    }
    const result = validateQuestionsFile(bank, { taxonomy: ws.taxonomy, workCode: work.code });
    results.push({ label, result });
    if (result.ok) reportCounts(tax, work, result.data.questions);
  }
  if (json)
    out.line(
      JSON.stringify(
        results.map((r) => ({
          file: r.label,
          ok: r.result.ok,
          total: r.result.total,
          errors: r.result.errors,
        })),
        null,
        2,
      ),
    );
  else for (const r of results) report(out, r.label, r.result);
  const ok = results.every((r) => r.result.ok);
  if (!json)
    out.line(
      ok
        ? out.c.green(`Espace de travail valide : ${ws.root}`)
        : out.c.red('Espace de travail invalide.'),
    );
  return ok ? 0 : 2;
}
