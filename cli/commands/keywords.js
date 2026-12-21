// qz keywords add|define|list|remove (UC-28, RG-32, RG-33)
import { isKeyword, lineageOf, suggestKeyword, vocabularyOf } from '../../src/domain/structure.js';
import {
  CliError,
  UsageError,
  editTaxonomy,
  readBankQuestions,
  readTaxonomy,
  resolveWorkspace,
} from '../workspace.js';
import { pad, plural } from '../terminal.js';
import { required } from './options.js';
import { find } from './structure.js';

const LISTS = { domain: 'domains', course: 'courses', work: 'works' };
const LABELS = { domain: 'domaine', course: 'cours', work: 'œuvre' };

/** `work:DOC-312` → { kind, code }. */
function parseTarget(values) {
  const target = required(values, 'target');
  const [kind, code] = target.split(':');
  if (!Object.hasOwn(LISTS, kind) || !code)
    throw UsageError(
      `Cible « ${target} » invalide : domain:<code>, course:<code> ou work:<code> attendu.`,
    );
  return { kind, code };
}

function assertKeyword(keyword) {
  if (isKeyword(keyword)) return;
  const suggestion = suggestKeyword(keyword);
  throw UsageError(
    `Mot-clé « ${keyword} » invalide (minuscules sans accent, chiffres et tirets, 2 à 40 caractères).${suggestion ? ` Essayez « ${suggestion} ».` : ''}`,
  );
}

/** Mots-clés de --tags, sans doublon, tous bien écrits. */
function parseTags(values) {
  const tags = required(values, 'tags').split(',');
  const keywords = [...new Set(tags.map((t) => t.trim()).filter(Boolean))];
  keywords.forEach(assertKeyword);
  return keywords;
}

const withKeywords = (taxonomy, { kind, code }, keywords) => ({
  ...taxonomy,
  [LISTS[kind]]: taxonomy[LISTS[kind]].map((x) => (x.code === code ? { ...x, keywords } : x)),
});

export async function keywordsAdd({ values, out }) {
  const target = parseTarget(values);
  const tags = parseTags(values);
  const { added } = await editTaxonomy(resolveWorkspace(values.workspace), (taxonomy) => {
    const current = find(taxonomy, target.kind, target.code).keywords ?? [];
    const fresh = tags.filter((t) => !current.includes(t));
    return { taxonomy: withKeywords(taxonomy, target, [...current, ...fresh]), added: fresh };
  });
  const known = tags.length - added.length;
  if (values.json) out.line(JSON.stringify({ added }, null, 2));
  else if (!values.quiet)
    out.text(
      `Mots-clés de ${target.code} : ${plural(added.length, 'ajouté')}${known ? `, ${known} déjà présent${known > 1 ? 's' : ''}` : ''}.`,
    );
  return 0;
}

/** Niveaux d'où viennent les mots-clés d'une cible, du plus proche au domaine. */
function levelsOf(taxonomy, { kind, code }, inherited) {
  const item = find(taxonomy, kind, code);
  const levels = [{ kind, item }];
  if (!inherited) return levels;
  if (kind === 'work') {
    const { course, domain } = lineageOf(taxonomy, code);
    levels.push({ kind: 'course', item: course }, { kind: 'domain', item: domain });
  }
  if (kind === 'course')
    levels.push({ kind: 'domain', item: find(taxonomy, 'domain', item.domain_code) });
  return levels;
}

export async function keywordsList({ values, out }) {
  const target = parseTarget(values);
  const taxonomy = await readTaxonomy(resolveWorkspace(values.workspace));
  const rows = levelsOf(taxonomy, target, values.inherited).flatMap(({ kind, item }) =>
    (item.keywords ?? []).map((keyword) => ({ keyword, kind, code: item.code })),
  );
  if (values.json) {
    const list = rows.map(({ keyword, kind, code }) => ({ keyword, from: `${kind}:${code}` }));
    out.line(JSON.stringify(list, null, 2));
  } else if (!rows.length) out.line('Aucun mot-clé.');
  else
    for (const { keyword, kind, code } of rows)
      out.text(`${pad(keyword, 40)} ${LABELS[kind]} ${code}`);
  return 0;
}

/** Œuvres dont les questions héritent des mots-clés de la cible. */
const worksUnder = (taxonomy, { kind, code }) =>
  taxonomy.works.filter((w) => lineageOf(taxonomy, w.code)[kind]?.code === code);

/**
 * Refuse le retrait si une question perdrait un de ses mots-clés. Un mot-clé encore disponible
 * par héritage peut être retiré : les questions restent valides (RG-33).
 */
async function assertUnused(root, next, works, tags) {
  for (const work of works) {
    const vocabulary = vocabularyOf(next, work.code);
    const lost = tags.filter((t) => !vocabulary.has(t));
    const users = (await readBankQuestions(root, work.code)).filter((q) =>
      q.keywords?.some((k) => lost.includes(k)),
    );
    if (!users.length) continue;
    const ids = users.slice(0, 5).map((q) => q.id);
    throw new CliError(
      `Retrait refusé, mot-clé utilisé par ${plural(users.length, 'question')} de ${work.code} : ${ids.join(', ')}${users.length > ids.length ? '…' : ''}`,
      2,
    );
  }
}

export async function keywordsRemove({ values, out }) {
  const target = parseTarget(values);
  const tags = parseTags(values);
  const root = resolveWorkspace(values.workspace);
  await editTaxonomy(root, async (taxonomy) => {
    const current = find(taxonomy, target.kind, target.code).keywords ?? [];
    const unknown = tags.filter((t) => !current.includes(t));
    if (unknown.length)
      throw new CliError(`Mots-clés absents de ${target.code} : ${unknown.join(', ')}.`, 3);
    const kept = current.filter((k) => !tags.includes(k));
    const next = withKeywords(taxonomy, target, kept);
    await assertUnused(root, next, worksUnder(taxonomy, target), tags);
    return { taxonomy: next };
  });
  if (values.json) out.line(JSON.stringify({ removed: tags }, null, 2));
  else if (!values.quiet) out.text(`Mots-clés retirés de ${target.code} : ${tags.join(', ')}.`);
  return 0;
}

const DEFINITION_OPTIONS = {
  label_en: 'label-en',
  label_fr: 'label-fr',
  definition_en: 'def-en',
  definition_fr: 'def-fr',
};

export async function keywordsDefine({ values, out }) {
  const term = required(values, 'term');
  assertKeyword(term);
  const texts = Object.fromEntries(
    Object.entries(DEFINITION_OPTIONS)
      .map(([field, option]) => [field, values[option]?.trim()])
      .filter(([, text]) => text),
  );
  if (!Object.keys(texts).length)
    throw UsageError('Donnez au moins --label-fr, --label-en, --def-fr ou --def-en.');

  const { entry } = await editTaxonomy(resolveWorkspace(values.workspace), (taxonomy) => {
    const glossary = taxonomy.glossary ?? [];
    const known = glossary.find((g) => g.term === term);
    const empty = Object.fromEntries(Object.keys(DEFINITION_OPTIONS).map((field) => [field, null]));
    const next = { term, ...empty, ...known, ...texts };
    const updated = known ? glossary.map((g) => (g === known ? next : g)) : [...glossary, next];
    return { taxonomy: { ...taxonomy, glossary: updated }, entry: next };
  });
  if (values.json) out.line(JSON.stringify(entry, null, 2));
  else if (!values.quiet) out.text(`Glossaire : ${term} enregistré.`);
  return 0;
}
