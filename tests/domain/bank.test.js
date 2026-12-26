import { describe, expect, it } from 'vitest';
import { filterQuestions, mergeQuestions } from '../../src/domain/bank.js';
import { q } from '../helpers.js';

const ids = (list) => list.map((x) => x.id);

describe('mergeQuestions (qz import --on-duplicate)', () => {
  const existing = [q({ id: 'A' }), q({ id: 'B', question_fr: 'Ancien ?' })];
  const incoming = [q({ id: 'B', question_fr: 'Nouveau ?' }), q({ id: 'C' })];

  it('ajoute les nouvelles questions à la fin et signale les doublons', () => {
    const merged = mergeQuestions(existing, incoming, 'skip');
    expect(ids(merged.questions)).toEqual(['A', 'B', 'C']);
    expect(merged.duplicates).toEqual(['B']);
    expect(merged).toMatchObject({ added: 1, skipped: 1, replaced: 0 });
    expect(merged.questions[1].question_fr).toBe('Ancien ?');
  });

  it('remplace sur place, sans changer l’ordre de la banque', () => {
    const merged = mergeQuestions(existing, incoming, 'replace');
    expect(ids(merged.questions)).toEqual(['A', 'B', 'C']);
    expect(merged.questions[1].question_fr).toBe('Nouveau ?');
    expect(merged).toMatchObject({ added: 1, skipped: 0, replaced: 1 });
    expect(existing[1].question_fr).toBe('Ancien ?');
  });
});

describe('filterQuestions (qz export)', () => {
  const list = [
    q({ id: 'A', section_code: 'M01', keywords: ['nmap'] }),
    q({ id: 'B', section_code: 'M02', keywords: ['nmap', 'snmp'] }),
    q({ id: 'C', section_code: null, keywords: undefined }),
  ];

  it('combine sections et mots-clés ; un filtre vide garde tout', () => {
    expect(ids(filterQuestions(list, {}))).toEqual(['A', 'B', 'C']);
    expect(ids(filterQuestions(list, { sections: ['M01', 'M02'] }))).toEqual(['A', 'B']);
    expect(ids(filterQuestions(list, { keywords: ['snmp', 'absent'] }))).toEqual(['B']);
    expect(ids(filterQuestions(list, { sections: ['M01'], keywords: ['snmp'] }))).toEqual([]);
  });
});
