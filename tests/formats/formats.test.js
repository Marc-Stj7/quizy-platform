import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
  escapeCell,
  parseCsv,
  parseCsvLine,
  toCsvLine,
  unescapeCell,
} from '../../src/formats/csv.js';
import { validateQuestionsFile, validateTaxonomy } from '../../src/formats/validation.js';
import { parseQuestionsCsv } from '../../src/formats/questionsCsv.js';
import { ROOT, cehBank, cehTaxonomy, file, q } from '../helpers.js';

describe('CSV (PB-09)', () => {
  it.each(['=1+1', '+1', '-1', '@SUM(A1)', '\t=1'])('neutralise %s', (v) => {
    expect(escapeCell(v).replace(/^"|"$/g, '')).toMatch(/^'/);
  });
  it('échappe guillemets, « ; » et retours à la ligne', () => {
    expect(escapeCell('a;b')).toBe('"a;b"');
    expect(escapeCell('dit "oui"')).toBe('"dit ""oui"""');
    expect(escapeCell(null)).toBe('');
  });
  it('reste réimportable', () => {
    const line = toCsvLine(['=HYPERLINK("x")', 'B;C', 'D']);
    expect(parseCsvLine(line)).toEqual(['=HYPERLINK("x")', 'B;C', 'D']);
    expect(unescapeCell("'abc")).toBe("'abc");
  });
  it('lit BOM, CRLF, guillemets multilignes et numéros de ligne', () => {
    const rows = parseCsv('﻿a;b\r\n"x\ny";2\r\n\r\nz;3');
    expect(rows.map((r) => r.cells)).toEqual([
      ['a', 'b'],
      ['x\ny', '2'],
      ['z', '3'],
    ]);
    expect(rows.map((r) => r.line)).toEqual([1, 2, 5]);
  });
});

describe('validateQuestionsFile (RG-22, RG-23)', () => {
  it('accepte la banque CEH avec sa taxonomie (95 questions)', () => {
    const r = validateQuestionsFile(cehBank(), { taxonomy: cehTaxonomy(), workCode: 'CEH-312-50' });
    expect(r.ok).toBe(true);
    expect(r.data.questions).toHaveLength(95);
  });
  it('reconstruit un objet sans champ inconnu (R8)', () => {
    const r = validateQuestionsFile(file([q({ evil: '<script>' })], { evil: 1 }));
    expect(r.ok).toBe(true);
    expect(r.data.evil).toBeUndefined();
    expect(r.data.questions[0].evil).toBeUndefined();
  });
  it('accepte une question bilingue', () => {
    const r = validateQuestionsFile(
      file([
        q({
          question_en: 'Q?',
          options_en: ['a', 'b', 'c', 'd'],
          explanation_en: 'E',
          context_en: 'C',
        }),
      ]),
    );
    expect(r.ok).toBe(true);
    expect(r.data.questions[0].options_en).toEqual(['a', 'b', 'c', 'd']);
  });
  it.each([
    ['format', { format: 'autre' }, null],
    ['schema_version', { schema_version: '3.0' }, null],
    ['titre', { title_fr: undefined }, null],
    ['seuil', { pass_threshold_percent: 101 }, null],
    ['langue', { language_primary: 'de' }, null],
    ['questions vides', { questions: [] }, null],
  ])('refuse un en-tête invalide : %s', (_l, over) => {
    expect(validateQuestionsFile(file([q()], over)).ok).toBe(false);
  });
  it.each([
    ['id', { id: 'a b' }, 'id'],
    ['difficulté', { difficulty: 'expert' }, 'difficulty'],
    ['3 propositions', { options_fr: ['a', 'b', 'c'] }, 'options_fr'],
    ['propositions identiques', { options_fr: ['a', 'a', 'c', 'd'] }, 'options_fr'],
    ['proposition vide', { options_fr: ['a', '', 'c', 'd'] }, 'options_fr'],
    ['proposition trop longue', { options_fr: ['a'.repeat(201), 'b', 'c', 'd'] }, 'options_fr'],
    ['énoncé trop long', { question_fr: 'x'.repeat(501) }, 'question_fr'],
    ['énoncé absent', { question_fr: '' }, 'question_fr'],
    ['index', { correct_answer_index: 4 }, 'correct_answer_index'],
    ['mot-clé', { keywords: ['Syn_Scan'] }, 'keywords'],
    ['trop de mots-clés', { keywords: Array(11).fill('a') }, 'keywords'],
    ['explication trop longue', { explanation_fr: 'x'.repeat(1001) }, 'explanation_fr'],
    ['explication non texte', { explanation_fr: 3 }, 'explanation_fr'],
    [
      'aucune langue',
      { question_fr: undefined, options_fr: undefined },
      'question_en / question_fr',
    ],
  ])('refuse : %s', (_l, over, field) => {
    const r = validateQuestionsFile(file([q(over)]));
    expect(r.ok).toBe(false);
    expect(r.errors.map((e) => e.field)).toContain(field);
  });
  it('refuse un identifiant en double et une question non objet', () => {
    const r = validateQuestionsFile(file([q(), q(), 'x']));
    expect(r.errors.map((e) => e.message).join(' ')).toMatch(/en double/);
    expect(r.errors.map((e) => e.message).join(' ')).toMatch(/pas un objet/);
  });
  it('limite à 20 erreurs affichées mais compte toutes les erreurs (RG-23)', () => {
    const r = validateQuestionsFile(
      file(Array.from({ length: 30 }, (_, i) => q({ id: `Q${i}`, difficulty: 'x' }))),
    );
    expect(r.errors).toHaveLength(20);
    expect(r.total).toBe(30);
  });
  it('refuse plus de 1 000 questions (RG-21)', () => {
    expect(
      validateQuestionsFile(file(Array.from({ length: 1001 }, (_, i) => q({ id: `Q${i}` })))).ok,
    ).toBe(false);
  });
  it('contrôle sections et vocabulaire avec la taxonomie (RG-31, RG-33)', () => {
    const tax = cehTaxonomy();
    const r = validateQuestionsFile(file([q({ section_code: 'M99', keywords: ['nmap'] })]), {
      taxonomy: tax,
      workCode: 'CEH-312-50',
    });
    expect(r.errors.map((e) => e.field)).toEqual(['section_code', 'keywords']);
    expect(r.errors[0].message).toMatch(/qz section create/);
    const unknown = validateQuestionsFile(file([q()]), { taxonomy: tax, workCode: 'INCONNU' });
    expect(unknown.errors[0].message).toMatch(/qz work create/);
  });
  it('convertit un fichier v1 (compatibilité)', () => {
    const r = validateQuestionsFile({
      format: 'react-quiz/questions',
      schema_version: '1.0',
      title: 'Ancien',
      passThreshold: 60,
      questions: [
        {
          id: 'js-001',
          difficulty: 'facile',
          question: 'Quel mot-clé ?',
          options: ['var', 'let', 'const', 'static'],
          correctIndex: 2,
          explanation: 'const.',
        },
      ],
    });
    expect(r.ok).toBe(true);
    expect(r.convertedFromV1).toBe(true);
    expect(r.data.pass_threshold_percent).toBe(60);
    expect(r.data.questions[0]).toMatchObject({
      question_fr: 'Quel mot-clé ?',
      correct_answer_index: 2,
    });
  });
  it('reconnaît le vrai format v1 : version 1 ou tableau nu, identifiants générés (FORMATS §9)', () => {
    const v1 = {
      id: undefined,
      difficulty: 'moyen',
      question: 'Q ?',
      options: ['a', 'b', 'c', 'd'],
      correctIndex: 1,
    };
    const wrapped = validateQuestionsFile({
      format: 'react-quiz/questions',
      version: 1,
      title: 'Ancien',
      questions: [v1, v1],
    });
    expect(wrapped.ok).toBe(true);
    expect(wrapped.convertedFromV1).toBe(true);
    expect(wrapped.data.title_fr).toBe('Ancien');
    expect(wrapped.data.questions.map((x) => x.id)).toEqual(['import-001', 'import-002']);
    const bare = validateQuestionsFile([{ ...v1, id: 'q-1' }]);
    expect(bare.ok).toBe(true);
    expect(bare.data.questions[0]).toMatchObject({
      id: 'q-1',
      options_fr: ['a', 'b', 'c', 'd'],
      correct_answer_index: 1,
    });
  });
  it("accepte le fichier d'exemple de la v1 (examples/quiz-exemple.json)", () => {
    const data = JSON.parse(readFileSync(path.join(ROOT, 'examples/quiz-exemple.json'), 'utf8'));
    const r = validateQuestionsFile(data);
    expect(r.errors).toEqual([]);
    expect(r.ok).toBe(true);
  });
  it("refuse un fichier qui n'est pas un objet", () => {
    expect(validateQuestionsFile(null).ok).toBe(false);
  });
});

describe('validateTaxonomy (RG-31, RG-60 à RG-64)', () => {
  const clone = () => structuredClone(cehTaxonomy());
  it('accepte la taxonomie CEH', () => {
    expect(validateTaxonomy(cehTaxonomy())).toMatchObject({ ok: true, total: 0 });
  });
  it('refuse un blueprint dont la somme ≠ 100 (RG-61)', () => {
    const t = clone();
    t.exams[0].blueprint[0].weight_percent = 10;
    const r = validateTaxonomy(t);
    expect(r.ok).toBe(false);
    expect(r.errors.at(-1).message).toMatch(/104 %/);
  });
  it('accepte sur demande un examen inutilisable : blueprint vide ou incomplet (UC-31)', () => {
    const t = clone();
    t.exams[0].blueprint[0].weight_percent = 10;
    t.exams.push({ ...structuredClone(t.exams[0]), code: 'BROUILLON', blueprint: [] });
    expect(validateTaxonomy(t, { allowUnusableExams: true })).toMatchObject({ ok: true });
    expect(validateTaxonomy(t).ok).toBe(false);
  });
  it("contrôle toujours les groupes d'un examen inutilisable", () => {
    const t = clone();
    t.exams[0].blueprint[0].weight_percent = 0;
    const r = validateTaxonomy(t, { allowUnusableExams: true });
    expect(r.errors.map((e) => e.field)).toEqual(['weight_percent']);
  });
  it("refuse un examen blanc strict avec tranches alors que l'examen interdit les pauses (RG-64)", () => {
    const t = clone();
    t.simu_exams[0].segment_size = 20;
    t.simu_exams[0].feedback_mode = 'immediate';
    t.simu_exams[0].presentation_mode = 'recall';
    expect(validateTaxonomy(t).errors.map((e) => e.field)).toEqual([
      'segment_size',
      'feedback_mode',
      'presentation_mode',
    ]);
  });
  it('contrôle les nombres de questions facultatifs', () => {
    const t = clone();
    const [ceh, js] = t.works;
    delete ceh.question_count;
    expect(validateTaxonomy(t).ok).toBe(true);
    ceh.question_count = -1;
    js.question_count = 1001;
    ceh.sections[0].question_count = '6';
    expect(validateTaxonomy(t).errors.map((e) => [e.where, e.field])).toEqual([
      ['Œuvre CEH-312-50', 'question_count'],
      ['Œuvre CEH-312-50 section M01', 'question_count'],
      ['Œuvre JAVASCRIPT-BASES', 'question_count'],
    ]);
  });
  it('refuse des références cassées et des formats invalides', () => {
    const t = clone();
    t.courses[0].domain_code = 'XX';
    t.works[0].file = '../../etc/passwd';
    t.works[0].sections.push({ code: 'M01' });
    t.exams[0].source_works = ['AUTRE'];
    t.exams[0].question_count = 0;
    t.exams[0].languages = ['de'];
    t.exams[0].question_format = 'multi';
    t.exams[0].breaks_allowed = 'non';
    const fields = validateTaxonomy(t).errors.map((e) => e.field);
    for (const f of [
      'domain_code',
      'file',
      'sections',
      'source_works',
      'question_count',
      'languages',
      'question_format',
      'breaks_allowed',
    ]) {
      expect(fields).toContain(f);
    }
  });
  it('refuse des examens blancs et un glossaire invalides', () => {
    const t = clone();
    t.simu_exams[1].exam_code = 'NOPE';
    Object.assign(t.simu_exams[0], {
      mode: 'rapide',
      sampling: 'x',
      question_count: 0,
      duration_minutes: 0,
      pass_threshold_percent: 200,
      segment_size: 7,
      language: 'de',
      feedback_mode: 'x',
      presentation_mode: 'y',
    });
    t.glossary = [{ term: 'Bad Term' }];
    const fields = validateTaxonomy(t).errors.map((e) => e.field);
    for (const f of [
      'exam_code',
      'mode',
      'sampling',
      'question_count',
      'duration_minutes',
      'pass_threshold_percent',
      'segment_size',
      'language',
      'feedback_mode',
      'presentation_mode',
      'term',
    ]) {
      expect(fields).toContain(f);
    }
  });
  it('refuse codes en double, codes invalides, noms absents', () => {
    const t = clone();
    t.domains.push({ ...t.domains[0] });
    t.domains.push({ code: 'bad code', keywords: ['OK'] });
    const r = validateTaxonomy(t);
    expect(r.errors.map((e) => e.message).join(' ')).toMatch(/en double/);
    expect(r.errors.map((e) => e.field)).toContain('name_fr / name_en');
  });
  it('refuse un mauvais format de fichier', () => {
    expect(validateTaxonomy(null).ok).toBe(false);
    expect(validateTaxonomy({ format: 'react-quiz/taxonomy', schema_version: '1.0' }).ok).toBe(
      false,
    );
  });
});

describe('parseQuestionsCsv (Formats §4)', () => {
  it('lit le CSV v1 à en-têtes français (examples/quiz-exemple.csv)', () => {
    const r = parseQuestionsCsv(readFileSync(path.join(ROOT, 'examples/quiz-exemple.csv'), 'utf8'));
    expect(r.errors).toEqual([]);
    expect(r.data.questions[0]).toMatchObject({
      id: 'import-001',
      difficulty: 'facile',
      options_fr: ['var', 'let', 'const', 'static'],
      correct_answer_index: 2,
    });
    expect(r.data.questions[1].options_fr[0]).toBe('"null"');
  });
  it("refuse le CSV v1 invalide d'exemple, ligne par ligne", () => {
    const r = parseQuestionsCsv(
      readFileSync(path.join(ROOT, 'examples/quiz-invalide.csv'), 'utf8'),
    );
    expect(r.ok).toBe(false);
    const lines = r.errors.map((e) => e.where.split(' (')[0]);
    for (const l of ['Ligne 3', 'Ligne 4', 'Ligne 5', 'Ligne 6', 'Ligne 7'])
      expect(lines).toContain(l);
    expect(r.errors.find((e) => e.where === 'Ligne 4').message).toMatch(/bonne_reponse vaut « E »/);
  });
  const csvPath = path.join(ROOT, 'examples/python-doc-312.csv');
  it("lit l'exemple Python bilingue", () => {
    const r = parseQuestionsCsv(readFileSync(csvPath, 'utf8'));
    expect(r.ok).toBe(true);
    expect(r.data.questions.map((x) => x.correct_answer_index)).toEqual([1, 0, 2]);
    expect(r.data.taxonomy.work_code).toBe('DOC-312');
    expect(r.data.questions[0].options_en).toEqual(['return', 'yield', 'async', 'await']);
  });
  it('signale une lettre invalide une seule fois, avec la ligne', () => {
    const csv =
      'id;difficulty;question_fr;option_a_fr;option_b_fr;option_c_fr;option_d_fr;correct\nQ1;moyen;Q ?;a;b;c;d;2\n';
    const r = parseQuestionsCsv(csv);
    expect(r.ok).toBe(false);
    expect(r.total).toBe(1);
    expect(r.errors[0]).toMatchObject({ where: 'Ligne 2', field: 'correct' });
  });
  it("cite la ligne d'une proposition manquante", () => {
    const csv =
      'id;difficulty;question_fr;option_a_fr;option_b_fr;option_c_fr;option_d_fr;correct\nQ1;moyen;Q ?;a;b;c;;A\n';
    const r = parseQuestionsCsv(csv);
    expect(r.errors[0]).toMatchObject({ where: 'Ligne 2 (Q1)', field: 'options_fr' });
  });
  it('refuse un CSV sans question', () => {
    expect(parseQuestionsCsv('id;correct\n').ok).toBe(false);
  });
});
