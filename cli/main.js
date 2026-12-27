// Quizy — aiguillage des commandes. Testable sans processus : main(argv, io) renvoie le code de sortie.
import { parseArgs } from 'node:util';
import { readFileSync } from 'node:fs';
import { makeOutput } from './terminal.js';
import { CliError } from './workspace.js';
import { backupList, backupRestore } from './commands/backup.js';
import { validate } from './commands/validate.js';
import { blueprintShow, examList, examShow, taxonomyShow } from './commands/exam.js';
import {
  blueprintRemove,
  blueprintSet,
  examCreate,
  examDelete,
  simuCreate,
  simuDelete,
} from './commands/examEdit.js';
import { keywordsAdd, keywordsDefine, keywordsList, keywordsRemove } from './commands/keywords.js';
import { exportQuestions } from './commands/exportQuestions.js';
import { importQuestions } from './commands/importQuestions.js';
import { init, structureRoutes, workShow } from './commands/structure.js';
import { taxonomyExport, taxonomyImport } from './commands/taxonomy.js';
import { simuList, simuReport, simuRun, simuShow } from './commands/simuExam.js';

const OPTIONS = {
  workspace: { type: 'string' },
  json: { type: 'boolean' },
  quiet: { type: 'boolean' },
  'no-color': { type: 'boolean' },
  yes: { type: 'boolean' },
  help: { type: 'boolean', short: 'h' },
  version: { type: 'boolean', short: 'v' },
  all: { type: 'boolean' },
  tree: { type: 'boolean' },
  code: { type: 'string' },
  exam: { type: 'string' },
  course: { type: 'string' },
  seed: { type: 'string' },
  questions: { type: 'string' },
  out: { type: 'string' },
  dir: { type: 'string' },
  'dry-run': { type: 'boolean' },
  force: { type: 'boolean' },
  domain: { type: 'string' },
  work: { type: 'string' },
  name: { type: 'string' },
  'name-en': { type: 'string' },
  order: { type: 'string' },
  'lang-primary': { type: 'string' },
  'pass-threshold': { type: 'string' },
  target: { type: 'string' },
  tags: { type: 'string' },
  inherited: { type: 'boolean' },
  term: { type: 'string' },
  'label-en': { type: 'string' },
  'label-fr': { type: 'string' },
  'def-en': { type: 'string' },
  'def-fr': { type: 'string' },
  provider: { type: 'string' },
  'official-code': { type: 'string' },
  'official-version': { type: 'string' },
  duration: { type: 'string' },
  threshold: { type: 'string' },
  lang: { type: 'string' },
  'source-works': { type: 'string' },
  'back-navigation': { type: 'boolean' },
  'no-back-navigation': { type: 'boolean' },
  flagging: { type: 'boolean' },
  'no-flagging': { type: 'boolean' },
  breaks: { type: 'boolean' },
  'no-breaks': { type: 'boolean' },
  'note-fr': { type: 'string' },
  'note-en': { type: 'string' },
  group: { type: 'string' },
  weight: { type: 'string' },
  sections: { type: 'string', multiple: true },
  keywords: { type: 'string' },
  mode: { type: 'string' },
  'batch-size': { type: 'string' },
  sampling: { type: 'string' },
  'prefer-unseen': { type: 'boolean' },
  'on-duplicate': { type: 'string' },
  format: { type: 'string' },
};

const ROUTES = {
  init,
  ...structureRoutes,
  'work show': workShow,
  'keywords add': keywordsAdd,
  'keywords define': keywordsDefine,
  'keywords list': keywordsList,
  'keywords remove': keywordsRemove,
  validate,
  'taxonomy show': taxonomyShow,
  'taxonomy import': taxonomyImport,
  'taxonomy export': taxonomyExport,
  import: importQuestions,
  'export questions': exportQuestions,
  'export taxonomy': taxonomyExport,
  'exam list': examList,
  'exam show': examShow,
  'exam create': examCreate,
  'exam delete': examDelete,
  'exam blueprint show': blueprintShow,
  'exam blueprint set': blueprintSet,
  'exam blueprint remove': blueprintRemove,
  'backup list': backupList,
  'backup restore': backupRestore,
  'simu-exam list': simuList,
  'simu-exam create': simuCreate,
  'simu-exam delete': simuDelete,
  'simu-exam show': simuShow,
  'simu-exam run': simuRun,
  'simu-exam report': simuReport,
};

// Commandes décrites dans docs/CLI.md, pas encore livrées dans ce socle.
const PLANNED = ['run', 'results'];

const HELP = `Quizy (qz) — quiz et examens blancs en ligne de commande

Commandes disponibles :
  qz validate <fichier.json|fichier.csv>     Valider un fichier de questions ou une taxonomie
  qz validate --all                          Valider tout l'espace de travail
  qz init                                    Créer un espace de travail vide
  qz domain|course|work|section create|list|rename|delete
                                             Gérer la structure (--code, --name, --name-en)
  qz work show --code CODE                   Fiche d'une œuvre
  qz keywords add|list|remove --target work:CODE [--tags a,b]
  qz keywords define --term MOT --label-fr … --def-fr …
  qz taxonomy show [--tree]                  Afficher domaines, cours, œuvres, examens
  qz taxonomy import <fichier.json> [--dry-run]
  qz taxonomy export [--out DIR]
  qz import <fichier.json|fichier.csv> --work CODE [--dry-run] [--on-duplicate fail|skip|replace]
  qz export questions --work CODE|--exam CODE [--format json|csv|md] [--keywords a,b] [--out DIR]
  qz exam list [--course CODE]               Lister les examens
  qz exam show --code CODE                   Fiche d'un examen
  qz exam create --course C --code CODE --questions N --duration MIN --source-works W1,W2
  qz exam delete --code CODE [--force]
  qz exam blueprint show --exam CODE         Blueprint et couverture de la banque
  qz exam blueprint set --exam CODE --group G --weight N --sections "ŒUVRE:S1,S2"
  qz exam blueprint remove --exam CODE --group G
  qz simu-exam list [--exam CODE]            Lister les examens blancs
  qz simu-exam create --exam CODE --code CODE [--mode strict|training] [--questions N]
  qz simu-exam delete --code CODE            Demande de retaper le code
  qz simu-exam show --code CODE              Réglages effectifs d'un examen blanc
  qz simu-exam run --code CODE [--seed N] [--questions N] [--dry-run] [--out DIR]
  qz simu-exam report --exam CODE [--dir DIR]
  qz backup list                             Sauvegardes faites avant chaque perte
  qz backup restore --code NUMÉRO            Revenir à une sauvegarde

Options globales : --workspace DIR, --json, --no-color, --help, --version
Référence complète (y compris les commandes à venir) : docs/CLI.md`;

function route(positionals) {
  for (let len = Math.min(3, positionals.length); len > 0; len--) {
    const key = positionals.slice(0, len).join(' ');
    if (ROUTES[key]) return { handler: ROUTES[key], rest: positionals.slice(len), key };
  }
  return null;
}

export async function main(
  argv,
  io = { stdin: process.stdin, stdout: process.stdout, stderr: process.stderr },
) {
  const err = makeOutput(io.stderr);
  let parsed;
  try {
    parsed = parseArgs({ args: argv, options: OPTIONS, allowPositionals: true, strict: true });
  } catch (e) {
    err.line(`Erreur : ${e.message}`);
    return 1;
  }
  const { values, positionals } = parsed;
  const out = makeOutput(io.stdout, { color: !values['no-color'] });

  if (values.version) {
    const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
    out.line(pkg.version);
    return 0;
  }
  if (values.help || positionals.length === 0) {
    out.line(HELP);
    return positionals.length === 0 && !values.help ? 1 : 0;
  }

  const r = route(positionals);
  if (!r) {
    const cmd = positionals.slice(0, 3).join(' ');
    const planned = PLANNED.find((p) => cmd === p || cmd.startsWith(`${p} `));
    err.line(
      planned
        ? `La commande « ${planned} » est décrite dans docs/CLI.md mais n'est pas encore livrée dans ce socle.`
        : `Commande inconnue : « ${cmd} ». Voir qz --help.`,
    );
    return 1;
  }
  // Une commande qui retire ou remplace des données fait d'abord une sauvegarde : on dit comment revenir.
  const subject = values.code ?? values.exam ?? values.target ?? values.term ?? r.rest[0];
  const reason = subject ? `${r.key} ${subject}` : r.key;
  const onBackup = (id) => {
    if (values.quiet || values.json) return;
    const where = values.workspace ? ` --workspace "${values.workspace}"` : '';
    out.text(
      `Sauvegarde ${id} faite. Pour revenir en arrière : qz backup restore --code ${id}${where}`,
    );
  };
  try {
    const saving = { reason, onBackup };
    return await r.handler({ positionals: r.rest, values, out, io, saving });
  } catch (e) {
    if (e instanceof CliError) {
      // Le message peut reprendre un texte venu d'un fichier : text() en retire les séquences (R14).
      err.text(`Erreur : ${e.message}`);
      return e.exitCode;
    }
    throw e;
  }
}
