import { describe, expect, it } from 'vitest';
import { escapeCell, parseCsvLine, unescapeCell } from '../../src/formats/csv.js';
import { csvWorkCodes, parseQuestionsCsv, questionsToCsv } from '../../src/formats/questionsCsv.js';
import { escapeMarkdown, revisionSheet } from '../../src/formats/revisionMarkdown.js';
import { cehBank, q } from '../helpers.js';

const codes = { domain_code: 'SEC', course_code: 'CEH', work_code: 'CEH-312-50' };
/** Compare des questions sans distinguer un champ absent d'un champ `null`. */
const compact = (list) =>
  list.map((x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v != null)));

describe('questionsToCsv (FORMATS §4)', () => {
  it('se relit à l’identique : banque CEH entière', () => {
    const { questions } = cehBank();
    const result = parseQuestionsCsv(questionsToCsv(questions, codes));
    expect(result.errors).toEqual([]);
    expect(result.data.taxonomy).toEqual(codes);
    expect(compact(result.data.questions)).toEqual(compact(questions));
  });

  it('garde les deux langues, les guillemets, les sauts de ligne et les options « -sS »', () => {
    const question = q({
      keywords: ['nmap', 'syn-scan'],
      question_fr: 'Que fait "-sS" ;\nici ?',
      options_fr: ['-sS', '=1+1', "'-sT", '@x'],
      question_en: 'What?',
      options_en: ['a', 'b', 'c', 'd'],
      context_en: 'Case',
      correct_answer_index: 2,
    });
    const text = questionsToCsv([question], codes);
    expect(text.startsWith('\ufeffid;domain_code;')).toBe(true);
    const back = parseQuestionsCsv(text).data.questions;
    expect(compact(back)).toEqual(compact([question]));
  });

  it('protège une cellule qui commence déjà par une apostrophe et une formule', () => {
    expect(escapeCell("'=A1")).toBe("''=A1");
    expect(unescapeCell(escapeCell("'=A1"))).toBe("'=A1");
    expect(parseCsvLine(escapeCell("'abc"))).toEqual(["'abc"]);
  });
});

describe('CSV qui couvre plusieurs œuvres (FORMATS §4)', () => {
  const line = (id, work) => `${id};${work};facile;Q ?;a;b;c;d;A`;
  const text = [
    'id;work_code;difficulty;question_fr;option_a_fr;option_b_fr;option_c_fr;option_d_fr;correct',
    line('Q-1', 'W-1'),
    line('Q-2', 'W-2'),
    line('Q-3', 'W-1'),
    line('Q-4', ''),
  ].join('\n');

  it('donne les œuvres citées, dans l’ordre, et `null` pour une ligne sans œuvre', () => {
    expect(csvWorkCodes(text)).toEqual(['W-1', 'W-2', null]);
  });

  it('ne lit que les lignes d’une œuvre et garde les numéros de ligne du fichier', () => {
    const one = parseQuestionsCsv(text, { onlyWork: 'W-1' });
    expect(one.data.questions.map((x) => x.id)).toEqual(['Q-1', 'Q-3']);
    expect(one.data.taxonomy.work_code).toBe('W-1');
    const bad = parseQuestionsCsv(text.replace('Q-2;W-2;facile', 'Q-2;W-2;dur'), {
      onlyWork: 'W-2',
    });
    expect(bad.errors[0].where).toBe('Ligne 3 (Q-2)');
  });
});

describe('fiche de révision Markdown (FORMATS §7)', () => {
  const work = {
    code: 'W-1',
    name_fr: 'Réseau *avancé*',
    sections: [
      { code: 'S1', name_fr: 'Premier' },
      { code: 'S2', name_fr: 'Second' },
    ],
  };
  const glossary = [
    { term: 'syn-scan', definition_fr: 'Scan `a|b` | discret' },
    { term: 'autre', definition_fr: 'Non utilisé' },
  ];
  const sheet = revisionSheet({
    work,
    glossary,
    questions: [
      q({ id: 'A', section_code: 'S2', question_fr: 'Que fait `nmap -sS` à <b> ?' }),
      q({ id: 'B', section_code: 'S1', correct_answer_index: 1, keywords: ['syn-scan'] }),
      q({ id: 'C', section_code: null, context_fr: 'Ligne 1\n# Ligne 2', explanation_fr: null }),
    ],
  });

  it('range les questions par section, dans l’ordre des sections', () => {
    expect(sheet.match(/^## .*/gm)).toEqual([
      '## S1 — Premier',
      '## S2 — Second',
      '## Sans section',
      '## Glossaire',
    ]);
    expect(sheet.match(/^### \d+/gm)).toEqual(['### 1', '### 2', '### 3']);
    expect(sheet).toContain('# Fiche de révision — Réseau \\*avancé\\*');
    expect(sheet).toContain('3 questions');
  });

  it('donne les propositions, la bonne réponse, l’explication et les mots-clés', () => {
    expect(sheet).toContain('- **Bonne réponse :** B. B');
    expect(sheet).toContain('- A. A\n- B. B\n- C. C\n- D. D');
    expect(sheet).toContain('- **Explication :** Parce que.');
    expect(sheet).toContain('- **Mots-clés :** `syn-scan`');
    expect(sheet).toContain('> Ligne 1\n> \\# Ligne 2');
  });

  it('échappe le Markdown sauf le code en ligne, et ne garde que le glossaire utile', () => {
    expect(sheet).toContain('Que fait `nmap -sS` à \\<b\\> ?');
    expect(sheet).toContain('| syn-scan | Scan `a\\|b` \\| discret |');
    expect(sheet).not.toContain('Non utilisé');
    expect(escapeMarkdown('a_b [x](y) \\ `seul')).toBe('a\\_b \\[x\\](y) \\\\ \\`seul');
  });

  it('prend l’anglais quand le français manque', () => {
    const en = { ...q(), question_fr: null, options_fr: null, explanation_fr: null };
    Object.assign(en, { question_en: 'Why?', options_en: ['a', 'b', 'c', 'd'] });
    expect(revisionSheet({ work, questions: [en] })).toContain('Why?');
  });
});
