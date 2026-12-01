import { describe, expect, it } from 'vitest';
import {
  availableQuestions,
  buildQuiz,
  drawQuestions,
  effectiveCount,
  endsSegment,
  estimateSeconds,
  filterQuestions,
  segmentCount,
  segmentOf,
  shuffle,
  shuffleOptions,
  sourceQuestions,
  splitIntoSegments,
  timeLimitFor,
} from '../../src/domain/quizEngine.js';
import { makeQuestion, makeQuestions, seededRandom } from '../helpers.js';

const bank = [
  makeQuestion(1, { category: 'javascript', difficulty: 'facile' }),
  makeQuestion(2, { category: 'javascript', difficulty: 'moyen' }),
  makeQuestion(3, { category: 'react', difficulty: 'difficile' }),
  makeQuestion(4, { category: 'react', difficulty: 'moyen' }),
];

describe('filtrage des questions', () => {
  it('filtre par catégorie et par difficulté', () => {
    expect(filterQuestions(bank, { category: 'react' }).map((q) => q.id)).toEqual([
      'q-003',
      'q-004',
    ]);
    expect(filterQuestions(bank, { difficulty: 'moyen' }).map((q) => q.id)).toEqual([
      'q-002',
      'q-004',
    ]);
  });

  it('« mixte » et l’absence de critère gardent toutes les questions (RG-15)', () => {
    expect(filterQuestions(bank, { difficulty: 'mixte' })).toHaveLength(4);
    expect(filterQuestions(bank)).toHaveLength(4);
  });

  it('prend les questions de la source : une catégorie, toutes, ou un import', () => {
    expect(sourceQuestions(null, bank)).toEqual([]);
    expect(sourceQuestions({ type: 'banque', category: null }, bank)).toHaveLength(4);
    expect(sourceQuestions({ type: 'banque', category: 'javascript' }, bank)).toHaveLength(2);
    const imported = [makeQuestion(9)];
    expect(sourceQuestions({ type: 'import', questions: imported }, bank)).toBe(imported);
    expect(availableQuestions({ type: 'banque', category: 'react' }, bank, 'moyen')).toEqual([
      bank[3],
    ]);
  });
});

describe('tirage et mélange', () => {
  it('shuffle ne modifie pas la liste d’origine et garde les mêmes éléments', () => {
    const items = [1, 2, 3, 4, 5];
    const result = shuffle(items, seededRandom(1));
    expect(items).toEqual([1, 2, 3, 4, 5]);
    expect([...result].sort()).toEqual([1, 2, 3, 4, 5]);
  });

  it('le mélange des propositions recalcule correctIndex (RG-03)', () => {
    const question = makeQuestion(1, { correctIndex: 2 });
    for (let seed = 1; seed < 30; seed += 1) {
      const shuffled = shuffleOptions(question, seededRandom(seed));
      expect(shuffled.options[shuffled.correctIndex]).toBe(question.options[2]);
      expect([...shuffled.options].sort()).toEqual([...question.options].sort());
    }
  });

  it('tire le nombre demandé, ou tout si moins de questions sont disponibles (RG-01, RG-02)', () => {
    const pool = makeQuestions(30);
    expect(drawQuestions(pool, 10, seededRandom())).toHaveLength(10);
    expect(drawQuestions(pool, 50, seededRandom())).toHaveLength(30);
    expect(drawQuestions(pool, 0, seededRandom())).toHaveLength(30);
    expect(new Set(drawQuestions(pool, 20, seededRandom()).map((q) => q.id)).size).toBe(20);
  });

  it('buildQuiz est déterministe avec le même générateur', () => {
    const pool = makeQuestions(30);
    const a = buildQuiz(pool, { questionCount: 10 }, seededRandom(7));
    const b = buildQuiz(pool, { questionCount: 10 }, seededRandom(7));
    expect(a).toEqual(b);
    expect(a).toHaveLength(10);
  });

  it('effectiveCount : 0 signifie toutes les questions', () => {
    expect(effectiveCount(7, 10)).toBe(7);
    expect(effectiveCount(30, 0)).toBe(30);
  });
});

describe('tranches (RG-24, RG-25)', () => {
  it('100 questions en tranches de 20 donnent 5 tranches', () => {
    expect(segmentCount(100, 20)).toBe(5);
    expect(splitIntoSegments(makeQuestions(100), 20).map((s) => s.length)).toEqual([
      20, 20, 20, 20, 20,
    ]);
  });

  it('la dernière tranche peut être plus courte ; « aucune » donne une seule tranche', () => {
    expect(segmentCount(45, 20)).toBe(3);
    expect(splitIntoSegments(makeQuestions(45), 20).map((s) => s.length)).toEqual([20, 20, 5]);
    expect(segmentCount(45, 0)).toBe(1);
    expect(splitIntoSegments(makeQuestions(3), 0)).toHaveLength(1);
    expect(splitIntoSegments([], 0)).toEqual([]);
    expect(segmentCount(0, 20)).toBe(0);
  });

  it('calcule le numéro de tranche d’une question', () => {
    expect(segmentOf(0, 20)).toBe(1);
    expect(segmentOf(19, 20)).toBe(1);
    expect(segmentOf(20, 20)).toBe(2);
    expect(segmentOf(99, 20)).toBe(5);
    expect(segmentOf(57, 0)).toBe(1);
  });

  it('détecte la fin d’une tranche, sauf pour la dernière', () => {
    expect(endsSegment(19, 100, 20)).toBe(true);
    expect(endsSegment(18, 100, 20)).toBe(false);
    expect(endsSegment(99, 100, 20)).toBe(false);
    expect(endsSegment(9, 10, 0)).toBe(false);
  });
});

describe('temps (RG-04, RG-16)', () => {
  it('30 s par question, 20 s en difficile, null sans chrono', () => {
    expect(timeLimitFor(makeQuestion(1, { difficulty: 'facile' }), true)).toBe(30);
    expect(timeLimitFor(makeQuestion(1, { difficulty: 'difficile' }), true)).toBe(20);
    expect(timeLimitFor(makeQuestion(1), false)).toBeNull();
  });

  it('estime la durée : questions × temps limite, ou × 20 s sans chrono', () => {
    const pool = makeQuestions(30);
    expect(estimateSeconds(pool, 10, true)).toBe(300);
    expect(estimateSeconds(pool, 10, false)).toBe(200);
    expect(estimateSeconds([], 10, true)).toBe(0);
    const mixed = [makeQuestion(1), makeQuestion(2, { difficulty: 'difficile' })];
    expect(estimateSeconds(mixed, 0, true)).toBe(50);
  });
});
