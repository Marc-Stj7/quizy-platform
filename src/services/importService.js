/**
 * Import des fichiers de questions (JSON, CSV) et de résultats (JSON) — FORMATS §1 à §3 et §6.
 * Principes de sécurité (SECURITY.md R8, R9, §4) :
 * - l'extension et la taille sont vérifiées AVANT la lecture du fichier ;
 * - chaque objet est reconstruit champ par champ : aucun champ inconnu n'est conservé ;
 * - une seule erreur suffit à refuser tout le fichier (RG-23), avec 20 messages au plus ;
 * - un résultat importé est entièrement recalculé (score, pourcentage, verdict).
 */
import {
  DEFAULT_PASS_THRESHOLD,
  DIFFICULTIES,
  IMPORTED_CATEGORY,
  IMPORT_LIMITS,
  SETTINGS,
  isAllowedSetting,
} from '../domain/constants.js';
import { computeResult } from '../domain/scoring.js';
import { fromIso, isIsoDate } from '../domain/time.js';
import { CsvError, parseCsv, restoreFormula } from './csv.js';

export const QUESTIONS_FORMAT = 'react-quiz/questions';
export const RESULTS_FORMAT = 'react-quiz/resultats';
export const FORMAT_VERSION = 1;

export const CSV_HEADER = [
  'categorie',
  'difficulte',
  'question',
  'option_a',
  'option_b',
  'option_c',
  'option_d',
  'bonne_reponse',
  'explication',
];

/** Messages d'erreur (FORMATS §6). */
export const MESSAGES = {
  extension: 'Format non pris en charge : utilisez un fichier .json ou .csv.',
  resultExtension:
    'Format non pris en charge : seuls les résultats au format .json se réimportent.',
  tooBig: `Le fichier dépasse ${IMPORT_LIMITS.maxBytes / (1024 * 1024)} Mo.`,
  unreadable: 'Le fichier est illisible.',
  badJson: 'Le fichier JSON est illisible.',
  notQuestions: "Ce fichier n'est pas un fichier de questions React Quiz.",
  notResults: "Ce fichier n'est pas un fichier de résultats React Quiz.",
  version: 'Version de format non prise en charge : seule la version 1 est acceptée.',
  questionCount: `Le fichier doit contenir de 1 à ${IMPORT_LIMITS.maxQuestions} questions.`,
  answerCount: `Le fichier doit contenir de 1 à ${IMPORT_LIMITS.maxQuestions} réponses.`,
  header: `En-tête CSV attendu : ${CSV_HEADER.join(';')}`,
};

// ─── Petits outils de validation ─────────────────────────────────────────────

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const isText = (v, min, max) =>
  typeof v === 'string' && v.trim().length >= min && v.trim().length <= max;
const isEmpty = (v) => v === undefined || v === null || v === '';
const isIntBetween = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const clean = (v) => v.replace(/\r\n?/g, '\n').trim();
const fileTitle = (fileName) =>
  fileName.replace(/\.[^.]+$/, '').slice(0, IMPORT_LIMITS.titleLength);
const L = IMPORT_LIMITS;

/** Collecte les erreurs, en gardant au plus 20 messages (RG-23). */
function createErrorList() {
  const messages = [];
  let count = 0;
  return {
    add(message) {
      count += 1;
      if (messages.length < L.maxErrors) messages.push(message);
    },
    get count() {
      return count;
    },
    get messages() {
      return messages;
    },
  };
}

const failure = (errors) => ({ ok: false, errors: errors.messages, errorCount: errors.count });
const singleFailure = (message) => ({ ok: false, errors: [message], errorCount: 1 });

// ─── Règles de validation d'une question (RG-22) ────────────────────────────

/** Noms des champs dans les messages d'erreur, selon le format du fichier. */
export const JSON_FIELDS = {
  id: 'id',
  category: 'category',
  difficulty: 'difficulty',
  question: 'question',
  explanation: 'explanation',
  correctRule: 'correctIndex doit être un entier de 0 à 3.',
};

export const CSV_FIELDS = {
  id: 'id',
  category: 'categorie',
  difficulty: 'difficulte',
  question: 'question',
  explanation: 'explication',
  correctRule: 'bonne_reponse doit valoir A, B, C ou D.',
};

const hasFourOptions = (q) => Array.isArray(q.options) && q.options.length === 4;
const hasFourTexts = (q) => hasFourOptions(q) && q.options.every((o) => typeof o === 'string');

/**
 * Règles qu'une question doit respecter. `test` renvoie vrai si la règle est respectée.
 * Pour ajouter un critère de validation, il suffit d'ajouter une entrée ici.
 */
export const QUESTION_RULES = [
  {
    test: (q) => isText(q.question, 1, L.questionLength),
    message: (f) => `${f.question} doit contenir de 1 à ${L.questionLength} caractères.`,
  },
  {
    test: hasFourOptions,
    message: () => 'il faut exactement 4 propositions.',
  },
  {
    test: (q) => !hasFourOptions(q) || q.options.every((o) => isText(o, 1, L.optionLength)),
    message: () => `chaque proposition doit contenir de 1 à ${L.optionLength} caractères.`,
  },
  {
    test: (q) => !hasFourTexts(q) || new Set(q.options.map((o) => o.trim())).size === 4,
    message: () => 'il faut 4 propositions différentes.',
  },
  {
    test: (q) => isIntBetween(q.correctIndex, 0, 3),
    message: (f) => f.correctRule,
  },
  {
    test: (q) => Object.hasOwn(DIFFICULTIES, q.difficulty),
    message: (f) => `${f.difficulty} doit valoir facile, moyen ou difficile.`,
  },
  {
    test: (q) => isEmpty(q.explanation) || isText(q.explanation, 0, L.explanationLength),
    message: (f) => `${f.explanation} doit contenir ${L.explanationLength} caractères au plus.`,
  },
  {
    test: (q) => isEmpty(q.category) || isText(q.category, 1, L.categoryLength),
    message: (f) => `${f.category} doit contenir de 1 à ${L.categoryLength} caractères.`,
  },
  {
    test: (q) => isEmpty(q.id) || isText(q.id, 1, L.idLength),
    message: (f) => `${f.id} doit contenir de 1 à ${L.idLength} caractères.`,
  },
];

/** Reconstruit une question validée avec uniquement les champs connus. */
function buildQuestion(raw, position) {
  const difficulty = raw.difficulty;
  return {
    id: isEmpty(raw.id) ? `import-${String(position).padStart(3, '0')}` : clean(raw.id),
    category: isEmpty(raw.category) ? IMPORTED_CATEGORY : clean(raw.category),
    difficulty,
    question: clean(raw.question),
    options: raw.options.map(clean),
    correctIndex: raw.correctIndex,
    explanation: isEmpty(raw.explanation) ? '' : clean(raw.explanation),
    // Les points sont toujours recalculés depuis la difficulté (RG-05).
    points: DIFFICULTIES[difficulty].points,
  };
}

/**
 * Valide une liste de questions brutes.
 * @param {Array<{ raw?: object, label: string, error?: string }>} items
 *        `label` : « Question 4 » ou « Ligne 7 » ; `error` : erreur déjà trouvée à la lecture
 * @param {object} fields  JSON_FIELDS ou CSV_FIELDS
 */
export function validateQuestions(items, fields) {
  const errors = createErrorList();
  const questions = [];
  const seenIds = new Set();

  items.forEach(({ raw, label, error }, i) => {
    if (error) {
      errors.add(`${label} : ${error}`);
      return;
    }
    if (!isObject(raw)) {
      errors.add(`${label} : la question doit être un objet.`);
      return;
    }
    const broken = QUESTION_RULES.filter((rule) => !rule.test(raw));
    broken.forEach((rule) => errors.add(`${label} : ${rule.message(fields)}`));
    if (broken.length > 0) return;

    const question = buildQuestion(raw, i + 1);
    if (seenIds.has(question.id)) {
      errors.add(`${label} : l'identifiant « ${question.id} » est déjà utilisé.`);
      return;
    }
    seenIds.add(question.id);
    questions.push(question);
  });

  return { questions, errors };
}

// ─── Fichiers de questions ───────────────────────────────────────────────────

/** Vérifie l'extension et la taille d'un fichier avant de le lire (R8). */
export function checkFile(file, extensions = ['.json', '.csv']) {
  const name = file.name.toLowerCase();
  if (!extensions.some((ext) => name.endsWith(ext))) {
    return extensions.length === 1 ? MESSAGES.resultExtension : MESSAGES.extension;
  }
  if (file.size > L.maxBytes) return MESSAGES.tooBig;
  return null;
}

/** Lit un fichier texte (UTF-8) dans le navigateur : il ne quitte jamais l'appareil (R11). */
export function readFileText(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error(MESSAGES.unreadable));
    reader.readAsText(file, 'utf-8');
  });
}

function parseJson(text) {
  try {
    return { ok: true, data: JSON.parse(text) };
  } catch {
    return { ok: false };
  }
}

/** Lit un fichier de questions JSON : enveloppe `react-quiz/questions` v1 ou simple tableau. */
export function parseQuestionsJson(text, fileName = 'quiz.json') {
  const parsed = parseJson(text);
  if (!parsed.ok) return singleFailure(MESSAGES.badJson);
  const data = parsed.data;

  let title = fileTitle(fileName);
  let passThreshold = DEFAULT_PASS_THRESHOLD;
  let list = data;

  if (!Array.isArray(data)) {
    if (!isObject(data) || data.format !== QUESTIONS_FORMAT) {
      return singleFailure(MESSAGES.notQuestions);
    }
    if (data.version !== FORMAT_VERSION) return singleFailure(MESSAGES.version);

    const errors = createErrorList();
    if (!isEmpty(data.title) && !isText(data.title, 1, L.titleLength)) {
      errors.add(`title doit contenir de 1 à ${L.titleLength} caractères.`);
    }
    if (data.passThreshold !== undefined && !isIntBetween(data.passThreshold, 0, 100)) {
      errors.add('passThreshold doit être un entier de 0 à 100.');
    }
    if (errors.count > 0) return failure(errors);
    if (!isEmpty(data.title)) title = clean(data.title);
    if (data.passThreshold !== undefined) passThreshold = data.passThreshold;
    list = data.questions;
  }

  if (!Array.isArray(list) || list.length === 0 || list.length > L.maxQuestions) {
    return singleFailure(MESSAGES.questionCount);
  }

  const items = list.map((raw, i) => ({ raw, label: `Question ${i + 1}` }));
  const { questions, errors } = validateQuestions(items, JSON_FIELDS);
  if (errors.count > 0) return failure(errors);
  return { ok: true, quiz: { title, passThreshold, questions } };
}

/** Convertit une ligne CSV en question brute. La lettre A–D devient un index 0–3. */
function csvRowToQuestion(cells) {
  const [category, difficulty, question, a, b, c, d, letter, explanation] = cells.map((cell) =>
    restoreFormula(cell.trim()),
  );
  const index = ['A', 'B', 'C', 'D'].indexOf(letter.toUpperCase());
  return {
    category,
    difficulty,
    question,
    options: [a, b, c, d],
    correctIndex: index === -1 ? null : index,
    explanation,
  };
}

/** Lit un fichier de questions CSV (séparateur « ; », en-tête obligatoire). Seuil : 50 %. */
export function parseQuestionsCsv(text, fileName = 'quiz.csv') {
  let records;
  try {
    records = parseCsv(text);
  } catch (error) {
    if (error instanceof CsvError) return singleFailure(error.message);
    throw error;
  }

  const [header, ...rows] = records;
  const headerCells = header?.cells.map((c) => c.trim().toLowerCase()) ?? [];
  if (headerCells.join(';') !== CSV_HEADER.join(';')) return singleFailure(MESSAGES.header);
  if (rows.length === 0 || rows.length > L.maxQuestions) {
    return singleFailure(MESSAGES.questionCount);
  }

  const items = rows.map(({ line, cells }) =>
    cells.length === CSV_HEADER.length
      ? { raw: csvRowToQuestion(cells), label: `Ligne ${line}` }
      : {
          label: `Ligne ${line}`,
          error: `${CSV_HEADER.length} colonnes attendues, ${cells.length} trouvées.`,
        },
  );

  const { questions, errors } = validateQuestions(items, CSV_FIELDS);
  if (errors.count > 0) return failure(errors);
  return {
    ok: true,
    quiz: { title: fileTitle(fileName), passThreshold: DEFAULT_PASS_THRESHOLD, questions },
  };
}

/** Lit un texte de questions selon l'extension du nom de fichier. */
export function parseQuestions(text, fileName) {
  return fileName.toLowerCase().endsWith('.csv')
    ? parseQuestionsCsv(text, fileName)
    : parseQuestionsJson(text, fileName);
}

/**
 * Importe un fichier de questions choisi par le joueur (UC-12).
 * @returns {Promise<{ ok: true, quiz } | { ok: false, errors: string[], errorCount: number }>}
 */
export async function importQuestionsFile(file) {
  const problem = checkFile(file);
  if (problem) return singleFailure(problem);
  try {
    const text = await readFileText(file);
    return parseQuestions(text, file.name);
  } catch {
    return singleFailure(MESSAGES.unreadable);
  }
}

// ─── Fichiers de résultats (UC-14) ───────────────────────────────────────────

const ANSWER_RULES = [
  { test: (a) => isText(a.questionId, 1, L.idLength), message: 'questionId est invalide.' },
  { test: (a) => isText(a.question, 1, L.questionLength), message: 'question est invalide.' },
  {
    test: (a) =>
      Array.isArray(a.options) &&
      a.options.length === 4 &&
      a.options.every((o) => isText(o, 1, L.optionLength)),
    message: 'il faut exactement 4 propositions.',
  },
  {
    test: (a) => isIntBetween(a.correctIndex, 0, 3),
    message: 'correctIndex doit valoir de 0 à 3.',
  },
  {
    test: (a) => a.choiceIndex === null || isIntBetween(a.choiceIndex, 0, 3),
    message: 'choiceIndex doit valoir null ou de 0 à 3.',
  },
  { test: (a) => typeof a.timedOut === 'boolean', message: 'timedOut doit valoir true ou false.' },
  {
    test: (a) => isIntBetween(a.seconds, 0, 86400),
    message: 'seconds doit être un entier positif.',
  },
  { test: (a) => isIntBetween(a.segment, 1, L.maxQuestions), message: 'segment est invalide.' },
  {
    test: (a) => Object.hasOwn(DIFFICULTIES, a.difficulty),
    message: 'difficulty doit valoir facile, moyen ou difficile.',
  },
  {
    test: (a) => isEmpty(a.explanation) || isText(a.explanation, 0, L.explanationLength),
    message: 'explanation est trop longue.',
  },
  { test: (a) => isIsoDate(a.answeredAt), message: 'answeredAt doit être une date ISO 8601.' },
];

const isPause = (p) =>
  isObject(p) &&
  isIntBetween(p.afterSegment, 1, L.maxQuestions) &&
  isIsoDate(p.startedAt) &&
  isIsoDate(p.endedAt) &&
  fromIso(p.endedAt) >= fromIso(p.startedAt);

/** Lit un fichier de résultats JSON et recalcule le résultat (R9). */
export function parseResultJson(text) {
  const parsed = parseJson(text);
  if (!parsed.ok) return singleFailure(MESSAGES.badJson);
  const data = parsed.data;
  if (!isObject(data) || data.format !== RESULTS_FORMAT) return singleFailure(MESSAGES.notResults);
  if (data.version !== FORMAT_VERSION) return singleFailure(MESSAGES.version);

  const errors = createErrorList();
  const quiz = isObject(data.quiz) ? data.quiz : {};
  const settings = isObject(data.settings) ? data.settings : {};

  if (!isText(quiz.title, 1, L.titleLength)) errors.add('quiz.title est invalide.');
  if (!['banque', 'import'].includes(quiz.source)) {
    errors.add('quiz.source doit valoir banque ou import.');
  }
  if (!isEmpty(quiz.category) && !isText(quiz.category, 1, L.categoryLength)) {
    errors.add('quiz.category est invalide.');
  }
  for (const { key } of SETTINGS) {
    if (!isAllowedSetting(key, settings[key])) errors.add(`settings.${key} est invalide.`);
  }
  if (data.passThreshold !== undefined && !isIntBetween(data.passThreshold, 0, 100)) {
    errors.add('passThreshold doit être un entier de 0 à 100.');
  }
  if (!isIsoDate(data.startedAt) || !isIsoDate(data.finishedAt)) {
    errors.add('startedAt et finishedAt doivent être des dates ISO 8601.');
  } else if (fromIso(data.finishedAt) < fromIso(data.startedAt)) {
    errors.add('finishedAt doit être postérieur à startedAt.');
  }
  if (!isEmpty(data.exportedAt) && !isIsoDate(data.exportedAt)) {
    errors.add('exportedAt doit être une date ISO 8601.');
  }
  const pauses = Array.isArray(data.pauses) ? data.pauses : [];
  pauses.forEach((p, i) => {
    if (!isPause(p)) errors.add(`Pause ${i + 1} : la pause est invalide.`);
  });

  const answers = data.answers;
  if (!Array.isArray(answers) || answers.length === 0 || answers.length > L.maxQuestions) {
    errors.add(MESSAGES.answerCount);
  } else {
    answers.forEach((a, i) => {
      if (!isObject(a)) {
        errors.add(`Réponse ${i + 1} : la réponse doit être un objet.`);
        return;
      }
      ANSWER_RULES.filter((r) => !r.test(a)).forEach((r) =>
        errors.add(`Réponse ${i + 1} : ${r.message}`),
      );
    });
  }
  if (errors.count > 0) return failure(errors);

  // Reconstruction champ par champ, puis recalcul complet du résultat.
  const result = computeResult({
    quiz: {
      title: clean(quiz.title),
      source: quiz.source,
      category: isEmpty(quiz.category) ? null : clean(quiz.category),
    },
    settings: Object.fromEntries(SETTINGS.map(({ key }) => [key, settings[key]])),
    passThreshold: data.passThreshold ?? DEFAULT_PASS_THRESHOLD,
    startedAt: data.startedAt,
    finishedAt: data.finishedAt,
    pauses: pauses.map((p) => ({
      afterSegment: p.afterSegment,
      startedAt: p.startedAt,
      endedAt: p.endedAt,
    })),
    answers: answers.map((a) => ({
      questionId: clean(a.questionId),
      question: clean(a.question),
      options: a.options.map(clean),
      correctIndex: a.correctIndex,
      choiceIndex: a.choiceIndex,
      timedOut: a.timedOut,
      seconds: a.seconds,
      segment: a.segment,
      difficulty: a.difficulty,
      explanation: isEmpty(a.explanation) ? '' : clean(a.explanation),
      answeredAt: new Date(fromIso(a.answeredAt)).toISOString(),
    })),
  });

  return { ok: true, result: { ...result, exportedAt: data.exportedAt ?? null } };
}

/** Importe un fichier de résultats choisi sur la page Scores (UC-14). Seul le JSON est accepté. */
export async function importResultFile(file) {
  const problem = checkFile(file, ['.json']);
  if (problem) return singleFailure(problem);
  try {
    return parseResultJson(await readFileText(file));
  } catch {
    return singleFailure(MESSAGES.unreadable);
  }
}
