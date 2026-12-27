import { beforeEach, describe, expect, it } from 'vitest';
import { CATEGORIES, DIFFICULTIES } from '../../src/domain/constants.js';
import { BANKS_URL, clearBankCache } from '../../src/services/bankService.js';
import { loadCategory, loadSources, toQuizQuestion } from '../../src/services/questionService.js';
import { filesRead, servePublicBanks } from '../helpers.js';

beforeEach(() => clearBankCache());

describe('sources de l’accueil (UC-01, UC-15)', () => {
  it('donne les catégories et leurs nombres en lisant seulement la taxonomie', async () => {
    const fetchFn = servePublicBanks();
    const sources = await loadSources(fetchFn);
    expect(fetchFn.mock.calls.map(([url]) => url)).toEqual([`${BANKS_URL}taxonomy.json`]);
    expect(Object.fromEntries(sources.map((s) => [s.category, s.count]))).toEqual({
      ceh: 95,
      javascript: 30,
      react: 30,
      'html-css': 30,
      culture: 30,
      sysadmin: 400,
      pentest: 677,
    });
  });

  it('annonce le nombre exact de questions de chaque catégorie', async () => {
    const fetchFn = servePublicBanks();
    for (const { category, count } of await loadSources(fetchFn)) {
      expect(await loadCategory(category, fetchFn), category).toHaveLength(count);
    }
  });

  it('échoue si un fichier est absent ou invalide', async () => {
    await expect(loadSources(async () => ({ ok: false, status: 404 }))).rejects.toThrow('404');
    const broken = servePublicBanks({ 'taxonomy.json': { format: 'x' } });
    await expect(loadSources(broken)).rejects.toThrow('taxonomy.json invalide');
  });
});

describe('questions d’une catégorie', () => {
  it('ne lit que les œuvres de la catégorie, dans l’ordre de la taxonomie', async () => {
    const fetchFn = servePublicBanks();
    const questions = await loadCategory('sysadmin', fetchFn);
    expect(questions).toHaveLength(400);
    expect(questions.every((q) => q.category === 'sysadmin')).toBe(true);
    expect(filesRead(fetchFn)).toEqual([
      'taxonomy.json',
      'sysadmin-bases.questions.json',
      'sysadmin-prod.questions.json',
    ]);
  });

  it('garde les 120 questions v1 : 4 catégories × 3 difficultés × 10', async () => {
    const fetchFn = servePublicBanks();
    for (const category of ['javascript', 'react', 'html-css', 'culture']) {
      const questions = await loadCategory(category, fetchFn);
      for (const difficulty of Object.keys(DIFFICULTIES)) {
        const count = questions.filter((q) => q.difficulty === difficulty).length;
        expect(count, `${category} / ${difficulty}`).toBe(10);
      }
    }
  });

  it('« Toutes les catégories » : identifiants uniques, catégorie connue, 4 propositions, explication', async () => {
    const questions = await loadCategory(null, servePublicBanks());
    expect(questions).toHaveLength(1292);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    for (const q of questions) {
      expect(Object.keys(CATEGORIES), q.id).toContain(q.category);
      expect(q.options, q.id).toHaveLength(4);
      expect(q.explanation.length, q.id).toBeGreaterThan(0);
      expect(q.points, q.id).toBe(DIFFICULTIES[q.difficulty].points);
    }
  });

  it('signale une banque invalide', async () => {
    const fetchFn = servePublicBanks({ 'react-bases.questions.json': { questions: [] } });
    await expect(loadCategory('react', fetchFn)).rejects.toThrow('Banque REACT-BASES invalide');
  });
});

describe('toQuizQuestion', () => {
  const v2 = {
    id: 'Q-1',
    difficulty: 'difficile',
    question_en: 'Which port?',
    options_en: ['21', '22', '23', '25'],
    question_fr: null,
    options_fr: null,
    explanation_en: 'SSH uses 22.',
    correct_answer_index: 1,
  };

  it('convertit vers le format du quiz, avec repli sur l’autre langue (RG-34)', () => {
    expect(toQuizQuestion(v2, 'CEH')).toEqual({
      id: 'Q-1',
      category: 'ceh',
      difficulty: 'difficile',
      question: 'Which port?',
      options: ['21', '22', '23', '25'],
      correctIndex: 1,
      explanation: 'SSH uses 22.',
      points: 30,
    });
  });

  it('donne une explication vide quand la banque n’en a pas', () => {
    expect(toQuizQuestion({ ...v2, explanation_en: null }, 'CEH').explanation).toBe('');
  });
});
