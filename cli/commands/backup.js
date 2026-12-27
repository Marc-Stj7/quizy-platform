// qz backup list|restore : revenir en arrière après une suppression ou un remplacement (R15).
import fs from 'node:fs/promises';
import path from 'node:path';
import { backupDir, contentFiles, listBackups, saveBackup } from '../backup.js';
import {
  readTaxonomy,
  removeFile,
  resolveWorkspace,
  withLock,
  writeNewFile,
} from '../workspace.js';
import { required } from './options.js';
import { confirm, done } from './structure.js';

export async function backupList({ values, out }) {
  const backups = await listBackups(resolveWorkspace(values.workspace));
  if (values.json) out.line(JSON.stringify(backups, null, 2));
  else if (!backups.length) out.line('Aucune sauvegarde pour cet espace de travail.');
  else for (const { id, reason } of backups) out.text(`${id}  avant : ${reason ?? '?'}`);
  return 0;
}

/** Remet la taxonomie et toutes les banques comme dans la sauvegarde. L'état actuel est sauvegardé avant. */
export async function backupRestore(ctx) {
  const { values, out, saving } = ctx;
  const root = resolveWorkspace(values.workspace);
  const id = required(values, 'code');
  const dir = await backupDir(root, id);
  await readTaxonomy(dir); // une sauvegarde abîmée est refusée avant toute écriture
  if (!values.quiet && !values.json)
    out.text(`La taxonomie et toutes les banques de ${root} vont revenir à la sauvegarde ${id}.`);
  await confirm(ctx, id, 'Restauration');

  await fs.mkdir(root, { recursive: true });
  await withLock(root, async () => {
    const names = await contentFiles(dir);
    const contents = await Promise.all(names.map((name) => fs.readFile(path.join(dir, name))));
    const current = await contentFiles(root);
    if (current.length) saving.onBackup(await saveBackup(root, saving.reason));
    for (const [i, name] of names.entries())
      await writeNewFile(root, name, contents[i], { force: true });
    for (const name of current.filter((n) => !names.includes(n))) await removeFile(root, name);
  });
  return done(ctx, `Restauration : ${id}`, { restored: id });
}
