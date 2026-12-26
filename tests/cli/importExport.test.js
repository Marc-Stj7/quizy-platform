// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { withLock } from '../../cli/workspace.js';
import { clearBankCache } from '../../src/services/bankService.js';
import { loadCategory, loadSources } from '../../src/services/questionService.js';
import { ROOT, file, q } from '../helpers.js';
import { run } from './run.js';

let dir;
let ws;
beforeEach(async () => {
  dir = await fs.mkdtemp(path.join(os.tmpdir(), 'quizy-import-'));
  ws = path.join(dir, 'espace');
  await pythonSpace();
});
afterEach(() => fs.rm(dir, { recursive: true, force: true }));

const qz = (text, more = []) =>
  run([...text.split(' '), ...more, '--workspace', ws, '--no-color'], []);
const readJson = async (name) => JSON.parse(await fs.readFile(path.join(ws, name), 'utf8'));
const taxonomy = () => readJson('taxonomy.json');
const BANK = 'doc-312.questions.json';
const bankIds = async (name = BANK) => (await readJson(name)).questions.map((x) => x.id);
const PYTHON_CSV = path.join(ROOT, 'examples/python-doc-312.csv');

/** Structure du cahier des charges (CLI §9.1), sans question. */
async function pythonSpace() {
  await qz('init');
  await qz('domain create --code DEV', ['--name', 'Développement logiciel']);
  await qz('course create --domain DEV --code PY101', ['--name', 'Python avancé']);
  await qz('work create --course PY101 --code DOC-312', ['--name', 'Documentation 3.12']);
  await qz('section create --work DOC-312 --code ASY', ['--name', 'Asynchrone']);
  await qz('keywords add --target work:DOC-312 --tags asyncio,decorator,generator,metaclass');
}

/** Écrit un fichier à importer et rend son chemin. */
async function source(name, content) {
  const target = path.join(dir, name);
  await fs.writeFile(target, typeof content === 'string' ? content : JSON.stringify(content));
  return target;
}
const py = (id, over = {}) => q({ id, section_code: 'ASY', keywords: ['asyncio'], ...over });
const importFile = async (content, options = [], name = 'q.json') =>
  qz('import', [await source(name, content), '--work', 'DOC-312', ...options]);

describe('qz import (EF-44, UC-29)', () => {
  it('importe le CSV du cahier des charges et met les nombres à jour', async () => {
    const result = await qz('import', [PYTHON_CSV, '--work', 'DOC-312']);
    expect(result.err).toBe('');
    expect(result.code).toBe(0);
    const bank = await readJson(BANK);
    expect(bank).toMatchObject({
      format: 'react-quiz/questions',
      schema_version: '2.0',
      title_fr: 'Documentation 3.12',
      taxonomy: { domain_code: 'DEV', course_code: 'PY101', work_code: 'DOC-312' },
    });
    expect((await taxonomy()).works[0].question_count).toBe(bank.questions.length);
    expect(result.out).toContain(`DOC-312 : ${bank.questions.length} ajoutées`);
    expect((await qz('validate --all')).code).toBe(0);
  });

  it('compte les questions par section, et complète une banque sans toucher à l’existant', async () => {
    await importFile(file([py('PY-1')]));
    const before = await readJson(BANK);
    await fs.writeFile(
      path.join(ws, BANK),
      JSON.stringify({ ...before, profiles: [{ code: 'p' }] }),
    );
    expect((await importFile(file([py('PY-2', { section_code: null })]))).code).toBe(0);
    const after = await readJson(BANK);
    expect(after.profiles).toEqual([{ code: 'p' }]);
    expect(after.questions[0]).toEqual(before.questions[0]);
    const [work] = (await taxonomy()).works;
    expect(work.question_count).toBe(2);
    expect(work.sections[0].question_count).toBe(1);
  });

  it('accepte les fichiers v1, JSON et CSV', async () => {
    const json = await qz('import', [
      path.join(ROOT, 'examples/quiz-exemple.json'),
      '--work',
      'DOC-312',
    ]);
    expect(json.code).toBe(0);
    expect(await bankIds()).toContain('chap3-01');
    await fs.rm(path.join(ws, BANK));
    const csv = await qz('import', [
      path.join(ROOT, 'examples/quiz-exemple.csv'),
      '--work',
      'DOC-312',
    ]);
    expect(csv.code).toBe(0);
    expect((await bankIds())[0]).toBe('import-001');
  });

  it('--dry-run donne le bilan sans rien écrire', async () => {
    const before = await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8');
    const result = await importFile(file([py('PY-1')]), ['--dry-run', '--json']);
    expect(JSON.parse(result.out)).toEqual({
      dry_run: true,
      works: [{ work_code: 'DOC-312', added: 1, replaced: 0, skipped: 0, question_count: 1 }],
    });
    expect(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8')).toBe(before);
    expect(await fs.readdir(ws)).toEqual(['taxonomy.json']);
  });

  it('refuse les doublons par défaut, les ignore avec skip, les remplace avec replace', async () => {
    await importFile(file([py('PY-1', { question_fr: 'Ancien ?' })]));
    const next = file([py('PY-1', { question_fr: 'Nouveau ?' }), py('PY-2')]);
    const refused = await importFile(next);
    expect(refused.code).toBe(2);
    expect(refused.err).toContain('PY-1');
    expect(refused.err).toContain('--on-duplicate skip');
    expect(await bankIds()).toEqual(['PY-1']);

    expect((await importFile(next, ['--on-duplicate', 'skip'])).code).toBe(0);
    expect((await readJson(BANK)).questions[0].question_fr).toBe('Ancien ?');
    expect(await bankIds()).toEqual(['PY-1', 'PY-2']);

    // Mêmes nombres, contenu différent : la banque doit quand même être écrite.
    expect((await importFile(next, ['--on-duplicate', 'replace'])).out).toContain('2 remplacées');
    expect((await readJson(BANK)).questions[0].question_fr).toBe('Nouveau ?');
    expect((await importFile(next, ['--on-duplicate', 'autre'])).code).toBe(1);
  });

  it('refuse tout le fichier pour une seule question invalide (RG-23)', async () => {
    const result = await importFile(file([py('PY-1'), py('PY-2', { section_code: 'XXX' })]));
    expect(result.code).toBe(2);
    expect(result.err).toContain('Question 2 (PY-2)');
    expect(result.err).toContain('qz section create --work DOC-312 --code XXX');
    expect(await fs.readdir(ws)).toEqual(['taxonomy.json']);
    const keyword = await importFile(file([py('PY-1', { keywords: ['inconnu'] })]));
    expect(keyword.err).toContain('RG-33');
  });

  it('refuse une œuvre absente (3), non précisée ou contredite par le fichier (1)', async () => {
    const plain = await source('a.json', file([py('PY-1')]));
    const unknown = await qz('import', [plain, '--work', 'AUTRE']);
    expect(unknown.code).toBe(3);
    expect(unknown.err).toContain('qz work create');
    expect((await qz('import', [plain])).err).toContain('--work');
    const other = await source('b.json', file([py('PY-1')], { taxonomy: { work_code: 'AUTRE' } }));
    const conflict = await qz('import', [other, '--work', 'DOC-312']);
    expect(conflict.code).toBe(1);
    expect(conflict.err).toContain('AUTRE');
    expect((await qz('import')).code).toBe(1);
    expect((await importFile('x', [], 'q.txt')).code).toBe(1);
    expect((await importFile(await taxonomy())).err).toContain('qz taxonomy import');
  });

  it('range un CSV de plusieurs œuvres dans la bonne banque, ou n’écrit rien', async () => {
    await qz('work create --course PY101 --code W-2 --name Deux');
    const row = (id, work, level = 'facile') => `${id};${work};${level};Q ?;a;b;c;d;A`;
    const header =
      'id;work_code;difficulty;question_fr;option_a_fr;option_b_fr;option_c_fr;option_d_fr;correct';
    const bad = [header, row('A-1', 'DOC-312'), row('B-1', 'W-2', 'dur')].join('\n');
    const refused = await qz('import', [await source('m.csv', bad)]);
    expect(refused.code).toBe(2);
    expect(refused.err).toContain('Ligne 3 (B-1)');
    expect(await fs.readdir(ws)).toEqual(['taxonomy.json']);

    const good = [header, row('A-1', 'DOC-312'), row('B-1', 'W-2')].join('\n');
    expect((await qz('import', [await source('m.csv', good)])).code).toBe(0);
    expect(await bankIds()).toEqual(['A-1']);
    expect(await bankIds('w-2.questions.json')).toEqual(['B-1']);
    expect((await taxonomy()).works.map((w) => w.question_count)).toEqual([1, 1]);
    const partial = [header, row('A-2', 'DOC-312'), row('B-2', '')].join('\n');
    expect((await qz('import', [await source('m.csv', partial)])).code).toBe(1);
  });

  it('n’écrase jamais une banque illisible, invalide ou verrouillée', async () => {
    const target = path.join(ws, BANK);
    for (const content of ['{cassé', JSON.stringify(file([py('PY-1', { difficulty: 'dur' })]))]) {
      await fs.writeFile(target, content);
      const result = await importFile(file([py('PY-9')]));
      expect(result.code).toBe(2);
      expect(await fs.readFile(target, 'utf8')).toBe(content);
    }
    await fs.rm(target);
    await fs.mkdir(target);
    expect((await importFile(file([py('PY-9')]))).code).toBe(4);
    expect((await fs.stat(target)).isDirectory()).toBe(true);
    await fs.rmdir(target);
    await withLock(ws, async () => {
      expect((await importFile(file([py('PY-9')]))).code).toBe(4);
    });
  });

  it('refuse une banque qui dépasserait 1 000 questions ou 2 Mo (RG-21)', async () => {
    const many = (prefix, n, over) =>
      file(Array.from({ length: n }, (_, i) => py(`${prefix}${i}`, over)));
    expect((await importFile(many('A', 600, { explanation_fr: 'y'.repeat(1000) }))).code).toBe(0);
    const count = await importFile(many('B', 401));
    expect(count.code).toBe(2);
    expect(count.err).toContain('1001 questions');
    const long = { context_fr: 'x'.repeat(2000), explanation_fr: 'y'.repeat(1000) };
    const size = await importFile(many('C', 390, long));
    expect(size.code).toBe(2);
    expect(size.err).toContain('2 Mo');
    expect(await bankIds()).toHaveLength(600);
  });
});

describe('qz export (EF-44)', () => {
  const out = () => path.join(dir, 'sortie');
  const exported = async () => {
    const names = (await fs.readdir(out())).sort();
    const contents = await Promise.all(
      names.map((name) => fs.readFile(path.join(out(), name), 'utf8')),
    );
    return { names, contents };
  };
  const exportQuestions = (options) => qz(`export questions ${options}`, ['--out', out()]);

  beforeEach(() =>
    importFile(
      file([
        py('PY-1'),
        py('PY-2', { section_code: null, keywords: ['generator'] }),
        py('PY-3', { keywords: [], options_fr: ['-sS', '=x', 'c', 'd'] }),
      ]),
    ),
  );

  it.each(['json', 'csv'])(
    'exporte en %s un fichier qui se réimporte à l’identique',
    async (format) => {
      const result = await exportQuestions(`--work DOC-312 --format ${format}`);
      expect(result.err).toBe('');
      expect(result.code).toBe(0);
      const { names } = await exported();
      expect(names).toHaveLength(1);
      expect(names[0]).toMatch(new RegExp(`^quiz-questions-doc-312-\\d{8}-\\d{6}\\.${format}$`));
      const before = (await readJson(BANK)).questions;
      const again = await qz('import', [path.join(out(), names[0]), '--on-duplicate', 'replace']);
      expect(again.out).toContain('3 remplacées');
      expect((await readJson(BANK)).questions).toEqual(before);
    },
  );

  it('filtre par sections et mots-clés, en JSON par défaut', async () => {
    await exportQuestions('--work DOC-312 --sections ASY --keywords asyncio,generator');
    const data = JSON.parse((await exported()).contents[0]);
    expect(data.questions.map((x) => x.id)).toEqual(['PY-1']);
    expect(data.exported_at).toMatch(/^\d{4}-\d\d-\d\dT.*Z$/);
    expect(data.taxonomy.work_code).toBe('DOC-312');
  });

  it('écrit la fiche Markdown', async () => {
    await exportQuestions('--work DOC-312 --format md');
    const { names, contents } = await exported();
    expect(names[0]).toMatch(/\.md$/);
    expect(contents[0]).toContain('## ASY — Asynchrone');
  });

  it('exporte les questions d’un examen, un fichier par œuvre', async () => {
    await qz('work create --course PY101 --code W-2 --name Deux');
    await qz('import', [
      await source('w2.json', file([q({ id: 'B-1', section_code: null })])),
      '--work',
      'W-2',
    ]);
    await qz(
      'exam create --course PY101 --code EX-1 --name Examen --questions 2 --duration 10 --source-works DOC-312,W-2',
    );
    await qz(
      'exam blueprint set --exam EX-1 --group G1 --name Un --weight 50 --sections DOC-312:ASY',
    );
    await qz('exam blueprint set --exam EX-1 --group G2 --name Deux --weight 50 --sections W-2');
    expect((await exportQuestions('--exam EX-1')).code).toBe(0);
    const { names, contents } = await exported();
    expect(names).toHaveLength(2);
    expect(contents.map((c) => JSON.parse(c).questions.map((x) => x.id))).toEqual([
      ['PY-1', 'PY-3'],
      ['B-1'],
    ]);
  });

  it('explique une demande impossible sans créer de fichier', async () => {
    expect((await exportQuestions('--format json')).code).toBe(1);
    expect((await exportQuestions('--work DOC-312 --exam EX')).code).toBe(1);
    expect((await exportQuestions('--exam EX --sections ASY')).code).toBe(1);
    expect((await exportQuestions('--work DOC-312 --format pdf')).code).toBe(1);
    expect((await exportQuestions('--work AUTRE')).code).toBe(3);
    expect((await exportQuestions('--exam AUTRE')).code).toBe(3);
    expect((await exportQuestions('--work DOC-312 --sections XXX')).code).toBe(3);
    const none = await exportQuestions('--work DOC-312 --keywords metaclass');
    expect(none.code).toBe(1);
    expect(none.err).toContain('Aucune question');
    await expect(fs.access(out())).rejects.toThrow();
  });

  it('export taxonomy équivaut à taxonomy export', async () => {
    expect((await qz('export taxonomy', ['--out', out()])).code).toBe(0);
    expect((await exported()).names[0]).toMatch(/^quiz-taxonomie-/);
  });
});

describe('recette R-04 : banque créée en CLI, lue par le site sans conversion', () => {
  it('apparaît sur l’accueil et ses questions se chargent', async () => {
    await qz('import', [PYTHON_CSV, '--work', 'DOC-312']);
    clearBankCache();
    const fetchFn = async (url) => {
      const text = await fs.readFile(path.join(ws, String(url).split('/banks/')[1]), 'utf8');
      return { ok: true, status: 200, json: async () => JSON.parse(text) };
    };
    const ids = await bankIds();
    expect(await loadSources(fetchFn)).toEqual([{ category: 'py101', count: ids.length }]);
    const questions = await loadCategory('py101', fetchFn);
    expect(questions.map((x) => x.id)).toEqual(ids);
    expect(questions[0].options).toHaveLength(4);
    clearBankCache();
  });
});
