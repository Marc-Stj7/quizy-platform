import { describe, expect, it } from 'vitest';
import {
  answerPoints,
  appreciation,
  computeResult,
  isCorrect,
  isPassed,
  pauseSeconds,
  percentageOf,
  segmentStats,
} from '../../src/domain/scoring.js';
import { T0 } from '../helpers.js';

describe('points d’une réponse (RG-05 à RG-07)', () => {
  it('donne 10, 20 ou 30 points selon la difficulté', () => {
    const base = { correct: true, seconds: 15, timerEnabled: true };
    expect(answerPoints({ ...base, difficulty: 'facile' })).toBe(10);
    expect(answerPoints({ ...base, difficulty: 'moyen' })).toBe(20);
    expect(answerPoints({ ...base, difficulty: 'difficile' })).toBe(30);
  });

  it('ajoute 5 points de bonus sous 10 secondes, chrono activé seulement (RG-06)', () => {
    const fast = { difficulty: 'moyen', correct: true, seconds: 9 };
    expect(answerPoints({ ...fast, timerEnabled: true })).toBe(25);
    expect(answerPoints({ ...fast, timerEnabled: false })).toBe(20);
    expect(answerPoints({ ...fast, seconds: 10, timerEnabled: true })).toBe(20);
  });

  it('donne 0 point pour une mauvaise réponse, même rapide', () => {
    expect(
      answerPoints({ difficulty: 'difficile', correct: false, seconds: 2, timerEnabled: true }),
    ).toBe(0);
  });

  it('isCorrect : un temps écoulé (null) n’est jamais juste', () => {
    expect(isCorrect(1, 1)).toBe(true);
    expect(isCorrect(0, 1)).toBe(false);
    expect(isCorrect(null, 0)).toBe(false);
  });
});

describe('verdict et appréciation (RG-09, RG-13)', () => {
  it('verdict à 49 %, 50 % et 51 % avec le seuil de 50 %', () => {
    expect(isPassed(49)).toBe(false);
    expect(isPassed(50)).toBe(true);
    expect(isPassed(51)).toBe(true);
    expect(isPassed(59, 60)).toBe(false);
  });

  it('messages d’appréciation', () => {
    expect(appreciation(0)).toBe('Continue tes efforts');
    expect(appreciation(49)).toBe('Continue tes efforts');
    expect(appreciation(50)).toBe('Bien joué');
    expect(appreciation(79)).toBe('Bien joué');
    expect(appreciation(80)).toBe('Excellent !');
    expect(appreciation(100)).toBe('Excellent !');
  });

  it('pourcentage arrondi à l’entier', () => {
    expect(percentageOf(14, 20)).toBe(70);
    expect(percentageOf(1, 3)).toBe(33);
    expect(percentageOf(0, 0)).toBe(0);
  });
});

describe('bilan et durées', () => {
  it('compte les bonnes réponses par tranche', () => {
    const answers = [
      { segment: 2, correct: true },
      { segment: 1, correct: true },
      { segment: 1, correct: false },
      { segment: 2, correct: true },
    ];
    expect(segmentStats(answers)).toEqual([
      { segment: 1, correct: 1, total: 2 },
      { segment: 2, correct: 2, total: 2 },
    ]);
  });

  it('plafonne une pause à 10 minutes (RG-25)', () => {
    expect(pauseSeconds(T0, T0 + 180_000)).toBe(180);
    expect(pauseSeconds(T0, T0 + 900_000)).toBe(600);
  });
});

describe('computeResult', () => {
  const answer = (overrides) => ({
    questionId: 'q',
    question: 'Q ?',
    options: ['a', 'b', 'c', 'd'],
    correctIndex: 1,
    choiceIndex: 1,
    timedOut: false,
    seconds: 12,
    segment: 1,
    difficulty: 'moyen',
    explanation: '',
    answeredAt: new Date(T0).toISOString(),
    ...overrides,
  });

  const game = {
    quiz: { title: 'JavaScript', source: 'banque', category: 'javascript' },
    settings: { timerEnabled: true, difficulty: 'moyen' },
    startedAt: T0,
    finishedAt: T0 + 10 * 60_000,
    pauses: [{ afterSegment: 1, startedAt: T0 + 60_000, endedAt: T0 + 240_000 }],
    answers: [
      answer({ seconds: 6 }),
      answer({ choiceIndex: 0, segment: 1 }),
      answer({ segment: 2, difficulty: 'difficile' }),
      answer({ segment: 2, choiceIndex: null, timedOut: true, seconds: 30 }),
    ],
  };

  it('calcule score, maximum, pourcentage, verdict et message', () => {
    const result = computeResult(game);
    expect(result.score).toBe(25 + 0 + 30 + 0);
    expect(result.maxScore).toBe(20 + 20 + 30 + 20);
    expect(result.correctCount).toBe(2);
    expect(result.total).toBe(4);
    expect(result.percentage).toBe(50);
    expect(result.passThreshold).toBe(50);
    expect(result.passed).toBe(true);
    expect(result.message).toBe('Bien joué');
    expect(result.segments).toEqual([
      { segment: 1, correct: 1, total: 2 },
      { segment: 2, correct: 1, total: 2 },
    ]);
  });

  it('exclut les pauses du temps de jeu et horodate en ISO', () => {
    const result = computeResult(game);
    expect(result.pauseSeconds).toBe(180);
    expect(result.playSeconds).toBe(600 - 180);
    expect(result.startedAt).toBe('2026-11-27T14:30:00.000Z');
    expect(result.pauses[0]).toEqual({
      afterSegment: 1,
      startedAt: '2026-11-27T14:31:00.000Z',
      endedAt: '2026-11-27T14:34:00.000Z',
      seconds: 180,
    });
  });

  it('recalcule la justesse et les points, même si les réponses disent le contraire (R9)', () => {
    const forged = computeResult({
      ...game,
      passThreshold: 60,
      answers: [answer({ choiceIndex: 0, correct: true, points: 999 })],
    });
    expect(forged.answers[0].correct).toBe(false);
    expect(forged.score).toBe(0);
    expect(forged.passed).toBe(false);
    expect(forged.passThreshold).toBe(60);
  });

  it('n’attribue aucun bonus quand le chrono est désactivé', () => {
    const result = computeResult({
      ...game,
      settings: { timerEnabled: false },
      answers: [answer({ seconds: 3 })],
    });
    expect(result.score).toBe(20);
  });
});
