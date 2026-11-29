// Espace de travail Quizy : taxonomy.json + une banque par œuvre (DAT §5.2).
// Chemins contrôlés (PB-07), taille des fichiers contrôlée AVANT lecture (R8).
import fs from 'node:fs/promises';
import path from 'node:path';
import { CODE_RE, LIMITS, bankFileName as deriveBankFileName } from '../src/domain/constants.js';

export class CliError extends Error {
  constructor(message, code = 1) { super(message); this.exitCode = code; }
}
export const UsageError = (m) => new CliError(m, 1);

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
  try { parentReal = await fs.realpath(path.dirname(target)); } catch { parentReal = path.dirname(target); }
  if (!inside(target) || !inside(parentReal)) throw UsageError(`Chemin hors de l'espace de travail refusé : ${relative}`);
  try {
    if ((await fs.lstat(target)).isSymbolicLink()) throw UsageError(`Lien symbolique refusé : ${relative}`);
  } catch (e) {
    if (e instanceof CliError) throw e;
    if (e.code !== 'ENOENT') throw e;
  }
  return target;
}

/** Lit un fichier texte en refusant ce qui dépasse la limite (2 Mo, RG-21). */
export async function readTextFile(file) {
  let stat;
  try { stat = await fs.stat(file); } catch { throw new CliError(`Fichier introuvable : ${file}`, 4); }
  if (!stat.isFile()) throw new CliError(`Ce n'est pas un fichier : ${file}`, 4);
  if (stat.size > LIMITS.maxFileBytes) {
    throw new CliError(`Le fichier fait ${(stat.size / 1048576).toFixed(1).replace('.', ',')} Mo ; la limite est de 2 Mo.`, 2);
  }
  return fs.readFile(file, 'utf8');
}

export async function readJsonFile(file) {
  const text = await readTextFile(file);
  try { return JSON.parse(text); } catch (e) { throw new CliError(`JSON invalide dans ${file} : ${e.message}`, 2); }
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
      if (e.exitCode === 4) banks[work.code] = null; // banque absente : signalée par validate
      else throw e;
    }
  }
  return { root, taxonomy, banks, bankFiles };
}

/** Écrit un fichier sans jamais écraser (sauf --force), de façon atomique (R15). */
export async function writeNewFile(dir, name, content, { force = false } = {}) {
  await fs.mkdir(dir, { recursive: true });
  const target = await resolveInside(dir, name);
  if (!force) {
    try { await fs.access(target); throw new CliError(`Le fichier existe déjà : ${target} (utilisez --force)`, 4); } catch (e) { if (e instanceof CliError) throw e; }
  }
  const tmp = `${target}.${process.pid}.tmp`;
  await fs.writeFile(tmp, content, { mode: 0o644 });
  await fs.rename(tmp, target);
  return target;
}
