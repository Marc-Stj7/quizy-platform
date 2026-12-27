import { PassThrough, Readable } from 'node:stream';
import { main } from '../../cli/main.js';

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
