// Sauvegardes de l'espace de travail, faites avant toute perte de données (R15, DAT §5.2).
// Elles vont dans le dossier personnel : `public/banks` est publié avec le site.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { fileTimestamp } from '../src/domain/time.js';
import { CliError, UsageError } from './errors.js';
import { resolveInside } from './paths.js';
import { renameRetrying } from './rename.js';

export const MAX_BACKUPS = 30;
const ID_RE = /^\d{8}-\d{6}-\d{3}$/;
const INFO_FILE = 'sauvegarde.json';
const isContent = (name) => name === 'taxonomy.json' || name.endsWith('.questions.json');

/** Dossier de toutes les sauvegardes. */
export const backupHome = (env = process.env) =>
  path.resolve(env.QUIZY_BACKUP_DIR || path.join(os.homedir(), '.quizy', 'sauvegardes'));

/** Sauvegardes d'un espace de travail : son nom, et une empreinte de son chemin complet. */
async function folderOf(root) {
  const real = await fs.realpath(root).catch(() => path.resolve(root));
  const hash = createHash('sha256').update(real).digest('hex').slice(0, 12);
  return path.join(backupHome(), `${path.basename(real)}-${hash}`);
}

/** Taxonomie et banques d'un dossier. Les liens symboliques sont ignorés (PB-07). */
export async function contentFiles(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  return entries.filter((e) => e.isFile() && isContent(e.name)).map((e) => e.name);
}

/** Numéros des sauvegardes, de la plus récente à la plus ancienne. */
async function idsIn(folder) {
  try {
    return (await fs.readdir(folder))
      .filter((name) => ID_RE.test(name))
      .sort()
      .reverse();
  } catch (e) {
    if (e.code === 'ENOENT') return [];
    throw e;
  }
}

function nextId(taken) {
  for (let now = Date.now(); ; now++) {
    const id = `${fileTimestamp(now)}-${String(now % 1000).padStart(3, '0')}`;
    if (!taken.includes(id)) return id;
  }
}

/**
 * Copie la taxonomie et toutes les banques, octet par octet, et rend le numéro de la sauvegarde.
 * Une copie incomplète ne porte jamais de numéro. Si elle échoue, l'appelant ne doit rien modifier.
 */
export async function saveBackup(root, reason) {
  let tmp;
  try {
    const folder = await folderOf(root);
    await fs.mkdir(folder, { recursive: true, mode: 0o700 });
    const ids = await idsIn(folder);
    const id = nextId(ids);
    tmp = await resolveInside(folder, `${id}.tmp`);
    await fs.mkdir(tmp, { mode: 0o700 });
    for (const name of await contentFiles(root))
      await fs.copyFile(await resolveInside(root, name), await resolveInside(tmp, name));
    const info = { created_at: new Date().toISOString(), reason, workspace: path.resolve(root) };
    await fs.writeFile(await resolveInside(tmp, INFO_FILE), `${JSON.stringify(info, null, 2)}\n`);
    await renameRetrying(tmp, await resolveInside(folder, id));
    for (const old of ids.slice(MAX_BACKUPS - 1))
      await fs.rm(await resolveInside(folder, old), { recursive: true, force: true });
    return id;
  } catch (e) {
    if (tmp) await fs.rm(tmp, { recursive: true, force: true });
    throw new CliError(`Sauvegarde impossible, rien n'a été modifié : ${e.message}`, 4);
  }
}

export async function listBackups(root) {
  const folder = await folderOf(root);
  return Promise.all(
    (await idsIn(folder)).map(async (id) => {
      const text = await fs.readFile(path.join(folder, id, INFO_FILE), 'utf8').catch(() => '{}');
      let info = {};
      try {
        info = JSON.parse(text);
      } catch {
        // Fiche abîmée : la sauvegarde reste utilisable, sans sa raison.
      }
      return { id, created_at: info.created_at ?? null, reason: info.reason ?? null };
    }),
  );
}

/** Dossier d'une sauvegarde existante. Le numéro est contrôlé avant de servir de chemin. */
export async function backupDir(root, id) {
  if (!ID_RE.test(id))
    throw UsageError(`Numéro de sauvegarde invalide : « ${id} ». Liste : qz backup list`);
  const folder = await folderOf(root);
  if (!(await idsIn(folder)).includes(id))
    throw new CliError(`Sauvegarde inconnue : « ${id} ». Liste : qz backup list`, 3);
  return resolveInside(folder, id);
}
