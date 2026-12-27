// Lecture et écriture d'un fichier de questions CSV v2 (FORMATS-IMPORT-EXPORT.md §4) ou v1 à en-têtes français (§9).
import { parseCsv, toCsvLine } from './csv.js';
import { importId, validateQuestionsFile } from './validation.js';

const LETTERS = { A: 0, B: 1, C: 2, D: 3 };

/** Lecteur de la colonne `work_code` d'une ligne, à partir de la ligne d'en-tête. */
function workCodeReader(header) {
  const index = header.cells.findIndex((h) => h.trim() === 'work_code');
  return ({ cells }) => cells[index]?.trim() || null;
}

/** Œuvres citées par un CSV, dans l'ordre ; `null` si une ligne n'en donne pas. */
export function csvWorkCodes(text) {
  const [header, ...lines] = parseCsv(text);
  return header ? [...new Set(lines.map(workCodeReader(header)))] : [];
}

/**
 * Convertit un CSV v2 en fichier de questions, puis le valide. Les erreurs citent le n° de ligne.
 * `onlyWork` ne garde que les lignes de cette œuvre.
 */
export function parseQuestionsCsv(text, { onlyWork = null, ...options } = {}) {
  let rows = parseCsv(text);
  if (onlyWork && rows.length) {
    const workCodeOf = workCodeReader(rows[0]);
    rows = rows.filter((row, i) => i === 0 || workCodeOf(row) === onlyWork);
  }
  if (rows.length < 2) {
    return {
      ok: false,
      total: 1,
      errors: [
        {
          where: 'fichier',
          field: '-',
          message: 'en-tête et au moins une ligne de question attendus.',
        },
      ],
      data: null,
    };
  }
  const header = rows[0].cells.map((h) => h.trim());
  // En-tête v1 : categorie;difficulte;question;option_a;option_b;option_c;option_d;bonne_reponse;explication
  const v1 = header.includes('bonne_reponse') && header.includes('question');
  const V1_COLUMNS = {
    difficulty: 'difficulte',
    question_fr: 'question',
    option_a_fr: 'option_a',
    option_b_fr: 'option_b',
    option_c_fr: 'option_c',
    option_d_fr: 'option_d',
    correct: 'bonne_reponse',
    explanation_fr: 'explication',
  };
  const col = (cells, name) => {
    const i = header.indexOf(v1 ? (V1_COLUMNS[name] ?? name) : name);
    return i >= 0 ? (cells[i] ?? '').trim() : '';
  };
  const correctColumn = v1 ? 'bonne_reponse' : 'correct';
  const letterErrors = [];
  const questions = rows.slice(1).map(({ line, cells }, index) => {
    const q = { _line: line };
    q.id = col(cells, 'id') || (v1 ? importId(index) : '');
    q.section_code = col(cells, 'section_code') || null;
    q.difficulty = col(cells, 'difficulty');
    const kw = col(cells, 'keywords');
    q.keywords = kw
      ? kw
          .split('|')
          .map((k) => k.trim())
          .filter(Boolean)
      : [];
    for (const lang of ['en', 'fr']) {
      const text = col(cells, `question_${lang}`);
      const opts = ['a', 'b', 'c', 'd'].map((l) => col(cells, `option_${l}_${lang}`));
      if (text || opts.some(Boolean)) {
        q[`question_${lang}`] = text;
        q[`options_${lang}`] =
          opts.filter((o) => o !== '').length === 4 ? opts : opts.filter((o) => o !== '');
      }
      q[`explanation_${lang}`] = col(cells, `explanation_${lang}`) || null;
      q[`context_${lang}`] = col(cells, `context_${lang}`) || null;
    }
    const letter = col(cells, 'correct').toUpperCase();
    if (letter in LETTERS) q.correct_answer_index = LETTERS[letter];
    else
      letterErrors.push({
        where: `Ligne ${line}`,
        field: correctColumn,
        message: `la colonne ${correctColumn} vaut « ${col(cells, 'correct')} » ; utilisez A, B, C ou D.`,
      });
    return q;
  });

  const first = rows[1].cells;
  const workCode = options.workCode ?? (col(first, 'work_code') || null);
  const data = {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_fr: options.title ?? `Import CSV${workCode ? ` — ${workCode}` : ''}`,
    taxonomy: workCode
      ? {
          domain_code: col(first, 'domain_code') || null,
          course_code: col(first, 'course_code') || null,
          work_code: workCode,
        }
      : undefined,
    questions,
  };
  const result = validateQuestionsFile(data, {
    ...options,
    workCode,
    labelOf: (i, r) => `Ligne ${r?._line ?? i + 2}${r?.id ? ` (${r.id})` : ''}`,
  });
  // Une lettre invalide produit déjà son message : on retire l'erreur d'index qui en découle.
  const letterLines = new Set(letterErrors.map((e) => e.where));
  const isDuplicate = (e) =>
    e.field === 'correct_answer_index' && letterLines.has(e.where.split(' (')[0]);
  const kept = result.errors.filter((e) => !isDuplicate(e));
  const removed = result.errors.length - kept.length;
  const errors = [...letterErrors, ...kept].slice(0, 20);
  const total = result.total - removed + letterErrors.length;
  return { ok: total === 0, errors, total, data: total === 0 ? result.data : null };
}

const byLang = (lang) => [
  `context_${lang}`,
  `question_${lang}`,
  ...['a', 'b', 'c', 'd'].map((letter) => `option_${letter}_${lang}`),
  `explanation_${lang}`,
];
const COLUMNS = [
  'id',
  'domain_code',
  'course_code',
  'work_code',
  'section_code',
  'difficulty',
  'keywords',
  ...byLang('en'),
  ...byLang('fr'),
  'correct',
];

/** Écrit des questions en CSV v2, avec le BOM attendu par Excel. `codes` : domaine, cours et œuvre. */
export function questionsToCsv(questions, codes) {
  const rows = questions.map((question) => {
    const row = { ...question, ...codes };
    row.keywords = (question.keywords ?? []).join('|');
    row.correct = Object.keys(LETTERS)[question.correct_answer_index];
    for (const lang of ['en', 'fr'])
      ['a', 'b', 'c', 'd'].forEach((letter, i) => {
        row[`option_${letter}_${lang}`] = question[`options_${lang}`]?.[i];
      });
    return COLUMNS.map((column) => row[column]);
  });
  return `\ufeff${[COLUMNS, ...rows].map(toCsvLine).join('\r\n')}\r\n`;
}
