import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const readJson = (rel) => JSON.parse(readFileSync(path.join(ROOT, rel), 'utf8'));

export const cehTaxonomy = () => readJson('public/banks/taxonomy.json');
export const cehBank = () => readJson('public/banks/ceh-312-50.questions.json');
export const cehExam = () => cehTaxonomy().exams[0];
export const cehBanks = () => ({ 'CEH-312-50': cehBank().questions });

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
