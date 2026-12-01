import { describe, expect, it } from 'vitest';
import {
  clearHighScores,
  highScoreCategory,
  isValidPseudo,
  loadHighScores,
  qualifiesForHighScore,
  saveHighScore,
  topScores,
} from '../../src/services/storageService.js';

const KEY = 'react-quiz:highscores';

const entry = (overrides = {}) => ({
  pseudo: 'Alex',
  score: 100,
  percentage: 80,
  difficulty: 'moyen',
  category: 'javascript',
  date: '2026-11-24T10:00:00.000Z',
  ...overrides,
});

describe('pseudo (RG-11)', () => {
  it('3 à 20 caractères : lettres accentuées, chiffres, tiret et espace', () => {
    expect(isValidPseudo('Léa')).toBe(true);
    expect(isValidPseudo('Jean-Marc 2')).toBe(true);
    expect(isValidPseudo('ab')).toBe(false);
    expect(isValidPseudo('a'.repeat(21))).toBe(false);
    expect(isValidPseudo('<script>')).toBe(false);
    expect(isValidPseudo(42)).toBe(false);
  });
});

describe('catégorie de classement (RG-10)', () => {
  it('catégorie de la banque, « toutes » ou « importe »', () => {
    expect(highScoreCategory({ source: 'banque', category: 'react' })).toBe('react');
    expect(highScoreCategory({ source: 'banque', category: null })).toBe('toutes');
    expect(highScoreCategory({ source: 'import', category: 'importe' })).toBe('importe');
  });
});

describe('lecture validée du localStorage (R4)', () => {
  it('renvoie une liste vide si la donnée est absente, illisible ou d’un mauvais type', () => {
    expect(loadHighScores()).toEqual([]);
    localStorage.setItem(KEY, '{ cassé');
    expect(loadHighScores()).toEqual([]);
    localStorage.setItem(KEY, '{"pseudo":"Alex"}');
    expect(loadHighScores()).toEqual([]);
  });

  it('ignore les entrées corrompues et les champs inconnus', () => {
    localStorage.setItem(
      KEY,
      JSON.stringify([
        entry(),
        entry({ score: -5 }),
        entry({ score: 1.5 }),
        entry({ pseudo: 'x' }),
        entry({ date: 'hier' }),
        entry({ difficulty: 'expert' }),
        entry({ percentage: 101 }),
        null,
        { ...entry({ pseudo: 'Sam' }), admin: true },
      ]),
    );
    const scores = loadHighScores();
    expect(scores.map((s) => s.pseudo)).toEqual(['Alex', 'Sam']);
    expect(scores[1]).not.toHaveProperty('admin');
  });

  it('un stockage indisponible ne fait pas planter l’application', () => {
    const broken = {
      getItem() {
        throw new Error('refusé');
      },
      setItem() {
        throw new Error('plein');
      },
      removeItem() {
        throw new Error('refusé');
      },
    };
    expect(loadHighScores(broken)).toEqual([]);
    expect(saveHighScore(entry(), broken).ok).toBe(false);
    expect(() => clearHighScores(broken)).not.toThrow();
  });
});

describe('top 10 par catégorie', () => {
  it('enregistre, trie et garde 10 scores par catégorie', () => {
    for (let i = 1; i <= 12; i += 1) {
      expect(saveHighScore(entry({ pseudo: `Joueur ${i}`, score: i * 10 })).ok).toBe(true);
    }
    saveHighScore(entry({ pseudo: 'Reactif', category: 'react', score: 5 }));
    const js = topScores('javascript');
    expect(js).toHaveLength(10);
    expect(js[0]).toMatchObject({ pseudo: 'Joueur 12', score: 120 });
    expect(js[9].score).toBe(30);
    expect(topScores('react')).toHaveLength(1);
  });

  it('à égalité, le score le plus ancien passe devant', () => {
    saveHighScore(entry({ pseudo: 'Récent', date: '2026-11-26T10:00:00.000Z' }));
    saveHighScore(entry({ pseudo: 'Ancien', date: '2026-11-20T10:00:00.000Z' }));
    expect(topScores('javascript').map((e) => e.pseudo)).toEqual(['Ancien', 'Récent']);
  });

  it('qualifiesForHighScore : place libre, ou meilleur que le 10e', () => {
    expect(qualifiesForHighScore('javascript', 0)).toBe(true);
    for (let i = 1; i <= 10; i += 1) saveHighScore(entry({ pseudo: `Joueur ${i}`, score: i * 10 }));
    expect(qualifiesForHighScore('javascript', 10)).toBe(false);
    expect(qualifiesForHighScore('javascript', 11)).toBe(true);
  });

  it('refuse un pseudo invalide ou un score invalide', () => {
    expect(saveHighScore(entry({ pseudo: '!!' }))).toEqual({
      ok: false,
      error: 'Le pseudo doit contenir de 3 à 20 lettres, chiffres, tirets ou espaces.',
    });
    expect(saveHighScore(entry({ score: -1 })).ok).toBe(false);
  });

  it('clearHighScores efface tout', () => {
    saveHighScore(entry());
    clearHighScores();
    expect(loadHighScores()).toEqual([]);
  });
});
