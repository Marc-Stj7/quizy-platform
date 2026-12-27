// Contrôle des chemins, partagé par l'espace de travail et ses sauvegardes (PB-07).
import fs from 'node:fs/promises';
import path from 'node:path';
import { CliError, UsageError } from './errors.js';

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
