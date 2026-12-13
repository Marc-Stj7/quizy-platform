import { describe, expect, it } from 'vitest';
import { appreciation, groupStats, mastery, scoreSession } from '../../src/domain/scoring.js';
import { mulberry32, newSeed, shuffle } from '../../src/domain/random.js';
import { languagesOf, pick, pickOptions } from '../../src/domain/i18n.js';
import { readJson } from '../helpers.js';

const rules = readJson('tests/fixtures/rules/exams.json');

describe('mastery (RG-37)', () => {
  it.each(rules.mastery)(
    '$answered/$correct/$dontKnow → $expected',
    ({ answered, correct, dontKnow, expected }) => {
      expect(mastery({ answered, correct, dontKnow })).toBe(expected);
    },
  );
});

describe('scoreSession (RG-13)', () => {
  it('verdict au seuil inclus', () => {
    const items = [
      { answered: true, correct: true },
      { answered: true, correct: false },
    ];
    expect(scoreSession(items, 50)).toMatchObject({
      total: 2,
      correct: 1,
      percent: 50,
      passed: true,
    });
    expect(scoreSession(items, 51).passed).toBe(false);
  });
  it('session vide', () => {
    expect(scoreSession([]).percent).toBe(0);
  });
  it('compte les quadrants', () => {
    const r = scoreSession([
      { answered: true, correct: true, dontKnow: false },
      { answered: true, correct: true, dontKnow: true },
      { answered: false, correct: false, dontKnow: false },
    ]);
    expect(r.mastery).toEqual({ mastered: 1, lucky: 1, confused: 0, gap: 1 });
    expect(r.percent).toBe(66.7);
  });
  it('statistiques par groupe, y compris plusieurs clés', () => {
    const g = groupStats(
      [
        { answered: true, correct: true, k: ['a', 'b'] },
        { answered: true, correct: false, k: 'a' },
        { answered: false, correct: false, k: null },
      ],
      (i) => i.k,
    );
    expect(g).toEqual({
      a: { questions: 2, correct: 1, percent: 50 },
      b: { questions: 1, correct: 1, percent: 100 },
    });
  });
  it('appréciation (RG-09)', () => {
    expect(appreciation(85)).toBe('Excellent !');
    expect(appreciation(50)).toBe('Bien joué');
    expect(appreciation(10)).toBe('Continue tes efforts');
  });
});

describe('random (RG-66)', () => {
  it('mulberry32 est déterministe et dans [0, 1)', () => {
    const a = mulberry32(42);
    const b = mulberry32(42);
    const xs = [a(), a(), a()];
    expect([b(), b(), b()]).toEqual(xs);
    expect(xs.every((x) => x >= 0 && x < 1)).toBe(true);
  });
  it("shuffle ne modifie pas l'entrée et garde les éléments", () => {
    const src = [1, 2, 3, 4, 5];
    const out = shuffle(src, mulberry32(1));
    expect(src).toEqual([1, 2, 3, 4, 5]);
    expect([...out].sort()).toEqual(src);
  });
  it('newSeed renvoie un entier positif sur 31 bits', () => {
    const s = newSeed(mulberry32(3));
    expect(Number.isInteger(s) && s >= 0 && s < 2 ** 31).toBe(true);
    expect(Number.isInteger(newSeed())).toBe(true);
  });
});

describe('i18n (RG-34)', () => {
  const bi = {
    question_en: 'Q?',
    options_en: ['a', 'b', 'c', 'd'],
    question_fr: 'Q ?',
    options_fr: ['A', 'B', 'C', 'D'],
    explanation_fr: 'E',
  };
  it('langue demandée', () => {
    expect(pick(bi, 'question', 'en')).toEqual({ text: 'Q?', lang: 'en', fallback: false });
    expect(pickOptions(bi, 'fr')).toEqual(['A', 'B', 'C', 'D']);
  });
  it("repli sur l'autre langue", () => {
    expect(pick(bi, 'explanation', 'en')).toEqual({ text: 'E', lang: 'fr', fallback: true });
    expect(pick({ question_fr: 'x', options_fr: [] }, 'question', 'en').fallback).toBe(true);
  });
  it('champ absent dans les deux langues', () => {
    expect(pick(bi, 'context', 'fr')).toEqual({ text: null, lang: 'fr', fallback: false });
  });
  it('langues complètes', () => {
    expect(languagesOf(bi)).toEqual(['en', 'fr']);
    expect(languagesOf({ question_fr: 'x', options_fr: ['a'] })).toEqual(['fr']);
  });
});

describe('vecteur de référence mulberry32 (P4, portage Java)', () => {
  it.each(rules.mulberry32)('graine $seed', ({ seed, first_values_x1e9 }) => {
    const r = mulberry32(seed);
    expect(first_values_x1e9.map(() => Math.floor(r() * 1e9))).toEqual(first_values_x1e9);
  });
});
