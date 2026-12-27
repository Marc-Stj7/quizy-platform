// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { q } from '../helpers.js';
import { run } from './run.js';

let ws;
beforeEach(async () => {
  ws = await fs.mkdtemp(path.join(os.tmpdir(), 'quizy-exam-'));
});
afterEach(() => fs.rm(ws, { recursive: true, force: true }));

/** Lance une commande dans l'espace de test ; `text` se découpe sur les espaces, `more` s'ajoute tel quel. */
const qz = (text, more = [], input = []) =>
  run([...text.split(' '), ...more, '--workspace', ws, '--no-color'], input);
const taxonomy = async () => JSON.parse(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8'));

/** Cours CEH avec deux œuvres : CEH-312-50 (M02, M03, M13) et PENT (S1). */
async function cehSpace() {
  await qz('init');
  await qz('domain create --code SEC --name Cybersécurité');
  await qz('course create --domain SEC --code CEH --name CEH');
  await qz('work create --course CEH --code CEH-312-50 --name Banque');
  for (const s of ['M02', 'M03', 'M13'])
    await qz(`section create --work CEH-312-50 --code ${s} --name ${s}`);
  await qz('work create --course CEH --code PENT --name Pentest');
  await qz('section create --work PENT --code S1 --name S1');
}

/** Examen de CLI §5.1, réduit à ce qui compte ici. */
const createCeh = (more = []) =>
  qz(
    'exam create --course CEH --code CEH-V13 --provider EC-Council --official-code 312-50 --official-version v13 --questions 125 --duration 240 --threshold 70 --lang en --source-works CEH-312-50,PENT --no-breaks',
    ['--name', 'Examen CEH v13', ...more],
  );

const setGroup = (group, weight, more = []) =>
  qz(`exam blueprint set --exam CEH-V13 --group ${group} --weight ${weight}`, more);

/** Examen utilisable : B2 (60 %) et B5 (40 %). */
async function usableExam() {
  await createCeh();
  await setGroup('B2', 60, ['--name', 'Reconnaissance', '--sections', 'CEH-312-50:M02,M03']);
  await setGroup('B5', 40, [
    '--name',
    'Applications web',
    '--sections',
    'CEH-312-50:M13',
    '--keywords',
    'sql-injection',
  ]);
}

const exam = async () => (await taxonomy()).exams[0];

describe('qz exam create (UC-31, RG-60)', () => {
  beforeEach(cehSpace);

  it("enregistre l'examen sans blueprint et dit comment le compléter", async () => {
    const r = await createCeh();
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/inutilisable tant que/);
    expect(r.out).toMatch(/qz exam blueprint set --exam "CEH-V13"/);
    expect(await exam()).toEqual({
      code: 'CEH-V13',
      course_code: 'CEH',
      provider: 'EC-Council',
      official_code: '312-50',
      version: 'v13',
      name_en: null,
      name_fr: 'Examen CEH v13',
      languages: ['en'],
      question_count: 125,
      duration_minutes: 240,
      pass_threshold_percent: 70,
      question_format: 'single-choice',
      allow_back_navigation: true,
      allow_flagging: true,
      breaks_allowed: false,
      source_works: ['CEH-312-50', 'PENT'],
      note_fr: null,
      note_en: null,
      blueprint: [],
    });
  });

  it("refuse de publier un examen incomplet : validate --all s'arrête (RG-61)", async () => {
    await createCeh();
    const check = await qz('validate --all');
    expect(check.code).toBe(2);
    expect(check.out + check.err).toMatch(/au moins un groupe/);
  });

  it("prend les valeurs par défaut de l'examen", async () => {
    await qz('exam create --course CEH --code MINI --name Mini --questions 10 --duration 15', [
      '--source-works',
      'PENT',
    ]);
    expect(await exam()).toMatchObject({
      provider: null,
      pass_threshold_percent: 50,
      languages: ['en'],
      allow_back_navigation: true,
      allow_flagging: true,
      breaks_allowed: false,
    });
  });

  it('lit les langues, les règles de passage et les remarques', async () => {
    await createCeh([
      '--lang',
      'fr,en',
      '--no-back-navigation',
      '--no-flagging',
      '--note-fr',
      'Seuil variable',
    ]);
    expect(await exam()).toMatchObject({
      languages: ['fr', 'en'],
      allow_back_navigation: false,
      allow_flagging: false,
      note_fr: 'Seuil variable',
    });
  });

  it.each([
    [['--questions', '0'], 1, /--questions attend un entier de 1 à 1000/],
    [['--duration', '601'], 1, /--duration attend un entier de 1 à 600/],
    [['--threshold', '101'], 1, /--threshold attend un entier de 0 à 100/],
    [['--lang', 'de'], 1, /--lang attend en, fr ou en,fr/],
    [['--breaks', '--no-breaks'], 1, /--breaks ou --no-breaks, pas les deux/],
  ])('refuse une option mal écrite : %j', async (more, code, message) => {
    const r = await qz('exam create --course CEH --code MINI --name Mini --questions 10', [
      '--duration',
      '15',
      '--source-works',
      'PENT',
      ...more,
    ]);
    expect(r.code).toBe(code);
    expect(r.err).toMatch(message);
  });

  it('exige le nombre de questions, la durée et les œuvres sources', async () => {
    const r = await qz('exam create --course CEH --code MINI --name Mini --duration 15');
    expect(r.code).toBe(1);
    expect(r.err).toMatch(/--questions/);
    expect((await taxonomy()).exams).toEqual([]);
  });

  it('refuse un cours ou une œuvre inconnus et donne la commande qui les crée', async () => {
    const course = await qz('exam create --course AUTRE --code MINI --name Mini --questions 10', [
      '--duration',
      '15',
      '--source-works',
      'PENT',
    ]);
    expect(course.code).toBe(3);
    expect(course.err).toMatch(/qz course create/);
    const work = await qz('exam create --course CEH --code MINI --name Mini --questions 10', [
      '--duration',
      '15',
      '--source-works',
      'PENT,NOPE',
    ]);
    expect(work.code).toBe(3);
    expect(work.err).toMatch(/qz work create/);
  });

  it('refuse un code déjà pris', async () => {
    await createCeh();
    const again = await createCeh();
    expect(again.code).toBe(2);
    expect(again.err).toMatch(/existe déjà/);
  });
});

describe('qz exam blueprint set|remove (UC-31, RG-61)', () => {
  beforeEach(async () => {
    await cehSpace();
    await createCeh();
  });

  it("enregistre un groupe, affiche la couverture et signale l'examen inutilisable (code 5)", async () => {
    const r = await setGroup('B2', 60, [
      '--name',
      'Reconnaissance',
      '--sections',
      'CEH-312-50:M02,M03',
    ]);
    expect(r.code).toBe(5);
    expect(r.out).toMatch(/Couverture/);
    expect(r.out).toMatch(/somme des poids vaut 60 %/);
    expect((await exam()).blueprint).toEqual([
      {
        group_code: 'B2',
        name_en: null,
        name_fr: 'Reconnaissance',
        weight_percent: 60,
        selectors: [{ work_code: 'CEH-312-50', section_codes: ['M02', 'M03'], keywords: [] }],
      },
    ]);
  });

  it("l'examen devient utilisable quand les poids font 100 % (code 0)", async () => {
    await usableExam();
    expect((await exam()).blueprint[1]).toMatchObject({
      group_code: 'B5',
      selectors: [{ work_code: 'CEH-312-50', section_codes: ['M13'], keywords: ['sql-injection'] }],
    });
    expect((await setGroup('B5', 40)).code).toBe(0);
    expect((await qz('validate --all')).code).toBe(0);
  });

  it('une œuvre entière, et plusieurs œuvres avec --sections répété', async () => {
    await setGroup('B1', 100, [
      '--name',
      'Tout',
      '--sections',
      'CEH-312-50:M02',
      '--sections',
      'PENT',
    ]);
    expect((await exam()).blueprint[0].selectors).toEqual([
      { work_code: 'CEH-312-50', section_codes: ['M02'], keywords: [] },
      { work_code: 'PENT', section_codes: [], keywords: [] },
    ]);
  });

  it("modifie un groupe existant sans changer ce qui n'est pas précisé, ni sa place", async () => {
    await usableExam();
    expect((await setGroup('B2', 50)).code).toBe(5);
    const [b2, b5] = (await exam()).blueprint;
    expect(b2).toMatchObject({
      group_code: 'B2',
      name_fr: 'Reconnaissance',
      weight_percent: 50,
      selectors: [{ section_codes: ['M02', 'M03'] }],
    });
    expect(b5.group_code).toBe('B5');
  });

  it.each([
    [['--sections', 'CEH-312-50:M02'], 1, /--name ou --name-en manquante/],
    [['--name', 'X'], 1, /--sections manquante/],
    [['--name', 'X', '--sections', 'CEH-312-50:M99'], 3, /qz section create --work "CEH-312-50"/],
    [['--name', 'X', '--sections', 'M02'], 2, /n'est pas une œuvre source de l'examen/],
    [
      ['--name', 'X', '--sections', 'CEH-312-50:M02', '--keywords', 'SQL'],
      1,
      /Mot-clé « SQL » invalide/,
    ],
  ])('refuse un nouveau groupe mal décrit : %j', async (more, code, message) => {
    const r = await setGroup('B9', 10, more);
    expect(r.code).toBe(code);
    expect(r.err).toMatch(message);
    expect((await exam()).blueprint).toEqual([]);
  });

  it('refuse un poids hors de 1 à 100 et un examen inconnu', async () => {
    const weight = await setGroup('B1', 0, ['--name', 'X', '--sections', 'PENT']);
    expect(weight.code).toBe(1);
    expect(weight.err).toMatch(/--weight attend un entier de 1 à 100/);
    const unknown = await qz('exam blueprint set --exam NOPE --group B1 --weight 10');
    expect(unknown.code).toBe(3);
    expect(unknown.err).toMatch(/qz exam list/);
  });

  it("retire un groupe ; l'examen redevient inutilisable", async () => {
    await usableExam();
    const r = await qz('exam blueprint remove --exam CEH-V13 --group B5');
    expect(r.code).toBe(5);
    expect((await exam()).blueprint.map((g) => g.group_code)).toEqual(['B2']);
    const unknown = await qz('exam blueprint remove --exam CEH-V13 --group B5');
    expect(unknown.code).toBe(3);
    expect(unknown.err).toMatch(/qz exam blueprint show --exam "CEH-V13"/);
  });
});

describe('qz simu-exam create|delete (UC-32, RG-62, RG-64)', () => {
  beforeEach(async () => {
    await cehSpace();
    await usableExam();
  });

  const simus = async () => (await taxonomy()).simu_exams;

  it("crée un examen blanc strict qui reprend les valeurs de l'examen", async () => {
    const r = await qz('simu-exam create --exam CEH-V13 --code CEH-BLANC', ['--name', 'Complet']);
    expect(r.code).toBe(0);
    expect(await simus()).toEqual([
      {
        code: 'CEH-BLANC',
        exam_code: 'CEH-V13',
        name_en: null,
        name_fr: 'Complet',
        mode: 'strict',
        question_count: null,
        duration_minutes: null,
        pass_threshold_percent: null,
        segment_size: 0,
        max_break_minutes: 10,
        sampling: 'blueprint',
        prefer_unseen: false,
        language: null,
        feedback_mode: 'end',
        presentation_mode: 'interactive',
      },
    ]);
    expect((await qz('simu-exam show --code CEH-BLANC')).code).toBe(0);
  });

  it('crée un examen blanc d’entraînement, par tranches de 20 par défaut', async () => {
    await qz('simu-exam create --exam CEH-V13 --code CEH-60 --mode training --questions 60', [
      '--name',
      'Demi-examen',
      '--prefer-unseen',
      '--sampling',
      'uniform',
      '--lang',
      'fr',
    ]);
    expect((await simus())[0]).toMatchObject({
      mode: 'training',
      question_count: 60,
      segment_size: 20,
      prefer_unseen: true,
      sampling: 'uniform',
      language: 'fr',
    });
  });

  it.each([
    [['--questions', '126'], /--questions vaut au plus 125/],
    [['--batch-size', '20'], /interdit les pauses \(RG-64\)/],
    [['--batch-size', '15'], /--batch-size attend 0, 10, 20 ou 25/],
    [['--mode', 'examen'], /--mode attend strict ou training/],
    [['--sampling', 'hasard'], /--sampling attend blueprint ou uniform/],
    [['--duration', '0'], /--duration attend un entier de 1 à 600/],
  ])('refuse une option mal écrite : %j', async (more, message) => {
    const r = await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc', more);
    expect(r.code).toBe(1);
    expect(r.err).toMatch(message);
    expect(await simus()).toEqual([]);
  });

  it('refuse un examen inconnu et un code déjà pris', async () => {
    const unknown = await qz('simu-exam create --exam NOPE --code BLANC --name Blanc');
    expect(unknown.code).toBe(3);
    expect(unknown.err).toMatch(/qz exam list/);
    await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc');
    const again = await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc');
    expect(again.code).toBe(2);
    expect(again.err).toMatch(/existe déjà/);
  });

  it('supprime un examen blanc seulement si son code est retapé', async () => {
    await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc');
    for (const input of [[], ['oui']]) {
      const no = await qz('simu-exam delete --code BLANC', [], input);
      expect(no.code).toBe(1);
      expect(no.err).toMatch(/Suppression annulée/);
      expect(await simus()).toHaveLength(1);
    }
    expect((await qz('simu-exam delete --code BLANC', [], ['BLANC'])).code).toBe(0);
    expect(await simus()).toEqual([]);
    const again = await qz('simu-exam delete --code BLANC');
    expect(again.code).toBe(3);
    expect(again.err).toMatch(/qz simu-exam list/);
  });

  it("refuse de lancer l'examen blanc d'un examen inutilisable (code 5)", async () => {
    await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc');
    await setGroup('B5', 30);
    const r = await qz('simu-exam run --code BLANC --dry-run');
    expect(r.code).toBe(5);
    expect(r.err).toMatch(/somme des poids vaut 90 %/);
  });
});

describe('qz exam delete', () => {
  beforeEach(async () => {
    await cehSpace();
    await usableExam();
  });

  it('supprime un examen sans examen blanc seulement si son code est retapé', async () => {
    const no = await qz('exam delete --code CEH-V13');
    expect(no.code).toBe(1);
    expect((await taxonomy()).exams).toHaveLength(1);
    expect((await qz('exam delete --code CEH-V13', [], ['CEH-V13'])).code).toBe(0);
    expect((await taxonomy()).exams).toEqual([]);
    expect((await qz('exam delete --code CEH-V13')).code).toBe(3);
  });

  it('demande --force et le code retapé quand des examens blancs en dépendent', async () => {
    await qz('simu-exam create --exam CEH-V13 --code BLANC --name Blanc');
    const refused = await qz('exam delete --code CEH-V13');
    expect(refused.code).toBe(2);
    expect(refused.err).toMatch(/examens blancs BLANC/);
    const typo = await qz('exam delete --code CEH-V13 --force', [], ['CEH-V12']);
    expect(typo.code).toBe(1);
    expect((await taxonomy()).exams).toHaveLength(1);
    expect((await qz('exam delete --code CEH-V13 --force', [], ['CEH-V13'])).code).toBe(0);
    expect(await taxonomy()).toMatchObject({ exams: [], simu_exams: [] });
  });
});

describe('banque réelle', () => {
  it('la couverture affichée compte les questions de la banque', async () => {
    await cehSpace();
    const bank = {
      format: 'react-quiz/questions',
      schema_version: '2.0',
      title_fr: 'Banque',
      questions: [q({ id: 'C-1', section_code: 'M02' }), q({ id: 'C-2', section_code: 'M03' })],
    };
    await fs.writeFile(path.join(ws, 'ceh-312-50.questions.json'), JSON.stringify(bank));
    await createCeh();
    const r = await setGroup('B2', 100, ['--name', 'Reco', '--sections', 'CEH-312-50:M02,M03']);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/Banque : 2 questions/);
  });
});
