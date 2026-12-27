// Espace de travail Quizy : taxonomy.json + une banque par œuvre (DAT §5.2).
// Chemins contrôlés (PB-07), taille des fichiers contrôlée AVANT lecture (R8).
import fs from 'node:fs/promises';
import path from 'node:path';
import { CODE_RE, LIMITS, bankFileName as deriveBankFileName } from '../src/domain/constants.js';
import { losesData } from '../src/domain/loss.js';
import { withCounts } from '../src/domain/taxonomy.js';
import { validateTaxonomy } from '../src/formats/validation.js';
import { saveBackup } from './backup.js';
import { CliError, UsageError } from './errors.js';

export { CliError, UsageError };

export function resolveWorkspace(opt, env = process.env) {
  return path.resolve(opt ?? env.QUIZY_WORKSPACE ?? env.QUIZ_WORKSPACE ?? 'public/banks');
}

/** Nom de fichier DÉRIVÉ d'un code validé, jamais repris d'une donnée. */
export function bankFileName(workCode) {
  if (!CODE_RE.test(workCode ?? '')) throw UsageError(`Code d'œuvre invalide : ${workCode}`);
  return deriveBankFileName(workCode);
}

/** Résout un chemin et vérifie qu'il reste sous la racine, liens symboliques compris (PB-07). */
export async function resolveInside(root, relative) {
  const rootReal = await fs.realpath(root);
  const target = path.resolve(rootReal, relative);
  const inside = (p) => p === rootReal || p.startsWith(rootReal + path.sep);
  let parentReal;
  try {
    parentReal = await fs.realpath(path.dirname(target));
  } catch {
    parentReal = path.dirname(target);
  }
  if (!inside(target) || !inside(parentReal))
    throw UsageError(`Chemin hors de l'espace de travail refusé : ${relative}`);
  try {
    if ((await fs.lstat(target)).isSymbolicLink())
      throw UsageError(`Lien symbolique refusé : ${relative}`);
  } catch (e) {
    if (e instanceof CliError) throw e;
    if (e.code !== 'ENOENT') throw e;
  }
  return target;
}

const tooBig = (bytes) =>
  new CliError(
    `Le fichier fait ${(bytes / 1048576).toFixed(1).replace('.', ',')} Mo ; la limite est de 2 Mo.`,
    2,
  );

/**
 * Lit un fichier texte en refusant ce qui dépasse la limite (2 Mo, RG-21).
 * Contrôle et lecture passent par le même descripteur : le fichier ne peut pas être échangé entre
 * les deux. La lecture s'arrête juste après la limite, même si le fichier grossit (R8).
 */
export async function readTextFile(file) {
  let handle;
  try {
    handle = await fs.open(file, 'r');
  } catch {
    throw new CliError(`Fichier introuvable ou illisible : ${file}`, 4);
  }
  try {
    const stat = await handle.stat();
    if (!stat.isFile()) throw new CliError(`Ce n'est pas un fichier : ${file}`, 4);
    if (stat.size > LIMITS.maxFileBytes) throw tooBig(stat.size);
    const chunks = [];
    for await (const chunk of handle.createReadStream({
      autoClose: false,
      end: LIMITS.maxFileBytes,
    }))
      chunks.push(chunk);
    const content = Buffer.concat(chunks);
    if (content.length > LIMITS.maxFileBytes) throw tooBig(content.length);
    return content.toString('utf8');
  } finally {
    await handle.close();
  }
}

export async function readJsonFile(file) {
  const text = await readTextFile(file);
  try {
    return JSON.parse(text);
  } catch (e) {
    throw new CliError(`JSON invalide dans ${file} : ${e.message}`, 2);
  }
}

/** Charge taxonomy.json et les banques des œuvres déclarées. */
export async function loadWorkspace(root) {
  const taxonomyPath = await resolveInside(root, 'taxonomy.json');
  const taxonomy = await readJsonFile(taxonomyPath);
  const banks = {};
  const bankFiles = {};
  for (const work of taxonomy.works ?? []) {
    if (!CODE_RE.test(work.code ?? '')) continue;
    const file = await resolveInside(root, bankFileName(work.code));
    bankFiles[work.code] = file;
    try {
      banks[work.code] = await readJsonFile(file);
    } catch (e) {
      if (e.exitCode === 4)
        banks[work.code] = null; // banque absente : signalée par validate
      else throw e;
    }
  }
  return { root, taxonomy, banks, bankFiles };
}

/**
 * Banque d'une œuvre, ou `null` si son fichier n'existe pas. Un fichier présent mais illisible est
 * une erreur : le prendre pour une banque vide le ferait écraser à l'import.
 */
export async function readBank(root, workCode) {
  const file = await resolveInside(root, bankFileName(workCode));
  try {
    await fs.lstat(file);
  } catch (e) {
    if (e.code === 'ENOENT') return null;
    throw e;
  }
  return readJsonFile(file);
}

/** Questions de la banque d'une œuvre ; liste vide tant qu'elle n'en a pas. */
export async function readBankQuestions(root, workCode) {
  const file = await resolveInside(root, bankFileName(workCode));
  try {
    return (await readJsonFile(file)).questions ?? [];
  } catch (e) {
    if (e.exitCode === 4) return [];
    throw e;
  }
}

/** Réserve le nom : la création exclusive échoue si le fichier existe, sans délai entre contrôle et création. */
async function reserve(target) {
  try {
    await (await fs.open(target, 'wx')).close();
  } catch (e) {
    if (e.code === 'EEXIST')
      throw new CliError(`Le fichier existe déjà : ${target} (utilisez --force)`, 4);
    throw e;
  }
}

/**
 * Renomme en réessayant un instant : sous Windows, un antivirus ou l'indexation peut tenir le
 * fichier ouvert juste après son écriture (EPERM, EACCES, EBUSY). Moins d'une seconde en tout.
 */
async function renameRetrying(from, to, tries = 10) {
  for (let attempt = 1; ; attempt++) {
    try {
      return await fs.rename(from, to);
    } catch (e) {
      if (attempt >= tries || !['EPERM', 'EACCES', 'EBUSY'].includes(e.code)) throw e;
      await new Promise((resolve) => setTimeout(resolve, 20 * attempt));
    }
  }
}

/** Écrit un fichier sans jamais écraser (sauf --force), de façon atomique (R15). */
export async function writeNewFile(dir, name, content, { force = false } = {}) {
  await fs.mkdir(dir, { recursive: true });
  const target = await resolveInside(dir, name);
  if (!force) await reserve(target);
  const tmp = `${target}.${process.pid}.tmp`;
  try {
    await fs.writeFile(tmp, content, { mode: 0o644 });
    await renameRetrying(tmp, target);
  } catch (e) {
    await fs.rm(tmp, { force: true });
    if (!force) await fs.rm(target, { force: true });
    throw e;
  }
  return target;
}

/** Supprime un fichier de l'espace de travail ; son absence n'est pas une erreur. */
export async function removeFile(root, name) {
  await fs.rm(await resolveInside(root, name), { force: true });
}

// ------------------------------------------------------------------------------- écriture de la taxonomie

const TAXONOMY_FILE = 'taxonomy.json';
const LOCK_FILE = '.quizy.lock';

/** Exécute `action` sous verrou : deux commandes n'écrivent jamais en même temps (R15). */
export async function withLock(root, action) {
  let lock;
  try {
    lock = await resolveInside(root, LOCK_FILE);
    const owner = `processus ${process.pid}, ${new Date().toISOString()}\n`;
    await fs.writeFile(lock, owner, { flag: 'wx' });
  } catch (e) {
    if (e.code === 'ENOENT')
      throw new CliError(`Espace de travail introuvable : ${root}. Créez-le avec : qz init`, 4);
    if (e.code !== 'EEXIST') throw e;
    throw new CliError(
      `Une autre commande écrit dans cet espace de travail (verrou ${lock}). Réessayez ; si aucune commande n'est en cours, supprimez ce fichier.`,
      4,
    );
  }
  try {
    return await action();
  } finally {
    await fs.rm(lock, { force: true });
  }
}

function assertValid(taxonomy, title) {
  const { ok, errors, total } = validateTaxonomy(taxonomy, { allowUnusableExams: true });
  if (ok) return;
  const lines = errors.map((e) => `  - ${e.where} · ${e.field} : ${e.message}`);
  if (total > errors.length) lines.push(`  … et ${total - errors.length} autre(s).`);
  throw new CliError(`${title} :\n${lines.join('\n')}`, 2);
}

/** Lit taxonomy.json et refuse de travailler sur un fichier absent ou déjà invalide. */
export async function readTaxonomy(root) {
  let taxonomy;
  try {
    taxonomy = await readJsonFile(await resolveInside(root, TAXONOMY_FILE));
  } catch (e) {
    if (e.code !== 'ENOENT' && e.exitCode !== 4) throw e;
    throw new CliError(`Aucun taxonomy.json lisible dans ${root}. Créez-le avec : qz init`, 4);
  }
  assertValid(taxonomy, 'taxonomy.json est invalide, corrigez-le avant de continuer');
  return taxonomy;
}

/** Écrit taxonomy.json, daté, au même format que les autres fichiers (diffs Git lisibles). */
export function writeTaxonomy(root, taxonomy, { force = true } = {}) {
  const dated = { ...taxonomy, updated_at: new Date().toISOString() };
  return writeNewFile(root, TAXONOMY_FILE, `${JSON.stringify(dated, null, 2)}\n`, { force });
}

/** Une œuvre ajoutée peut déjà avoir sa banque sur le disque : ses nombres en viennent. */
async function countNewWorks(root, before, after) {
  const known = new Set(before.works.map((w) => w.code));
  const works = await Promise.all(
    after.works.map(async (work) =>
      known.has(work.code) ? work : withCounts(work, await readBankQuestions(root, work.code)),
    ),
  );
  return { ...after, works };
}

/** Texte d'une banque, refusé s'il dépasse la taille que le site et la CLI acceptent de lire (RG-21). */
function bankText(bank) {
  const text = `${JSON.stringify(bank, null, 2)}\n`;
  const bytes = Buffer.byteLength(text);
  if (bytes > LIMITS.maxFileBytes) throw tooBig(bytes);
  return text;
}

/** Vrai si une banque à écrire retire ou remplace quelque chose dans celle du disque. */
async function losesQuestions(root, banks) {
  for (const [code, bank] of Object.entries(banks))
    if (losesData(await readBank(root, code), bank)) return true;
  return false;
}

/**
 * Modifie taxonomy.json : lecture, `edit(taxonomy)`, contrôle, écriture atomique, sous verrou.
 * `edit` rend `{ taxonomy, ...résultat }` sans toucher à l'original. Les banques des œuvres
 * retirées sont supprimées après l'écriture. `banks` (`{ code: banque }`) donne les banques à écrire,
 * avant la taxonomie qui porte leurs nombres. `dryRun` s'arrête avant d'écrire.
 * Si la modification retire ou remplace quelque chose, tout est sauvegardé avant (R15) ; `reason`
 * décrit la commande et `onBackup` reçoit le numéro de la sauvegarde.
 */
export async function editTaxonomy(
  root,
  edit,
  { dryRun = false, reason = 'modification', onBackup } = {},
) {
  const apply = async () => {
    const before = await readTaxonomy(root);
    const { taxonomy: edited, banks = {}, ...result } = await edit(before);
    assertValid(edited, 'Modification refusée');
    const files = Object.entries(banks).map(([code, bank]) => [code, bankText(bank)]);
    if (dryRun) return result;
    if (losesData(before, edited) || (await losesQuestions(root, banks))) {
      const id = await saveBackup(root, reason);
      onBackup?.(id);
    }
    for (const [code, text] of files)
      await writeNewFile(root, bankFileName(code), text, { force: true });
    if (JSON.stringify(edited) === JSON.stringify(before)) return result;
    const after = await countNewWorks(root, before, edited);
    await writeTaxonomy(root, after);
    const kept = new Set(after.works.map((w) => w.code));
    for (const { code } of before.works.filter((w) => !kept.has(w.code)))
      await removeFile(root, bankFileName(code));
    return result;
  };
  return dryRun ? apply() : withLock(root, apply);
}
