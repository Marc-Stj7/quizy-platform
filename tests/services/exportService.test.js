import { describe, expect, it, vi } from 'vitest';
import { parseCsv } from '../../src/services/csv.js';
import {
  RESULT_CSV_HEADER,
  downloadFile,
  exportFileName,
  exportQuestions,
  exportResult,
  questionsToCsv,
  questionsToJson,
  resultToCsv,
  resultToJson,
} from '../../src/services/exportService.js';
import { CSV_HEADER } from '../../src/services/importService.js';
import { makeQuestion, T0 } from '../helpers.js';

const result = {
  quiz: { title: 'JavaScript', source: 'banque', category: 'javascript' },
  settings: { difficulty: 'moyen', timerEnabled: true },
  startedAt: '2026-11-27T14:30:00.000Z',
  finishedAt: '2026-11-27T14:39:58.500Z',
  playSeconds: 418,
  pauseSeconds: 0,
  pauses: [],
  score: 25,
  maxScore: 40,
  correctCount: 1,
  total: 2,
  percentage: 50,
  passThreshold: 50,
  passed: true,
  message: 'Bien joué',
  segments: [{ segment: 1, correct: 1, total: 2 }],
  answers: [
    {
      questionId: 'js-011',
      question: 'Que renvoie typeof null ?',
      options: ['"null"', '"object"', '"undefined"', '"number"'],
      correctIndex: 1,
      choiceIndex: 1,
      correct: true,
      timedOut: false,
      seconds: 6,
      points: 25,
      segment: 1,
      difficulty: 'moyen',
      explanation: '',
      answeredAt: '2026-11-27T14:30:12.400Z',
    },
    {
      questionId: 'js-012',
      question: '=SOMME(A1) ?',
      options: ['a', 'filter()', 'c', 'd'],
      correctIndex: 1,
      choiceIndex: null,
      correct: false,
      timedOut: true,
      seconds: 30,
      points: 0,
      segment: 1,
      difficulty: 'moyen',
      explanation: '',
      answeredAt: '2026-11-27T14:30:33.000Z',
    },
  ],
};

describe('noms de fichier (RG-27)', () => {
  it('quiz-<type>-<AAAAMMJJ-HHMMSS>.<extension>', () => {
    const local = new Date(2026, 10, 27, 14, 32, 5).getTime();
    expect(exportFileName('resultats', 'json', local)).toBe('quiz-resultats-20261127-143205.json');
  });
});

describe('contenu des fichiers', () => {
  it('questions JSON au format d’import, sans les points', () => {
    const data = JSON.parse(
      questionsToJson([makeQuestion(1)], { title: 'T', passThreshold: 60, now: T0 }),
    );
    expect(data).toMatchObject({
      format: 'react-quiz/questions',
      version: 1,
      title: 'T',
      passThreshold: 60,
      createdAt: '2026-11-27T14:30:00.000Z',
    });
    expect(data.questions[0]).not.toHaveProperty('points');
  });

  it('questions CSV avec l’en-tête et la lettre de la bonne réponse', () => {
    const rows = parseCsv(questionsToCsv([makeQuestion(1, { correctIndex: 2 })])).map(
      (r) => r.cells,
    );
    expect(rows[0]).toEqual(CSV_HEADER);
    expect(rows[1][7]).toBe('C');
  });

  it('résultat JSON horodaté, sans les champs calculés pour l’affichage (RG-28)', () => {
    const data = JSON.parse(resultToJson(result, T0));
    expect(data.format).toBe('react-quiz/resultats');
    expect(data.exportedAt).toBe('2026-11-27T14:30:00.000Z');
    expect(data.answers[0].answeredAt).toBe('2026-11-27T14:30:12.400Z');
    expect(data).not.toHaveProperty('message');
    expect(data).not.toHaveProperty('segments');
  });

  it('résultat CSV : une ligne par question, formules neutralisées (FORMATS §4, R10)', () => {
    const rows = parseCsv(resultToCsv(result)).map((r) => r.cells);
    expect(rows[0]).toEqual(RESULT_CSV_HEADER);
    expect(rows[1]).toEqual([
      '1',
      '1',
      'Que renvoie typeof null ?',
      '"object"',
      '"object"',
      'oui',
      'non',
      '6',
      '25',
      '2026-11-27T14:30:12.400Z',
    ]);
    expect(rows[2].slice(2, 7)).toEqual(["'=SOMME(A1) ?", '', 'filter()', 'non', 'oui']);
  });
});

describe('téléchargement', () => {
  it('crée un lien de téléchargement à partir d’un Blob', () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:fichier');
    const revokeObjectURL = vi.spyOn(URL, 'revokeObjectURL');
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    downloadFile('contenu', 'test.json', 'application/json');
    expect(createObjectURL).toHaveBeenCalledWith(expect.any(Blob));
    expect(click).toHaveBeenCalledOnce();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:fichier');
  });

  it('exportQuestions et exportResult renvoient le nom du fichier', () => {
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const local = new Date(2026, 10, 27, 9, 0, 0).getTime();
    expect(exportQuestions([makeQuestion(1)], 'csv', {}, local)).toBe(
      'quiz-questions-20261127-090000.csv',
    );
    expect(exportQuestions([makeQuestion(1)], 'json', { title: 'T' }, local)).toMatch(/\.json$/);
    expect(exportResult(result, 'csv', local)).toBe('quiz-resultats-20261127-090000.csv');
    expect(exportResult(result, 'json', local)).toMatch(/^quiz-resultats-.*\.json$/);
  });
});
