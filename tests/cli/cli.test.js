// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { bankFileName, readTextFile, resolveInside, writeNewFile } from '../../cli/workspace.js';
import { clean, mmss } from '../../cli/terminal.js';
import { ROOT, cehTaxonomy } from '../helpers.js';
import { run } from './run.js';

const WS = path.join(ROOT, 'public/banks');

let tmp;
beforeEach(async () => {
  tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'quizy-'));
});
afterEach(async () => {
  vi.restoreAllMocks();
  await fs.rm(tmp, { recursive: true, force: true });
});

/** Espace réduit à la banque CEH d'origine (95 questions), pour tester une banque trop petite. */
async function petitEspace() {
  const tax = JSON.parse(await fs.readFile(path.join(WS, 'taxonomy.json'), 'utf8'));
  tax.works = tax.works.filter((w) => w.code === 'CEH-312-50');
  for (const e of tax.exams) {
    e.source_works = ['CEH-312-50'];
    for (const g of e.blueprint)
      g.selectors = g.selectors.filter((x) => x.work_code === 'CEH-312-50');
  }
  await fs.writeFile(path.join(tmp, 'taxonomy.json'), JSON.stringify(tax));
  const banque = 'ceh-312-50.questions.json';
  await fs.copyFile(path.join(WS, banque), path.join(tmp, banque));
  return tmp;
}

describe('qz validate', () => {
  it("--all valide l'espace de travail livré (code 0)", async () => {
    const r = await run(['validate', '--all', '--workspace', WS, '--no-color']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Espace de travail valide/);
  });
  it('--all refuse un nombre de questions faux dans la taxonomie', async () => {
    const petit = await petitEspace();
    const file = path.join(petit, 'taxonomy.json');
    const tax = JSON.parse(await fs.readFile(file, 'utf8'));
    tax.works[0].question_count = 96;
    tax.works[0].sections[0].question_count = 7;
    await fs.writeFile(file, JSON.stringify(tax));
    const r = await run(['validate', '--all', '--workspace', petit, '--no-color']);
    expect(r.code).toBe(2);
    expect(r.out).toMatch(/Œuvre CEH-312-50 · question_count : vaut 96, mais la banque en a 95/);
    expect(r.out).toMatch(/section M01 · question_count : vaut 7, mais la banque en a 6/);
  });
  it('valide un CSV et un JSON', async () => {
    expect((await run(['validate', path.join(ROOT, 'examples/python-doc-312.csv')])).code).toBe(0);
    expect(
      (await run(['validate', path.join(ROOT, 'examples/ceh-312-50.taxonomy.json'), '--json'])).out,
    ).toMatch(/"ok": true/);
  });
  it('fichier invalide : code 2 et erreurs listées', async () => {
    const f = path.join(tmp, 'bad.json');
    await fs.writeFile(
      f,
      JSON.stringify({
        format: 'react-quiz/questions',
        schema_version: '2.0',
        title_fr: 'x',
        questions: [{ id: 'a' }],
      }),
    );
    const r = await run(['validate', f, '--no-color']);
    expect(r.code).toBe(2);
    expect(r.out).toMatch(/difficulty/);
  });
  it('JSON illisible : code 2 ; extension inconnue et fichier absent', async () => {
    const f = path.join(tmp, 'x.json');
    await fs.writeFile(f, '{');
    expect((await run(['validate', f])).code).toBe(2);
    expect((await run(['validate', path.join(tmp, 'a.txt')])).code).toBe(1);
    expect((await run(['validate', path.join(tmp, 'absent.json')])).code).toBe(4);
    expect((await run(['validate'])).code).toBe(1);
  });
  it('--all : banque absente et taxonomie invalide signalées (code 2)', async () => {
    const t = cehTaxonomy();
    t.exams[0].blueprint[0].weight_percent = 1;
    await fs.writeFile(path.join(tmp, 'taxonomy.json'), JSON.stringify(t));
    const r = await run(['validate', '--all', '--workspace', tmp, '--json']);
    expect(r.code).toBe(2);
    expect(r.out).toMatch(/banque absente/);
    expect(r.out).toMatch(/somme des poids/);
  });
});

describe('qz exam / taxonomy', () => {
  it('taxonomy show --tree', async () => {
    const r = await run(['taxonomy', 'show', '--tree', '--workspace', WS, '--no-color']);
    expect(r.out).toMatch(/CEH-312-50/);
    expect(r.out).toMatch(/M20/);
    expect(r.out).toMatch(/Examen blanc CEH-BLANC-60/);
    expect((await run(['taxonomy', 'show', '--json', '--workspace', WS])).out).toMatch(
      /react-quiz\/taxonomy/,
    );
  });
  it('exam list et show (RG-68)', async () => {
    expect((await run(['exam', 'list', '--workspace', WS])).out).toMatch(
      /CEH-V13 .* 125 questions/,
    );
    expect((await run(['exam', 'list', '--course', 'AUTRE', '--workspace', WS])).out).toMatch(
      /Aucun examen/,
    );
    const s = await run(['exam', 'show', '--code', 'CEH-V13', '--workspace', WS]);
    expect(s.out).toMatch(/allure ≈ 1 min 55/);
    expect(
      (await run(['exam', 'show', '--code', 'CEH-V13', '--json', '--workspace', WS])).out,
    ).toMatch(/"pace_seconds": 115/);
    expect((await run(['exam', 'show', '--code', 'NOPE', '--workspace', WS])).code).toBe(3);
    expect((await run(['exam', 'show', '--workspace', WS])).code).toBe(1);
  });
  it('exam blueprint show : couverture et réduction annoncée', async () => {
    const petit = await petitEspace();
    const r = await run([
      'exam',
      'blueprint',
      'show',
      '--exam',
      'CEH-V13',
      '--workspace',
      petit,
      '--no-color',
    ]);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/B8\s+Cloud\s+5 %\s+6\s+3\s+⚠ 50 %/);
    expect(r.out).toMatch(/réduit à 95 questions/);
    expect(
      JSON.parse(
        (
          await run([
            'exam',
            'blueprint',
            'show',
            '--exam',
            'CEH-V13',
            '--json',
            '--workspace',
            petit,
          ])
        ).out,
      ).available,
    ).toBe(95);
    expect((await run(['exam', 'blueprint', 'show', '--workspace', WS])).code).toBe(1);
  });
});

describe('qz simu-exam', () => {
  it('list et show', async () => {
    expect((await run(['simu-exam', 'list', '--workspace', WS])).out).toMatch(
      /CEH-BLANC-COMPLET\s+strict/,
    );
    expect((await run(['simu-exam', 'list', '--exam', 'AUTRE', '--workspace', WS])).out).toMatch(
      /Aucun/,
    );
    expect(
      (await run(['simu-exam', 'show', '--code', 'CEH-BLANC-60', '--workspace', WS])).out,
    ).toMatch(/tranches 20/);
    expect(
      (await run(['simu-exam', 'show', '--code', 'CEH-BLANC-60', '--json', '--workspace', WS])).out,
    ).toMatch(/"segmentSize": 20/);
    expect((await run(['simu-exam', 'show', '--code', 'X', '--workspace', WS])).code).toBe(3);
  });
  it('run --dry-run : tirage reproductible avec la même graine (RG-66)', async () => {
    const a = JSON.parse(
      (
        await run([
          'simu-exam',
          'run',
          '--code',
          'CEH-BLANC-60',
          '--seed',
          '42',
          '--dry-run',
          '--json',
          '--workspace',
          WS,
        ])
      ).out,
    );
    const b = JSON.parse(
      (
        await run([
          'simu-exam',
          'run',
          '--code',
          'CEH-BLANC-60',
          '--seed',
          '42',
          '--dry-run',
          '--json',
          '--workspace',
          WS,
        ])
      ).out,
    );
    expect(a.questions).toEqual(b.questions);
    expect(a.groups).toEqual({ B1: 4, B2: 10, B3: 9, B4: 15, B5: 8, B6: 3, B7: 5, B8: 3, B9: 3 });
    expect(a.duration_minutes).toBe(115);
    expect(a.bank_hash).toMatch(/^sha256:[0-9a-f]{12}$/);
    const complet = async (workspace) =>
      run([
        'simu-exam',
        'run',
        '--code',
        'CEH-BLANC-COMPLET',
        '--seed',
        '1',
        '--dry-run',
        '--workspace',
        workspace,
        '--no-color',
      ]);
    expect((await complet(WS)).out).toMatch(/125\/125 questions · 240 min/);
    const txt = await complet(await petitEspace());
    expect(txt.out).toMatch(/95\/125 questions · 182 min/);
    expect(txt.out).toMatch(/Banque : 95 questions disponibles pour 125/);
  });
  it('RG-64 : options refusées en strict, contrôle des valeurs', async () => {
    expect(
      (
        await run([
          'simu-exam',
          'run',
          '--code',
          'CEH-BLANC-COMPLET',
          '--questions',
          '5',
          '--workspace',
          WS,
        ])
      ).code,
    ).toBe(1);
    expect(
      (
        await run([
          'simu-exam',
          'run',
          '--code',
          'CEH-BLANC-60',
          '--questions',
          '0',
          '--workspace',
          WS,
        ])
      ).code,
    ).toBe(1);
    expect(
      (await run(['simu-exam', 'run', '--code', 'CEH-BLANC-60', '--seed', '-3', '--workspace', WS]))
        .code,
    ).toBe(1);
    expect((await run(['simu-exam', 'run', '--workspace', WS])).code).toBe(1);
  });
  it('run interactif : réponses, incertitude, marque, retour, langue, résultat JSON v2', async () => {
    const input = ['b', 'c?', '!', 'x', '<', '', 'l', 'd', 't', 'n'];
    const r = await run(
      [
        'simu-exam',
        'run',
        '--code',
        'CEH-BLANC-60',
        '--questions',
        '3',
        '--seed',
        '7',
        '--out',
        tmp,
        '--workspace',
        WS,
        '--no-color',
      ],
      input,
    );
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Saisie non reconnue/);
    expect(r.out).toMatch(/Résultat enregistré/);
    const [name] = await fs.readdir(tmp);
    expect(name).toMatch(/^quiz-resultats-\d{8}-\d{6}\.json$/);
    const data = JSON.parse(await fs.readFile(path.join(tmp, name), 'utf8'));
    const m = data.session_metadata;
    expect(m.exam).toMatchObject({
      exam_code: 'CEH-V13',
      simu_exam_code: 'CEH-BLANC-60',
      seed: 7,
      delivered_questions: 3,
      ended_by: 'submit',
    });
    expect(m.total_questions).toBe(3);
    expect(m.language_switches).toBe(1);
    expect(data.items.some((i) => i.dont_know_checked)).toBe(true);
    expect(data.items.some((i) => i.flagged)).toBe(true);
    for (const it of data.items)
      if (it.user_answer_index != null)
        expect(it.is_correct).toBe(it.user_answer_index === it.correct_answer_index);

    const rep = await run([
      'simu-exam',
      'report',
      '--exam',
      'CEH-V13',
      '--dir',
      tmp,
      '--workspace',
      WS,
      '--no-color',
    ]);
    expect(rep.out).toMatch(/DONNÉES INSUFFISANTES/);
    expect(
      JSON.parse(
        (
          await run([
            'simu-exam',
            'report',
            '--exam',
            'CEH-V13',
            '--dir',
            tmp,
            '--json',
            '--workspace',
            WS,
          ])
        ).out,
      ).sessions,
    ).toHaveLength(1);
    expect((await run(['simu-exam', 'report', '--workspace', WS])).code).toBe(1);
  });
  it('run en strict : pas de retour en arrière ni de bascule refusés à tort, fin sur entrée épuisée', async () => {
    const t = cehTaxonomy();
    t.exams[0].allow_back_navigation = false;
    t.exams[0].allow_flagging = false;
    t.simu_exams[0].question_count = 2;
    await fs.writeFile(path.join(tmp, 'taxonomy.json'), JSON.stringify(t));
    await fs.copyFile(
      path.join(WS, 'ceh-312-50.questions.json'),
      path.join(tmp, 'ceh-312-50.questions.json'),
    );
    const out = path.join(tmp, 'res');
    const r = await run(
      [
        'simu-exam',
        'run',
        '--code',
        'CEH-BLANC-COMPLET',
        '--seed',
        '3',
        '--out',
        out,
        '--workspace',
        tmp,
        '--no-color',
      ],
      ['a', '<', 'l', '!'],
    );
    expect(r.out).toMatch(/Retour arrière interdit/);
    expect(r.out).toMatch(/Bascule de langue indisponible/);
    expect(r.out).toMatch(/« À revoir » interdite/);
    expect(r.code).toBe(0);
  });
  it('correction immédiate en entraînement et pause entre tranches', async () => {
    const t = cehTaxonomy();
    Object.assign(t.simu_exams[1], { feedback_mode: 'immediate', segment_size: 10 });
    await fs.writeFile(path.join(tmp, 'taxonomy.json'), JSON.stringify(t));
    await fs.copyFile(
      path.join(WS, 'ceh-312-50.questions.json'),
      path.join(tmp, 'ceh-312-50.questions.json'),
    );
    const answers = [...Array(10).fill('a'), 'o', '', 'a', 't', 'o'];
    const r = await run(
      [
        'simu-exam',
        'run',
        '--code',
        'CEH-BLANC-60',
        '--questions',
        '12',
        '--seed',
        '4',
        '--out',
        path.join(tmp, 'res'),
        '--workspace',
        tmp,
        '--no-color',
      ],
      answers,
    );
    expect(r.out).toMatch(/Correct\.|Incorrect\. Bonne réponse/);
    expect(r.out).toMatch(/Tranche 1 terminée/);
    const [name] = await fs.readdir(path.join(tmp, 'res'));
    const data = JSON.parse(await fs.readFile(path.join(tmp, 'res', name), 'utf8'));
    expect(data.pauses).toHaveLength(1);
    expect(data.items.filter((i) => i.user_answer_index != null)).toHaveLength(11);
  });
});

describe('aiguillage et options', () => {
  it('aide, version, commandes prévues et inconnues', async () => {
    expect((await run(['--help'])).out).toMatch(/Quizy/);
    expect((await run([])).code).toBe(1);
    expect((await run(['--version'])).out).toMatch(/^\d+\.\d+\.\d+/);
    expect((await run(['results'])).err).toMatch(/pas encore livrée/);
    expect((await run(['banane'])).err).toMatch(/Commande inconnue/);
    expect((await run(['validate', '--option-inconnue'])).code).toBe(1);
  });
  it('le binaire se lance (alias qz)', () => {
    const out = execFileSync(
      process.execPath,
      [path.join(ROOT, 'cli/bin/quizy.js'), 'exam', 'list', '--workspace', WS],
      { encoding: 'utf8' },
    );
    expect(out).toMatch(/CEH-V13/);
  });
});

describe('espace de travail (PB-07)', () => {
  it.each(['../../.bashrc', '/etc/passwd', 'sous/../../dehors.json'])('refuse %s', async (p) => {
    await expect(resolveInside(tmp, p)).rejects.toThrow(/hors de l'espace de travail/);
  });
  it('refuse un lien symbolique', async () => {
    await fs.symlink('/etc/hosts', path.join(tmp, 'piege.questions.json'));
    await expect(resolveInside(tmp, 'piege.questions.json')).rejects.toThrow(/Lien symbolique/);
  });
  it("dérive le nom de banque d'un code validé", () => {
    expect(bankFileName('CEH-312-50')).toBe('ceh-312-50.questions.json');
    expect(() => bankFileName('../x')).toThrow(/invalide/);
  });
  it('refuse un fichier de plus de 2 Mo (RG-21) et un dossier', async () => {
    const big = path.join(tmp, 'big.json');
    await fs.writeFile(big, 'x'.repeat(2 * 1024 * 1024 + 1));
    await expect(readTextFile(big)).rejects.toThrow(/2 Mo/);
    await expect(readTextFile(tmp)).rejects.toThrow(/pas un fichier/);
  });
  it('applique la limite de 2 Mo au contenu lu, même si le fichier grossit après le contrôle (R8)', async () => {
    const file = path.join(tmp, 'grossit.json');
    await fs.writeFile(file, '{}');
    const thenGrow =
      (stat) =>
      async (...args) => {
        const result = await stat(...args);
        await fs.appendFile(file, 'x'.repeat(2 * 1024 * 1024));
        return result;
      };
    const { stat, open } = fs;
    vi.spyOn(fs, 'stat').mockImplementation(thenGrow(stat));
    vi.spyOn(fs, 'open').mockImplementation(async (...args) => {
      const handle = await open(...args);
      handle.stat = thenGrow(handle.stat.bind(handle));
      return handle;
    });
    await expect(readTextFile(file)).rejects.toThrow(/2 Mo/);
  });
  it("deux écritures simultanées du même fichier : une seule réussit, rien n'est écrasé (R15)", async () => {
    const contents = ['1', '2'];
    const results = await Promise.allSettled(contents.map((c) => writeNewFile(tmp, 'a.json', c)));
    const winners = results.flatMap((r, i) => (r.status === 'fulfilled' ? [contents[i]] : []));
    expect(winners).toHaveLength(1);
    expect(results.find((r) => r.status === 'rejected').reason.message).toMatch(/existe déjà/);
    expect(await fs.readFile(path.join(tmp, 'a.json'), 'utf8')).toBe(winners[0]);
  });
  it('une écriture en échec ne laisse pas de fichier vide', async () => {
    vi.spyOn(fs, 'rename').mockRejectedValue(new Error('disque plein'));
    await expect(writeNewFile(tmp, 'a.json', '1')).rejects.toThrow(/disque plein/);
    expect(await fs.readdir(tmp)).toEqual([]);
  });
  it('réessaie quand Windows garde le fichier ouvert un instant (antivirus, indexation)', async () => {
    const { rename } = fs;
    const busy = Object.assign(new Error('EPERM: operation not permitted, rename'), {
      code: 'EPERM',
    });
    vi.spyOn(fs, 'rename')
      .mockRejectedValueOnce(busy)
      .mockRejectedValueOnce(busy)
      .mockImplementation(rename);
    await writeNewFile(tmp, 'a.json', '1', { force: true });
    expect(await fs.readFile(path.join(tmp, 'a.json'), 'utf8')).toBe('1');
    expect(fs.rename).toHaveBeenCalledTimes(3);
  });
  it("n'écrase pas un fichier existant sans --force", async () => {
    await writeNewFile(tmp, 'a.json', '1');
    await expect(writeNewFile(tmp, 'a.json', '2')).rejects.toThrow(/existe déjà/);
    await writeNewFile(tmp, 'a.json', '3', { force: true });
    expect(await fs.readFile(path.join(tmp, 'a.json'), 'utf8')).toBe('3');
  });
  it('supprime les séquences de contrôle (R14) et formate les durées', () => {
    expect(clean('ok\u001b[2J\u0007fin')).toBe('ok[2Jfin');
    expect(mmss(3725)).toBe('1:02:05');
    expect(mmss(-5)).toBe('00:00');
  });
});
