import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CATEGORIES, DIFFICULTIES } from '../../src/domain/constants.js';
import { BANKS_URL, clearBankCache } from '../../src/services/bankService.js';
import { loadBank, toQuizQuestion } from '../../src/services/questionService.js';
import { readJson } from '../helpers.js';

/** Faux `fetch` qui sert les fichiers de public/banks/. */
const servePublicBanks = () =>
  vi.fn(async (url) => {
    const file = url.slice(BANKS_URL.length);
    try {
      const data = readJson(`public/banks/${file}`);
      return { ok: true, status: 200, json: async () => data };
    } catch {
      return { ok: false, status: 404 };
    }
  });

beforeEach(() => clearBankCache());

describe('banque intégrée (UC-15)', () => {
  it('charge toutes les œuvres de la taxonomie depuis le chemin de base de l’application', async () => {
    const fetchFn = servePublicBanks();
    const questions = await loadBank(fetchFn);
    const taxonomy = readJson('public/banks/taxonomy.json');
    expect(fetchFn).toHaveBeenCalledTimes(1 + taxonomy.works.length);
    expect(fetchFn.mock.calls[0][0]).toBe(`${BANKS_URL}taxonomy.json`);
    expect(new Set(questions.map((q) => q.id)).size).toBe(questions.length);
    const ceh = readJson('public/banks/ceh-312-50.questions.json').questions.length;
    expect(questions.length).toBe(120 + ceh + 400 + 677);
    expect(questions.filter((q) => q.category === 'sysadmin')).toHaveLength(400);
    expect(questions.filter((q) => q.category === 'pentest')).toHaveLength(677);
  });

  it('garde les 120 questions v1 : 4 catégories × 3 difficultés × 10', async () => {
    const questions = await loadBank(servePublicBanks());
    for (const category of ['javascript', 'react', 'html-css', 'culture']) {
      for (const difficulty of Object.keys(DIFFICULTIES)) {
        const count = questions.filter(
          (q) => q.category === category && q.difficulty === difficulty,
        ).length;
        expect(count, `${category} / ${difficulty}`).toBe(10);
      }
    }
  });

  it('chaque question a une catégorie connue, 4 propositions, une explication et ses points', async () => {
    for (const q of await loadBank(servePublicBanks())) {
      expect(Object.keys(CATEGORIES), q.id).toContain(q.category);
      expect(q.options, q.id).toHaveLength(4);
      expect(q.explanation.length, q.id).toBeGreaterThan(0);
      expect(q.points, q.id).toBe(DIFFICULTIES[q.difficulty].points);
    }
  });

  it('échoue si un fichier est absent ou invalide', async () => {
    await expect(loadBank(async () => ({ ok: false, status: 404 }))).rejects.toThrow('404');
    const broken = vi.fn(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ format: 'x' }),
    }));
    await expect(loadBank(broken)).rejects.toThrow('taxonomy.json invalide');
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
