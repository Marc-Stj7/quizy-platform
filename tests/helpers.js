/** Outils partagés par les tests. */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { vi } from 'vitest';
import { withCounts } from '../src/domain/taxonomy.js';

// ------------------------------------------------------------------ banques v2 (domaine, formats, CLI)

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const readJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));

export const cehTaxonomy = () => readJson('public/banks/taxonomy.json');
export const cehBank = () => readJson('public/banks/ceh-312-50.questions.json');
export const cehExam = () => cehTaxonomy().exams[0];
export const cehBanks = () => ({ 'CEH-312-50': cehBank().questions });

/** Taxonomie livrée, où seule la banque CEH a des questions. */
export const cehOnlyTaxonomy = () => {
  const taxonomy = cehTaxonomy();
  const works = taxonomy.works.map((w) => (w.code === 'CEH-312-50' ? w : withCounts(w, [])));
  return { ...taxonomy, works };
};

const bankFile = (url) => String(url).split('/banks/')[1];

/** Faux `fetch` qui sert public/banks/. `files` remplace le contenu de certains fichiers. */
export const servePublicBanks = (files = {}) =>
  vi.fn(async (url) => {
    const file = bankFile(url);
    try {
      const data = files[file] ?? readJson(`public/banks/${file}`);
      return { ok: true, status: 200, json: async () => data };
    } catch {
      return { ok: false, status: 404 };
    }
  });

/** Fichiers demandés à un faux `fetch`, dans l'ordre. */
export const filesRead = (fetchFn) => fetchFn.mock.calls.map(([url]) => bankFile(url));

/** Question minimale valide, à compléter. */
export const q = (over = {}) => ({
  id: 'Q-1',
  section_code: 'M01',
  difficulty: 'moyen',
  keywords: [],
  question_fr: 'Question ?',
  options_fr: ['A', 'B', 'C', 'D'],
  correct_answer_index: 0,
  explanation_fr: 'Parce que.',
  ...over,
});

export const file = (questions, over = {}) => ({
  format: 'react-quiz/questions',
  schema_version: '2.0',
  title_fr: 'Test',
  questions,
  ...over,
});

// ------------------------------------------------------------------ application web (format du quiz)

/** Crée une question valide ; `overrides` remplace certains champs. */
export function makeQuestion(n, overrides = {}) {
  return {
    id: `q-${String(n).padStart(3, '0')}`,
    category: 'javascript',
    difficulty: 'moyen',
    question: `Question numéro ${n} ?`,
    options: [`Réponse A${n}`, `Réponse B${n}`, `Réponse C${n}`, `Réponse D${n}`],
    correctIndex: 0,
    explanation: `Explication ${n}.`,
    points: 20,
    ...overrides,
  };
}

/** Crée `count` questions. */
export function makeQuestions(count, overrides = {}) {
  return Array.from({ length: count }, (_, i) => makeQuestion(i + 1, overrides));
}

/** Générateur pseudo-aléatoire déterministe (pour des tirages reproductibles). */
export function seededRandom(seed = 42) {
  let value = seed;
  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

/** Faux fichier, tel que le renvoie un <input type="file">. */
export function makeFile(content, name, type = 'text/plain') {
  return new File([content], name, { type });
}

/** Instant fixe pour les tests : 27/11/2026 14:30:00 UTC. */
export const T0 = Date.parse('2026-11-27T14:30:00.000Z');
