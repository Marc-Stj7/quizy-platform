import { describe, expect, it } from 'vitest';
import { losesData } from '../../src/domain/loss.js';

describe('losesData', () => {
  const base = {
    updated_at: 'hier',
    works: [{ code: 'A', name_en: null, question_count: 1, keywords: ['x', 'y'] }],
  };
  const work = (changes) => ({ ...base, works: [{ ...base.works[0], ...changes }] });

  it('un ajout, un nombre recompté ou un ordre différent ne perdent rien', () => {
    expect(losesData(base, { ...base, updated_at: 'demain', exams: [] })).toBe(false);
    expect(losesData(base, work({ name_en: 'Doc', question_count: 2 }))).toBe(false);
    expect(losesData(base, work({ keywords: ['z', 'y', 'x'] }))).toBe(false);
    expect(losesData(base, { ...base, works: [{ code: 'B' }, ...base.works] })).toBe(false);
  });

  it('un élément retiré ou une valeur remplacée est une perte', () => {
    expect(losesData(base, { ...base, works: [] })).toBe(true);
    expect(losesData(base, work({ keywords: ['x'] }))).toBe(true);
    expect(losesData(work({ name_en: 'Doc' }), work({ name_en: 'Autre' }))).toBe(true);
    expect(losesData(base, {})).toBe(true);
  });
});
