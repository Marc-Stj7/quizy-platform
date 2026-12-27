import { describe, expect, it } from 'vitest';
import {
  branchOf,
  emptyTaxonomy,
  mergeTaxonomy,
  suggestCode,
  suggestKeyword,
  vocabularyOf,
  withoutBranch,
} from '../../src/domain/structure.js';
import { validateTaxonomy } from '../../src/formats/validation.js';

const base = () => ({
  ...emptyTaxonomy(),
  domains: [
    { code: 'DEV', name_fr: 'Développement', keywords: ['runtime'] },
    { code: 'SEC', name_fr: 'Sécurité', keywords: [] },
  ],
  courses: [
    { code: 'PY', domain_code: 'DEV', name_fr: 'Python', keywords: ['asyncio'] },
    { code: 'CEH', domain_code: 'SEC', name_fr: 'CEH', keywords: [] },
  ],
  works: [
    {
      code: 'DOC',
      course_code: 'PY',
      name_fr: 'Documentation',
      file: 'doc.questions.json',
      keywords: ['generator'],
      sections: [{ code: 'S1', name_fr: 'Un', order: 1, question_count: 3 }],
      question_count: 3,
    },
    {
      code: 'NOTES',
      course_code: 'CEH',
      name_fr: 'Notes',
      file: 'notes.questions.json',
      keywords: [],
      sections: [],
      question_count: 0,
    },
  ],
  exams: [{ code: 'EX', course_code: 'PY', source_works: ['DOC'] }],
  simu_exams: [{ code: 'BLANC', exam_code: 'EX' }],
});
const codes = (list) => list.map((x) => x.code);

describe('structure vide et vocabulaire', () => {
  it('une taxonomie vide est valide', () => {
    expect(validateTaxonomy(emptyTaxonomy())).toMatchObject({ ok: true, total: 0 });
  });

  it('le vocabulaire d’une œuvre hérite du cours et du domaine (RG-33)', () => {
    expect([...vocabularyOf(base(), 'DOC')]).toEqual(['generator', 'asyncio', 'runtime']);
    expect([...vocabularyOf(base(), 'ABSENTE')]).toEqual([]);
  });
});

describe('suggestions', () => {
  it.each([
    ['Async IO', 'async-io'],
    ['  Requête SQL ! ', 'requete-sql'],
    ['déjà--vu', 'deja-vu'],
    ['?', null],
    ['a', null],
    ['x'.repeat(41), null],
  ])('mot-clé %s → %s', (text, expected) => {
    expect(suggestKeyword(text)).toBe(expected);
  });

  it.each([
    ['py101', 'PY101'],
    ['Doc 3.12', 'DOC-3-12'],
    ['é', null],
  ])('code %s → %s', (text, expected) => {
    expect(suggestCode(text)).toBe(expected);
  });
});

describe('suppression d’une branche', () => {
  it('réunit tout ce que contient un domaine', () => {
    const branch = branchOf(base(), 'domain', 'DEV');
    expect(codes(branch.courses)).toEqual(['PY']);
    expect(codes(branch.works)).toEqual(['DOC']);
    expect(codes(branch.exams)).toEqual(['EX']);
    expect(codes(branch.simu_exams)).toEqual(['BLANC']);
    expect(branch.blockers).toEqual([]);
  });

  it('retire la branche et rien d’autre', () => {
    const tax = base();
    const next = withoutBranch(tax, branchOf(tax, 'domain', 'DEV'));
    expect(codes(next.domains)).toEqual(['SEC']);
    expect(codes(next.courses)).toEqual(['CEH']);
    expect(codes(next.works)).toEqual(['NOTES']);
    expect(next.exams).toEqual([]);
    expect(next.simu_exams).toEqual([]);
    expect(tax.domains).toHaveLength(2);
  });

  it('signale les examens gardés qui piochent dans une œuvre à supprimer', () => {
    expect(codes(branchOf(base(), 'work', 'DOC').blockers)).toEqual(['EX']);
    expect(codes(branchOf(base(), 'course', 'PY').blockers)).toEqual([]);
  });
});

describe('fusion d’une taxonomie', () => {
  it('ajoute ce qui manque, met à jour les noms et ne supprime rien', () => {
    const { taxonomy, created, updated, conflicts } = mergeTaxonomy(base(), {
      domains: [{ code: 'DEV', name_fr: 'Dev', name_en: 'Development', keywords: ['heap'] }],
      courses: [{ code: 'GO', domain_code: 'DEV', name_fr: 'Go' }],
      works: [
        {
          code: 'DOC',
          course_code: 'PY',
          name_fr: 'Documentation',
          pass_threshold_percent: 60,
          question_count: 99,
          sections: [
            { code: 'S1', name_fr: 'Un', name_en: 'One', question_count: 99 },
            { code: 'S2', name_fr: 'Deux', question_count: 99 },
          ],
        },
        { code: 'TOUR', course_code: 'GO', name_fr: 'Tour', question_count: 50 },
      ],
      glossary: [{ term: 'heap', label_fr: 'tas' }],
    });
    expect(conflicts).toEqual([]);
    expect(created).toEqual(['Cours GO', 'Œuvre TOUR', 'Terme heap']);
    expect(updated).toEqual(['Domaine DEV', 'Œuvre DOC']);
    expect(taxonomy.domains[0]).toEqual({
      code: 'DEV',
      name_fr: 'Dev',
      name_en: 'Development',
      keywords: ['runtime', 'heap'],
    });
    const [doc, , tour] = taxonomy.works;
    // Les nombres de questions viennent des banques, jamais du fichier importé.
    expect(doc).toMatchObject({ question_count: 3, pass_threshold_percent: 60 });
    expect(doc.sections).toEqual([
      { code: 'S1', name_fr: 'Un', name_en: 'One', order: 1, question_count: 3 },
      { code: 'S2', name_fr: 'Deux', question_count: 0 },
    ]);
    expect(tour).toMatchObject({ file: 'tour.questions.json', question_count: 0 });
    expect(taxonomy.exams).toHaveLength(1);
  });

  it('garde le blueprint et les réglages d’un examen qui existe déjà', () => {
    const { taxonomy, updated } = mergeTaxonomy(base(), {
      exams: [{ code: 'EX', course_code: 'PY', name_fr: 'Examen', source_works: ['AUTRE'] }],
    });
    expect(updated).toEqual(['Examen EX']);
    expect(taxonomy.exams[0]).toMatchObject({ name_fr: 'Examen', source_works: ['DOC'] });
  });

  it('refuse un code rattaché à un autre parent et les éléments illisibles', () => {
    const { conflicts } = mergeTaxonomy(base(), {
      domains: 'DEV',
      courses: [{ code: 'PY', domain_code: 'SEC' }, null, { name_fr: 'Sans code' }],
      works: [{ code: 'DOC', course_code: 'PY', sections: [null] }],
      simu_exams: [{ code: 'BLANC', exam_code: 'AUTRE' }],
    });
    expect(conflicts).toEqual([
      'domains : tableau attendu.',
      'Cours PY : déjà rattaché à « DEV », le fichier indique « SEC ».',
      'courses : élément 2 illisible (code, mots-clés ou sections).',
      'courses : élément 3 illisible (code, mots-clés ou sections).',
      'works : élément 1 illisible (code, mots-clés ou sections).',
      'Examen blanc BLANC : déjà rattaché à « EX », le fichier indique « AUTRE ».',
    ]);
  });

  it('une deuxième fusion du même fichier ne change rien', () => {
    const file = { domains: [{ code: 'NET', name_fr: 'Réseau', keywords: ['tcp'] }] };
    const once = mergeTaxonomy(base(), file).taxonomy;
    expect(mergeTaxonomy(once, file)).toMatchObject({ taxonomy: once, created: [], updated: [] });
  });
});
