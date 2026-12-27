import { mkdtempSync, rmSync } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { PassThrough, Readable } from 'node:stream';
import { afterAll } from 'vitest';
import { main } from '../../cli/main.js';

// Les sauvegardes des tests ne vont jamais dans le dossier personnel.
const backups = mkdtempSync(path.join(os.tmpdir(), 'quizy-sauvegardes-'));
process.env.QUIZY_BACKUP_DIR = backups;
afterAll(() => rmSync(backups, { recursive: true, force: true }));

/** Lance une commande de la CLI sans processus. `input` : lignes tapées au clavier. */
export async function run(args, input = []) {
  const stdout = new PassThrough();
  const stderr = new PassThrough();
  let out = '';
  let err = '';
  stdout.on('data', (d) => {
    out += d;
  });
  stderr.on('data', (d) => {
    err += d;
  });
  const stdin = Readable.from(input.map((l) => `${l}\n`));
  const code = await main(args, { stdin, stdout, stderr });
  return { code, out, err };
}
