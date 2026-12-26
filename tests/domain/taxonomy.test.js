import { describe, expect, it } from 'vitest';
import { coverage, coverageFromCounts } from '../../src/domain/exams.js';
import { countMismatches, hasCounts, sourcesOf, withCounts } from '../../src/domain/taxonomy.js';
import { cehBanks, cehExam, cehTaxonomy, q } from '../helpers.js';

const work = {
  code: 'W',
  course_code: 'JAVA',
  sections: [{ code: 'A' }, { code: 'B' }, { code: 'C' }],
};
const questions = [
  q({ id: '1', section_code: 'A' }),
  q({ id: '2', section_code: 'A' }),
  q({ id: '3', section_code: 'B' }),
  q({ id: '4', section_code: null }),
];

describe('nombre de questions dans la taxonomie', () => {
  it('compte les questions de l’œuvre et de chaque section, même vide', () => {
    const counted = withCounts(work, questions);
    expect(counted.question_count).toBe(4);
    expect(counted.sections.map((s) => [s.code, s.question_count])).toEqual([
      ['A', 2],
      ['B', 1],
      ['C', 0],
    ]);
    expect(work).not.toHaveProperty('question_count');
  });

  it('reconnaît une œuvre dont tous les nombres sont connus', () => {
    expect(hasCounts(work)).toBe(false);
    expect(hasCounts(withCounts(work, questions))).toBe(true);
    expect(hasCounts({ ...work, question_count: 4 })).toBe(false);
    expect(hasCounts({ code: 'V', question_count: 0 })).toBe(true);
  });

  it('signale les nombres faux, et ignore ceux qui ne sont pas écrits', () => {
    const counted = withCounts(work, questions);
    expect(countMismatches(counted, questions)).toEqual([]);
    expect(countMismatches(work, questions)).toEqual([]);
    expect(countMismatches(counted, questions.slice(1))).toEqual([
      { where: 'Œuvre W', declared: 4, actual: 3 },
      { where: 'Œuvre W section A', declared: 2, actual: 1 },
    ]);
  });

  it('additionne les œuvres d’un même cours pour l’accueil', () => {
    const works = [
      { code: 'W1', course_code: 'JAVA', question_count: 4 },
      { code: 'W2', course_code: 'JAVA', question_count: 6 },
      { code: 'W3', course_code: 'HTML-CSS', question_count: 5 },
      { code: 'W4', course_code: 'VIDE', question_count: 0 },
    ];
    expect(sourcesOf({ works })).toEqual([
      { category: 'java', count: 10 },
      { category: 'html-css', count: 5 },
    ]);
    expect(sourcesOf({})).toEqual([]);
  });
});

describe('couverture calculée sans lire les banques (RG-63)', () => {
  it('donne le même résultat que la lecture de la banque CEH', () => {
    const exam = { ...cehExam(), source_works: ['CEH-312-50'] };
    const works = cehTaxonomy().works;
    expect(coverageFromCounts(exam, works)).toEqual({
      ...coverage(exam, cehBanks()),
      exact: true,
    });
  });

  it('compte aussi les questions sans section quand le sélecteur prend toute l’œuvre', () => {
    const exam = {
      question_count: 4,
      source_works: ['W', 'ABSENTE'],
      blueprint: [
        {
          group_code: 'G1',
          weight_percent: 50,
          selectors: [{ work_code: 'W', section_codes: ['A'] }],
        },
        { group_code: 'G2', weight_percent: 50, selectors: [{ work_code: 'W' }] },
      ],
    };
    const cov = coverageFromCounts(exam, [withCounts(work, questions)]);
    expect(cov.rows.map((r) => r.available)).toEqual([2, 2]);
    expect(cov.exact).toBe(true);
  });

  it('annonce un minimum quand un sélecteur choisit par mots-clés', () => {
    const exam = {
      question_count: 4,
      source_works: ['W'],
      blueprint: [
        {
          group_code: 'G1',
          weight_percent: 100,
          selectors: [{ work_code: 'W', keywords: ['nmap'] }],
        },
      ],
    };
    const cov = coverageFromCounts(exam, [withCounts(work, questions)]);
    expect(cov).toMatchObject({ available: 0, exact: false });
  });
});
