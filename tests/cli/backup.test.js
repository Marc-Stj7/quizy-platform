// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { MAX_BACKUPS, backupHome, listBackups, saveBackup } from '../../cli/backup.js';
import { file, q } from '../helpers.js';
import { run } from './run.js';

let dir;
let ws;
let store;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'quizy-backup-'));
  ws = path.join(dir, 'banks');
  store = path.join(dir, 'sauvegardes');
  vi.stubEnv('QUIZY_BACKUP_DIR', store);
});
afterEach(async () => {
  vi.unstubAllEnvs();
  await fs.rm(dir, { recursive: true, force: true });
});

const qz = (text, more = [], input = []) =>
  run([...text.split(' '), ...more, '--workspace', ws, '--no-color'], input);
const read = (name) => fs.readFile(path.join(ws, name), 'utf8');
const files = async () => (await fs.readdir(ws)).sort();
const BANK = 'doc-312.questions.json';

/** Une œuvre avec une question, un examen utilisable et son examen blanc. */
async function space() {
  await qz('init');
  await qz('domain create --code DEV --name Dev');
  await qz('course create --domain DEV --code PY101 --name Python');
  await qz('work create --course PY101 --code DOC-312 --name Doc');
  await qz('section create --work DOC-312 --code ASY --name Asynchrone');
  const bank = {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_fr: 'Doc',
    questions: [q({ id: 'P-1', section_code: 'ASY' })],
  };
  await fs.writeFile(path.join(ws, BANK), JSON.stringify(bank));
  await qz(
    'exam create --course PY101 --code EX --name Examen --questions 10 --duration 20 --source-works DOC-312',
  );
  await qz('exam blueprint set --exam EX --group G1 --weight 100 --name Tout --sections DOC-312');
  await qz('simu-exam create --exam EX --code BLANC --name Blanc');
}

describe('sauvegarde automatique avant une perte (R15)', () => {
  beforeEach(space);

  it("ne sauvegarde pas quand rien n'est perdu", async () => {
    expect(await listBackups(ws)).toEqual([]);
    await qz('domain create --code NET --name Réseau');
    expect(await listBackups(ws)).toEqual([]);
  });

  it('une œuvre supprimée revient à l’identique, banque comprise', async () => {
    await qz('exam delete --code EX --force --yes');
    const before = [await read('taxonomy.json'), await read(BANK)];
    const removed = await qz('work delete --code DOC-312 --force --yes');
    expect(removed.code).toBe(0);
    expect(await files()).toEqual(['taxonomy.json']);

    const [{ id }] = await listBackups(ws);
    expect(removed.out).toContain(`qz backup restore --code ${id}`);
    expect((await qz(`backup restore --code ${id} --yes`)).code).toBe(0);
    expect([await read('taxonomy.json'), await read(BANK)]).toEqual(before);
  });

  it.each([
    ['simu-exam delete --code BLANC --yes'],
    ['exam delete --code EX --force --yes'],
    ['exam blueprint remove --exam EX --group G1'],
    ['exam blueprint set --exam EX --group G1 --weight 50'],
    ['domain rename --code DEV --name Autre'],
  ])('« %s » se défait', async (command) => {
    const before = await read('taxonomy.json');
    const r = await qz(command);
    expect(await read('taxonomy.json')).not.toBe(before);
    const [{ id }] = await listBackups(ws);
    expect(r.out).toContain(id);
    await qz(`backup restore --code ${id} --yes`);
    expect(await read('taxonomy.json')).toBe(before);
  });

  it('un mot-clé retiré et une section supprimée se défont', async () => {
    await qz('keywords add --target work:DOC-312 --tags asyncio');
    await qz('section create --work DOC-312 --code VIDE --name Vide');
    for (const command of [
      'keywords remove --target work:DOC-312 --tags asyncio',
      'section delete --work DOC-312 --code VIDE',
    ]) {
      const before = await read('taxonomy.json');
      expect((await qz(command)).code).toBe(0);
      const [{ id }] = await listBackups(ws);
      await qz(`backup restore --code ${id} --yes`);
      expect(await read('taxonomy.json')).toBe(before);
    }
  });

  it('des questions remplacées à l’import se retrouvent', async () => {
    const source = path.join(dir, 'nouveau.json');
    const imported = (question) =>
      fs.writeFile(
        source,
        JSON.stringify(file([q({ id: 'P-1', section_code: 'ASY', ...question })])),
      );
    await imported({ question_fr: 'Autre texte ?' });
    const before = [await read('taxonomy.json'), await read(BANK)];
    const r = await qz('import', [source, '--work', 'DOC-312', '--on-duplicate', 'replace']);
    expect(r.code).toBe(0);
    expect(await read(BANK)).toContain('Autre texte ?');
    const [{ id }] = await listBackups(ws);
    expect(r.out).toContain(id);
    await qz(`backup restore --code ${id} --yes`);
    expect([await read('taxonomy.json'), await read(BANK)]).toEqual(before);
  });

  it('un import qui ne fait qu’ajouter ne sauvegarde pas', async () => {
    const source = path.join(dir, 'ajout.json');
    await fs.writeFile(source, JSON.stringify(file([q({ id: 'P-2', section_code: 'ASY' })])));
    expect((await qz('import', [source, '--work', 'DOC-312'])).code).toBe(0);
    expect(await listBackups(ws)).toEqual([]);
  });

  it('ne supprime rien si la sauvegarde est impossible', async () => {
    await fs.writeFile(store, 'pas un dossier');
    const before = await read('taxonomy.json');
    const r = await qz('course delete --code PY101 --force --yes');
    expect(r.code).toBe(4);
    expect(r.err).toMatch(/Sauvegarde impossible, rien n'a été modifié/);
    expect(await read('taxonomy.json')).toBe(before);
    expect(await files()).toEqual([BANK, 'taxonomy.json']);
  });

  it(`garde les ${MAX_BACKUPS} plus récentes`, async () => {
    const first = await saveBackup(ws, 'première');
    for (let i = 0; i < MAX_BACKUPS; i++) await saveBackup(ws, `n° ${i}`);
    const ids = (await listBackups(ws)).map((b) => b.id);
    expect(ids).toHaveLength(MAX_BACKUPS);
    expect(ids).not.toContain(first);
  });

  it('réessaie quand Windows tient le dossier ouvert un instant', async () => {
    const rename = fs.rename.bind(fs);
    const busy = Object.assign(new Error('occupé'), { code: 'EPERM' });
    const spy = vi.spyOn(fs, 'rename').mockRejectedValueOnce(busy).mockImplementation(rename);
    try {
      const id = await saveBackup(ws, 'essai');
      expect((await listBackups(ws)).map((b) => b.id)).toEqual([id]);
      expect(spy).toHaveBeenCalledTimes(2);
    } finally {
      spy.mockRestore();
    }
  });

  it('va par défaut dans le dossier personnel, jamais dans le dossier publié', () => {
    expect(backupHome({})).toBe(path.join(os.homedir(), '.quizy', 'sauvegardes'));
  });
});

describe('qz backup', () => {
  beforeEach(space);

  it('list donne le numéro et la raison', async () => {
    expect((await qz('backup list')).out).toMatch(/Aucune sauvegarde/);
    await qz('simu-exam delete --code BLANC --yes');
    const [{ id }] = await listBackups(ws);
    const r = await qz('backup list');
    expect(r.out).toContain(id);
    expect(r.out).toContain('simu-exam delete');
    expect(JSON.parse((await qz('backup list --json')).out)).toMatchObject([{ id }]);
  });

  it('restore demande de retaper le numéro, et se défait aussi', async () => {
    await qz('simu-exam delete --code BLANC --yes');
    const without = await read('taxonomy.json');
    const [{ id }] = await listBackups(ws);
    const no = await qz(`backup restore --code ${id}`);
    expect(no.code).toBe(1);
    expect(no.err).toMatch(/Restauration annulée/);
    expect(await read('taxonomy.json')).toBe(without);

    expect((await qz(`backup restore --code ${id}`, [], [id])).code).toBe(0);
    const [undo] = await listBackups(ws);
    expect(undo.id).not.toBe(id);
    await qz(`backup restore --code ${undo.id} --yes`);
    expect(await read('taxonomy.json')).toBe(without);
  });

  it('répare une taxonomie abîmée', async () => {
    const id = await saveBackup(ws, 'essai');
    const before = await read('taxonomy.json');
    await fs.writeFile(path.join(ws, 'taxonomy.json'), '{ cassé');
    expect((await qz(`backup restore --code ${id} --yes`)).code).toBe(0);
    expect(await read('taxonomy.json')).toBe(before);
  });

  it('refuse un numéro inconnu ou un chemin', async () => {
    expect((await qz('backup restore --code 20200101-000000-000 --yes')).code).toBe(3);
    const r = await qz('backup restore --code ../../ailleurs --yes');
    expect(r.code).toBe(1);
    expect(r.err).toMatch(/Numéro de sauvegarde invalide/);
  });

  it('refuse une sauvegarde abîmée sans toucher à l’espace de travail', async () => {
    const id = await saveBackup(ws, 'essai');
    const before = await read('taxonomy.json');
    const [folder] = await fs.readdir(store);
    await fs.writeFile(path.join(store, folder, id, 'taxonomy.json'), '{}');
    expect((await qz(`backup restore --code ${id} --yes`)).code).toBe(2);
    expect(await read('taxonomy.json')).toBe(before);
  });
});
