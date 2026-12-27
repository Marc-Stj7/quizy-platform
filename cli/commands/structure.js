// qz init · qz domain|course|work|section create|list|rename|delete · qz work show (UC-27, RG-31)
import fs from 'node:fs/promises';
import { DEFAULT_PASS_THRESHOLD, LANGS, bankFileName } from '../../src/domain/constants.js';
import { branchOf, emptyTaxonomy, withoutBranch } from '../../src/domain/structure.js';
import { nameOf } from '../../src/domain/taxonomy.js';
import {
  CliError,
  UsageError,
  editTaxonomy,
  readBankQuestions,
  readTaxonomy,
  resolveWorkspace,
  writeTaxonomy,
} from '../workspace.js';
import { lineReader, pad, plural } from '../terminal.js';
import { names, optionalInt, required, requiredCode } from './options.js';

/** Les quatre niveaux de la structure. Une section est rangée dans son œuvre, les autres dans une liste. */
const KINDS = {
  domain: { the: 'Le domaine', list: 'domains', none: 'Aucun domaine.' },
  course: { the: 'Le cours', list: 'courses', none: 'Aucun cours.', parent: 'domain' },
  work: { the: "L'œuvre", list: 'works', none: 'Aucune œuvre.', parent: 'course' },
  section: { the: 'La section', none: 'Aucune section.', parent: 'work' },
};
const parentKeyOf = (kind) => `${KINDS[kind].parent}_code`;

/** Commande qui crée un élément manquant (RG-31). */
function createCommand(kind, code) {
  const { parent } = KINDS[kind];
  return `qz ${kind} create${parent ? ` --${parent} "…"` : ''} --code "${code}" --name "…"`;
}

/** Élément d'un niveau, ou erreur 3 avec la commande qui le crée. */
export function find(taxonomy, kind, code) {
  const item = taxonomy[KINDS[kind].list].find((x) => x.code === code);
  if (item) return item;
  throw new CliError(
    `${KINDS[kind].the} « ${code} » n'existe pas. Pour créer cet élément : ${createCommand(kind, code)}`,
    3,
  );
}

export function findSection(work, code) {
  const section = (work.sections ?? []).find((s) => s.code === code);
  if (section) return section;
  throw new CliError(
    `La section « ${code} » n'existe pas dans « ${work.code} ». Pour créer cet élément : qz section create --work "${work.code}" --code "${code}" --name "…"`,
    3,
  );
}

const replace = (list, item) => list.map((x) => (x.code === item.code ? item : x));
const withWork = (taxonomy, work) => ({ ...taxonomy, works: replace(taxonomy.works, work) });

/** Message de fin, ou l'élément en JSON avec --json. Rien avec --quiet. */
export function done({ values, out }, message, item) {
  if (values.quiet) return 0;
  if (values.json) out.line(JSON.stringify(item, null, 2));
  else out.text(message);
  return 0;
}

export async function init({ values, out }) {
  const root = resolveWorkspace(values.workspace);
  await fs.mkdir(root, { recursive: true });
  await writeTaxonomy(root, emptyTaxonomy(), { force: false });
  if (!values.quiet)
    out.text(`Espace de travail créé : ${root}\nEnsuite : ${createCommand('domain', 'DEV')}`);
  return 0;
}

// ------------------------------------------------------------------------------- création

/** Champs propres à une œuvre. Sans option, la langue et le seuil par défaut s'appliquent. */
function workFields(values, code) {
  const language = values['lang-primary'] ?? null;
  if (language && !LANGS.includes(language))
    throw UsageError(`--lang-primary attend ${LANGS.join(' ou ')}.`);
  return {
    language_primary: language,
    pass_threshold_percent: optionalInt(values, 'pass-threshold', 0, 100),
    file: bankFileName(code),
  };
}

const alreadyExists = (kind, code) =>
  new CliError(
    `${KINDS[kind].the} « ${code} » existe déjà. Pour changer son nom : qz ${kind} rename`,
    2,
  );

const create = (kind) => async (ctx) => {
  const { values } = ctx;
  const { parent, list } = KINDS[kind];
  const code = requiredCode(values);
  const parentCode = parent && requiredCode(values, parent);
  const texts = names(values);
  const order = optionalInt(values, 'order', 1, 999);
  const fields = kind === 'work' ? workFields(values, code) : {};

  const { item } = await editTaxonomy(resolveWorkspace(values.workspace), (taxonomy) => {
    const container = parent && find(taxonomy, parent, parentCode);
    if (kind === 'section') {
      const sections = container.sections ?? [];
      if (sections.some((s) => s.code === code)) throw alreadyExists(kind, code);
      const next = Math.max(0, ...sections.map((s) => s.order ?? 0)) + 1;
      const section = { code, ...texts, order: order ?? next, question_count: 0 };
      const work = { ...container, sections: [...sections, section] };
      return { taxonomy: withWork(taxonomy, work), item: section };
    }
    if (taxonomy[list].some((x) => x.code === code)) throw alreadyExists(kind, code);
    const added = {
      code,
      ...(parent && { [parentKeyOf(kind)]: parentCode }),
      ...texts,
      ...fields,
      keywords: [],
      ...(kind === 'work' && { sections: [], question_count: 0 }),
    };
    return { taxonomy: { ...taxonomy, [list]: [...taxonomy[list], added] }, item: added };
  });
  return done(ctx, `Ajout : ${code}, ${nameOf(item)}`, item);
};

// ------------------------------------------------------------------------------- lecture

const list = (kind) => async (ctx) => {
  const { values, out } = ctx;
  const { parent, list: key, none } = KINDS[kind];
  const taxonomy = await readTaxonomy(resolveWorkspace(values.workspace));
  let items;
  if (kind === 'section') items = find(taxonomy, 'work', required(values, 'work')).sections ?? [];
  else {
    const parentCode = parent && values[parent] && find(taxonomy, parent, values[parent]).code;
    items = taxonomy[key].filter((x) => !parentCode || x[parentKeyOf(kind)] === parentCode);
  }
  if (values.json) out.line(JSON.stringify(items, null, 2));
  else if (!items.length) out.line(none);
  else for (const item of items) out.text(`${pad(item.code, 24)} ${nameOf(item)}`);
  return 0;
};

export async function workShow({ values, out }) {
  const root = resolveWorkspace(values.workspace);
  const work = find(await readTaxonomy(root), 'work', requiredCode(values));
  if (values.json) {
    out.line(JSON.stringify(work, null, 2));
    return 0;
  }
  const questions = await readBankQuestions(root, work.code);
  out.text(`${work.code}  ${nameOf(work)}`);
  out.text(
    `Cours ${work.course_code} · ${plural(questions.length, 'question')} · langue ${work.language_primary ?? 'par défaut'} · seuil ${work.pass_threshold_percent ?? DEFAULT_PASS_THRESHOLD} %`,
  );
  out.text(`Mots-clés : ${work.keywords?.length ? work.keywords.join(', ') : 'aucun'}`);
  out.text(`Sections : ${work.sections?.length ? '' : 'aucune'}`);
  for (const s of work.sections ?? []) {
    const n = questions.filter((q) => q.section_code === s.code).length;
    out.text(`  ${pad(s.code, 24)} ${nameOf(s)} (${plural(n, 'question')})`);
  }
  return 0;
}

// ------------------------------------------------------------------------------- changement de nom

const rename = (kind) => async (ctx) => {
  const { values } = ctx;
  const code = requiredCode(values);
  const workCode = kind === 'section' && requiredCode(values, 'work');
  const given = Object.fromEntries(Object.entries(names(values)).filter(([, name]) => name));

  const { item } = await editTaxonomy(
    resolveWorkspace(values.workspace),
    (taxonomy) => {
      if (kind === 'section') {
        const work = find(taxonomy, 'work', workCode);
        const section = { ...findSection(work, code), ...given };
        const next = { ...work, sections: replace(work.sections, section) };
        return { taxonomy: withWork(taxonomy, next), item: section };
      }
      const { list: key } = KINDS[kind];
      const renamed = { ...find(taxonomy, kind, code), ...given };
      return { taxonomy: { ...taxonomy, [key]: replace(taxonomy[key], renamed) }, item: renamed };
    },
    ctx.saving,
  );
  return done(ctx, `Nom changé : ${code}, ${nameOf(item)}`, item);
};

// ------------------------------------------------------------------------------- suppression

const codes = (items) => items.map((x) => x.code).join(', ');

/** Contenu d'une branche, sans l'élément supprimé lui-même. */
async function describeBranch(root, branch, kind) {
  const banks = await Promise.all(branch.works.map((w) => readBankQuestions(root, w.code)));
  const questions = banks.reduce((sum, bank) => sum + bank.length, 0);
  return [
    kind === 'domain' && branch.courses.length && `cours ${codes(branch.courses)}`,
    kind !== 'work' && branch.works.length && `œuvres ${codes(branch.works)}`,
    branch.exams.length && `examens ${codes(branch.exams)}`,
    questions && plural(questions, 'question'),
  ].filter(Boolean);
}

/** Demande de retaper le code. Sans clavier ni --yes, l'action est annulée. */
export async function confirm({ values, out, io }, code, action = 'Suppression') {
  if (values.yes) return;
  const reader = lineReader(io.stdin, io.stdout);
  const answer = await reader.ask(`Tapez ${code} pour confirmer : `);
  reader.close();
  out.line();
  if (answer !== code) throw new CliError(`${action} annulée : rien n'a été modifié.`, 1);
}

const remove = (kind) => async (ctx) => {
  const { values, out } = ctx;
  const root = resolveWorkspace(values.workspace);
  const code = requiredCode(values);

  /** Branche à supprimer, après les contrôles. */
  const plan = async (taxonomy) => {
    find(taxonomy, kind, code);
    const branch = branchOf(taxonomy, kind, code);
    if (branch.blockers.length)
      throw new CliError(
        `Suppression refusée : ces examens utilisent une œuvre à supprimer : ${codes(branch.blockers)}.`,
        2,
      );
    return { branch, content: await describeBranch(root, branch, kind) };
  };

  const { content } = await plan(await readTaxonomy(root));
  if (content.length) {
    const details = `${KINDS[kind].the} « ${code} » contient : ${content.join(' ; ')}.`;
    if (!values.force)
      throw new CliError(
        `${details} Supprimez d'abord ce contenu, ou ajoutez --force pour tout supprimer.`,
        2,
      );
    if (!values.quiet && !values.json)
      out.text(`${details} Tout sera supprimé, banques comprises.`);
    await confirm(ctx, code);
  }
  // Le plan est refait sous verrou : seul ce qui a été annoncé peut être supprimé.
  await editTaxonomy(
    root,
    async (taxonomy) => {
      const now = await plan(taxonomy);
      if (JSON.stringify(now.content) !== JSON.stringify(content))
        throw new CliError('Le contenu a changé entre-temps : relancez la commande.', 4);
      return { taxonomy: withoutBranch(taxonomy, now.branch) };
    },
    ctx.saving,
  );
  return done(ctx, `Suppression : ${code}`, { deleted: code });
};

/** Une section utilisée ne se supprime pas, même avec --force : ses questions deviendraient invalides. */
async function removeSection(ctx) {
  const { values } = ctx;
  const root = resolveWorkspace(values.workspace);
  const code = requiredCode(values);
  const workCode = requiredCode(values, 'work');
  await editTaxonomy(
    root,
    async (taxonomy) => {
      const work = find(taxonomy, 'work', workCode);
      findSection(work, code);
      const questions = await readBankQuestions(root, workCode);
      const used = questions.filter((q) => q.section_code === code).length;
      const exams = (taxonomy.exams ?? []).filter((e) =>
        e.blueprint.some((g) =>
          g.selectors.some((s) => s.work_code === workCode && s.section_codes?.includes(code)),
        ),
      );
      if (used || exams.length) {
        const users = [
          used && plural(used, 'question'),
          exams.length && `le blueprint de ${codes(exams)}`,
        ];
        throw new CliError(
          `Suppression refusée : la section « ${code} » est utilisée par ${users.filter(Boolean).join(' et ')}.`,
          2,
        );
      }
      const sections = work.sections.filter((s) => s.code !== code);
      return { taxonomy: withWork(taxonomy, { ...work, sections }) };
    },
    ctx.saving,
  );
  return done(ctx, `Suppression : ${code}`, { deleted: code });
}

/** Commandes `domain create`, `domain list`… des quatre niveaux. */
export const structureRoutes = Object.fromEntries(
  Object.keys(KINDS).flatMap((kind) => [
    [`${kind} create`, create(kind)],
    [`${kind} list`, list(kind)],
    [`${kind} rename`, rename(kind)],
    [`${kind} delete`, kind === 'section' ? removeSection : remove(kind)],
  ]),
);
