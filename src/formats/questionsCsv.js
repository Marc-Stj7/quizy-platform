// Lecture d'un fichier de questions CSV v2 (FORMATS-IMPORT-EXPORT.md §4).
import { parseCsv } from './csv.js';
import { validateQuestionsFile } from './validation.js';

const LETTERS = { A: 0, B: 1, C: 2, D: 3 };

/** Convertit un CSV v2 en fichier de questions, puis le valide. Les erreurs citent le n° de ligne. */
export function parseQuestionsCsv(text, options = {}) {
  const rows = parseCsv(text);
  if (rows.length < 2) {
    return { ok: false, total: 1, errors: [{ where: 'fichier', field: '-', message: 'en-tête et au moins une ligne de question attendus.' }], data: null };
  }
  const header = rows[0].cells.map((h) => h.trim());
  const col = (cells, name) => {
    const i = header.indexOf(name);
    return i >= 0 ? (cells[i] ?? '').trim() : '';
  };
  const letterErrors = [];
  const questions = rows.slice(1).map(({ line, cells }) => {
    const q = { _line: line };
    q.id = col(cells, 'id');
    q.section_code = col(cells, 'section_code') || null;
    q.difficulty = col(cells, 'difficulty');
    const kw = col(cells, 'keywords');
    q.keywords = kw ? kw.split('|').map((k) => k.trim()).filter(Boolean) : [];
    for (const lang of ['en', 'fr']) {
      const text = col(cells, `question_${lang}`);
      const opts = ['a', 'b', 'c', 'd'].map((l) => col(cells, `option_${l}_${lang}`));
      if (text || opts.some(Boolean)) {
        q[`question_${lang}`] = text;
        q[`options_${lang}`] = opts.filter((o) => o !== '').length === 4 ? opts : opts.filter((o) => o !== '');
      }
      q[`explanation_${lang}`] = col(cells, `explanation_${lang}`) || null;
      q[`context_${lang}`] = col(cells, `context_${lang}`) || null;
    }
    const letter = col(cells, 'correct').toUpperCase();
    if (letter in LETTERS) q.correct_answer_index = LETTERS[letter];
    else letterErrors.push({ where: `Ligne ${line}`, field: 'correct', message: `la colonne correct vaut « ${col(cells, 'correct')} » ; utilisez A, B, C ou D.` });
    return q;
  });

  const first = rows[1].cells;
  const workCode = options.workCode ?? (col(first, 'work_code') || null);
  const data = {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_fr: options.title ?? `Import CSV${workCode ? ` — ${workCode}` : ''}`,
    taxonomy: workCode ? { domain_code: col(first, 'domain_code') || null, course_code: col(first, 'course_code') || null, work_code: workCode } : undefined,
    questions,
  };
  const result = validateQuestionsFile(data, {
    ...options,
    workCode,
    labelOf: (i, r) => `Ligne ${r?._line ?? i + 2}${r?.id ? ` (${r.id})` : ''}`,
  });
  // Une lettre invalide produit déjà son message : on retire l'erreur d'index qui en découle.
  const letterLines = new Set(letterErrors.map((e) => e.where));
  const isDuplicate = (e) => e.field === 'correct_answer_index' && letterLines.has(e.where.split(' (')[0]);
  const kept = result.errors.filter((e) => !isDuplicate(e));
  const removed = result.errors.length - kept.length;
  const errors = [...letterErrors, ...kept].slice(0, 20);
  const total = result.total - removed + letterErrors.length;
  return { ok: total === 0, errors, total, data: total === 0 ? result.data : null };
}
