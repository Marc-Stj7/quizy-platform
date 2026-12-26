// Validation des banques (format react-quiz/questions v2, conversion v1) et de la taxonomie
// (domaines, cours, œuvres, sections, glossaire, examens, examens blancs). RG-20 à RG-23, RG-31 à RG-33,
// RG-60 à RG-64. Chaque objet validé est RECONSTRUIT avec les seuls champs connus (SECURITY.md R8).
import {
  CODE_RE,
  DIFFICULTY_KEYS,
  FEEDBACK_MODES,
  KEYWORD_RE,
  LANGS,
  LIMITS,
  PRESENTATION_MODES,
  QUESTION_ID_RE,
  SAMPLINGS,
  SEGMENT_SIZES,
  SIMU_MODES,
  bankFileName,
} from '../domain/constants.js';

class Errors {
  constructor() {
    this.list = [];
    this.total = 0;
  }
  add(where, field, message) {
    this.total++;
    if (this.list.length < LIMITS.maxErrors) this.list.push({ where, field, message });
  }
  get ok() {
    return this.total === 0;
  }
}

const isStr = (v) => typeof v === 'string';
const isInt = (v, min, max) => Number.isInteger(v) && v >= min && v <= max;
const optStr = (v) => (isStr(v) && v.trim() !== '' ? v : null);

// ------------------------------------------------------------------------------- questions

/** Identifiant donné à une question v1 qui n'en a pas : import-001, import-002… */
export const importId = (i) => `import-${String(i + 1).padStart(3, '0')}`;

/** Question v1 (`question`, `options`, `correctIndex`) → question v2 en français. */
function convertV1(q, i) {
  return {
    id: isStr(q.id) && q.id.trim() !== '' ? q.id : importId(i),
    section_code: null,
    difficulty: q.difficulty,
    keywords: [],
    question_fr: q.question,
    options_fr: q.options,
    correct_answer_index: q.correctIndex,
    explanation_fr: q.explanation ?? null,
  };
}

/**
 * Fichier v1 (FORMATS §9) : tableau nu de questions, ou objet `{ format, version: 1, … }`.
 * `schema_version: "1.x"` reste accepté pour les fichiers produits par les premières versions de la CLI.
 */
const isV1File = (data) =>
  Array.isArray(data) ||
  data.version === 1 ||
  (isStr(data.schema_version) && data.schema_version.startsWith('1.'));

function validateQuestion(raw, where, errors, ctx) {
  if (!raw || typeof raw !== 'object') {
    errors.add(where, '-', "la question n'est pas un objet.");
    return null;
  }
  const q = {};
  if (!isStr(raw.id) || !QUESTION_ID_RE.test(raw.id))
    errors.add(
      where,
      'id',
      'identifiant absent ou invalide (lettres, chiffres, - et _, 40 caractères au plus).',
    );
  else if (ctx.ids.has(raw.id)) errors.add(where, 'id', `identifiant « ${raw.id} » en double.`);
  else {
    q.id = raw.id;
    ctx.ids.add(raw.id);
  }

  q.section_code = optStr(raw.section_code);
  if (q.section_code && ctx.sections && !ctx.sections.has(q.section_code)) {
    errors.add(
      where,
      'section_code',
      `la section « ${q.section_code} » n'existe pas dans l'œuvre « ${ctx.workCode} ». Créez-la : qz section create --work ${ctx.workCode} --code ${q.section_code} --name "…"`,
    );
  }

  if (!DIFFICULTY_KEYS.includes(raw.difficulty))
    errors.add(
      where,
      'difficulty',
      `vaut « ${raw.difficulty} » ; attendu : ${DIFFICULTY_KEYS.join(', ')}.`,
    );
  else q.difficulty = raw.difficulty;

  const kws = raw.keywords ?? [];
  if (!Array.isArray(kws) || kws.length > LIMITS.keywordsPerQuestion)
    errors.add(
      where,
      'keywords',
      `tableau de ${LIMITS.keywordsPerQuestion} mots-clés au plus attendu.`,
    );
  else {
    for (const k of kws) {
      if (!isStr(k) || !KEYWORD_RE.test(k))
        errors.add(
          where,
          'keywords',
          `le mot-clé « ${k} » n'est pas au bon format (ex. syn-scan).`,
        );
      else if (ctx.vocabulary && !ctx.vocabulary.has(k))
        errors.add(
          where,
          'keywords',
          `le mot-clé « ${k} » n'appartient pas au vocabulaire de l'œuvre, du cours ou du domaine (RG-33).`,
        );
    }
    q.keywords = kws.filter((k) => isStr(k) && KEYWORD_RE.test(k));
  }

  let complete = 0;
  for (const lang of LANGS) {
    const text = raw[`question_${lang}`];
    const opts = raw[`options_${lang}`];
    const hasText = optStr(text) != null;
    const hasOpts = opts != null;
    if (!hasText && !hasOpts) continue;
    if (!hasText) {
      errors.add(
        where,
        `question_${lang}`,
        'énoncé absent alors que les propositions sont présentes.',
      );
      continue;
    }
    if (text.length > LIMITS.questionText)
      errors.add(
        where,
        `question_${lang}`,
        `${text.length} caractères ; ${LIMITS.questionText} au plus.`,
      );
    if (!Array.isArray(opts) || opts.length !== 4) {
      errors.add(
        where,
        `options_${lang}`,
        `contient ${Array.isArray(opts) ? opts.length : 0} propositions au lieu de 4.`,
      );
      continue;
    }
    if (opts.some((o) => optStr(o) == null))
      errors.add(where, `options_${lang}`, 'une proposition est vide.');
    else if (opts.some((o) => o.length > LIMITS.optionText))
      errors.add(
        where,
        `options_${lang}`,
        `une proposition dépasse ${LIMITS.optionText} caractères.`,
      );
    else if (new Set(opts).size !== 4)
      errors.add(where, `options_${lang}`, 'deux propositions sont identiques.');
    else {
      q[`question_${lang}`] = text;
      q[`options_${lang}`] = opts.slice();
      complete++;
    }
    for (const field of ['explanation', 'context']) {
      const v = raw[`${field}_${lang}`];
      const max = field === 'explanation' ? LIMITS.explanation : LIMITS.context;
      if (v != null && !isStr(v)) errors.add(where, `${field}_${lang}`, 'texte attendu.');
      else if (isStr(v) && v.length > max)
        errors.add(where, `${field}_${lang}`, `${v.length} caractères ; ${max} au plus.`);
      else q[`${field}_${lang}`] = optStr(v);
    }
  }
  if (
    complete === 0 &&
    !errors.list.some((e) => e.where === where && e.field.startsWith('options_'))
  ) {
    errors.add(
      where,
      'question_en / question_fr',
      'aucune langue complète (énoncé + 4 propositions).',
    );
  }

  if (!isInt(raw.correct_answer_index, 0, 3))
    errors.add(where, 'correct_answer_index', 'entier de 0 à 3 attendu.');
  else q.correct_answer_index = raw.correct_answer_index;
  return q;
}

/**
 * Valide un fichier de questions (objet déjà analysé).
 * options : { taxonomy, workCode } — si fournis, contrôle de l'œuvre, des sections et du vocabulaire.
 */
export function validateQuestionsFile(
  data,
  { taxonomy = null, workCode = null, labelOf = null } = {},
) {
  const errors = new Errors();
  if (!data || typeof data !== 'object') {
    errors.add('fichier', '-', 'JSON objet attendu.');
    return { ok: false, errors: errors.list, total: 1 };
  }
  const v1 = isV1File(data);
  if (Array.isArray(data)) data = { format: 'react-quiz/questions', version: 1, questions: data };
  if (data.format !== 'react-quiz/questions')
    errors.add('fichier', 'format', 'doit valoir « react-quiz/questions ».');
  if (!v1 && data.schema_version !== '2.0')
    errors.add(
      'fichier',
      'schema_version',
      'doit valoir « 2.0 » (ou version 1 pour un fichier ancien).',
    );

  const header = {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_en: optStr(data.title_en),
    title_fr: optStr(data.title_fr ?? (v1 ? data.title : null)),
    language_primary: data.language_primary ?? null,
    language_secondary: data.language_secondary ?? null,
    pass_threshold_percent: data.pass_threshold_percent ?? (v1 ? data.passThreshold : null) ?? null,
    taxonomy: null,
  };
  if (!v1 && !header.title_en && !header.title_fr)
    errors.add('fichier', 'title_en / title_fr', 'au moins un titre attendu.');
  for (const t of ['title_en', 'title_fr'])
    if (header[t] && header[t].length > LIMITS.title)
      errors.add('fichier', t, `${LIMITS.title} caractères au plus.`);
  if (header.language_primary != null && !LANGS.includes(header.language_primary))
    errors.add('fichier', 'language_primary', 'en ou fr attendu.');
  if (header.pass_threshold_percent != null && !isInt(header.pass_threshold_percent, 0, 100))
    errors.add('fichier', 'pass_threshold_percent', 'entier de 0 à 100 attendu.');

  // Taxonomie (RG-31)
  let ctx = { ids: new Set(), sections: null, vocabulary: null, workCode: null };
  const wc = workCode ?? data.taxonomy?.work_code ?? null;
  if (data.taxonomy) {
    const t = data.taxonomy;
    header.taxonomy = {
      domain_code: t.domain_code ?? null,
      course_code: t.course_code ?? null,
      work_code: t.work_code ?? null,
    };
  }
  if (taxonomy && wc) {
    const work = taxonomy.works?.find((w) => w.code === wc);
    if (!work)
      errors.add(
        'fichier',
        'taxonomy.work_code',
        `l'œuvre « ${wc} » n'existe pas. Créez-la : qz work create --course <COURS> --code ${wc} --name "…"`,
      );
    else {
      const course = taxonomy.courses?.find((c) => c.code === work.course_code);
      const domain = taxonomy.domains?.find((d) => d.code === course?.domain_code);
      ctx = {
        ids: ctx.ids,
        workCode: wc,
        sections: new Set((work.sections ?? []).map((s) => s.code)),
        vocabulary: new Set([
          ...(work.keywords ?? []),
          ...(course?.keywords ?? []),
          ...(domain?.keywords ?? []),
        ]),
      };
    }
  }

  const raw = Array.isArray(data.questions) ? data.questions : null;
  if (!raw) errors.add('fichier', 'questions', 'tableau attendu.');
  else if (raw.length === 0) errors.add('fichier', 'questions', 'au moins une question attendue.');
  else if (raw.length > LIMITS.maxQuestions)
    errors.add(
      'fichier',
      'questions',
      `${raw.length} questions ; ${LIMITS.maxQuestions} au plus (RG-21).`,
    );

  const questions = [];
  if (raw && raw.length <= LIMITS.maxQuestions) {
    raw.forEach((r, i) => {
      const where = labelOf
        ? labelOf(i, r)
        : `Question ${i + 1}${r && isStr(r.id) ? ` (${r.id})` : ''}`;
      const q = validateQuestion(v1 ? convertV1(r ?? {}, i) : r, where, errors, ctx);
      if (q) questions.push(q);
    });
  }
  const ok = errors.ok;
  return {
    ok,
    errors: errors.list,
    total: errors.total,
    data: ok ? { ...header, questions } : null,
    convertedFromV1: v1,
  };
}

// ------------------------------------------------------------------------------- taxonomie

function checkCode(errors, where, code) {
  if (!isStr(code) || !CODE_RE.test(code)) {
    errors.add(
      where,
      'code',
      `code « ${code} » invalide (majuscules, chiffres, - et _, 2 à 24 caractères).`,
    );
    return false;
  }
  return true;
}
function checkKeywords(errors, where, list) {
  if (list == null) return;
  if (!Array.isArray(list)) {
    errors.add(where, 'keywords', 'tableau attendu.');
    return;
  }
  for (const k of list)
    if (!isStr(k) || !KEYWORD_RE.test(k))
      errors.add(where, 'keywords', `le mot-clé « ${k} » n'est pas au bon format.`);
}
function checkNames(errors, where, o) {
  if (!optStr(o.name_fr) && !optStr(o.name_en))
    errors.add(where, 'name_fr / name_en', 'au moins un nom attendu.');
}

/** `question_count` est facultatif ; l'écart avec la banque est contrôlé par `qz validate --all`. */
function checkQuestionCount(errors, where, { question_count: count }) {
  if (count != null && !isInt(count, 0, LIMITS.maxQuestions))
    errors.add(where, 'question_count', `entier de 0 à ${LIMITS.maxQuestions} attendu.`);
}

/**
 * Valide taxonomy.json : structure, références, examens et examens blancs.
 * `allowUnusableExams` accepte un examen dont le blueprint est vide ou ne fait pas 100 % : il est
 * enregistré mais inutilisable (UC-31). La publication (`qz validate`) le refuse (RG-61).
 */
export function validateTaxonomy(tax, { allowUnusableExams = false } = {}) {
  const errors = new Errors();
  if (!tax || tax.format !== 'react-quiz/taxonomy')
    errors.add('taxonomy', 'format', 'doit valoir « react-quiz/taxonomy ».');
  if (!tax || tax.schema_version !== '2.0')
    errors.add('taxonomy', 'schema_version', 'doit valoir « 2.0 ».');
  if (!tax) return { ok: false, errors: errors.list, total: errors.total };

  const uniq = (kind, list) => {
    const seen = new Set();
    for (const x of list) {
      if (seen.has(x.code)) errors.add(`${kind} ${x.code}`, 'code', 'code en double.');
      seen.add(x.code);
    }
    return seen;
  };
  const domains = tax.domains ?? [];
  const courses = tax.courses ?? [];
  const works = tax.works ?? [];
  const exams = tax.exams ?? [];
  const simus = tax.simu_exams ?? [];

  const dCodes = uniq('Domaine', domains);
  const cCodes = uniq('Cours', courses);
  const wCodes = uniq('Œuvre', works);
  const eCodes = uniq('Examen', exams);
  uniq('Examen blanc', simus);

  for (const d of domains) {
    const w = `Domaine ${d.code}`;
    checkCode(errors, w, d.code);
    checkNames(errors, w, d);
    checkKeywords(errors, w, d.keywords);
  }
  for (const c of courses) {
    const w = `Cours ${c.code}`;
    checkCode(errors, w, c.code);
    checkNames(errors, w, c);
    checkKeywords(errors, w, c.keywords);
    if (!dCodes.has(c.domain_code))
      errors.add(w, 'domain_code', `le domaine « ${c.domain_code} » n'existe pas.`);
  }
  const sectionsOf = {};
  for (const wk of works) {
    const w = `Œuvre ${wk.code}`;
    if (!checkCode(errors, w, wk.code)) continue;
    checkNames(errors, w, wk);
    checkKeywords(errors, w, wk.keywords);
    if (!cCodes.has(wk.course_code))
      errors.add(w, 'course_code', `le cours « ${wk.course_code} » n'existe pas.`);
    if (wk.file !== bankFileName(wk.code))
      errors.add(
        w,
        'file',
        `doit valoir « ${bankFileName(wk.code)} » (nom dérivé du code, PB-07).`,
      );
    if (wk.language_primary != null && !LANGS.includes(wk.language_primary))
      errors.add(w, 'language_primary', 'en ou fr attendu.');
    if (wk.pass_threshold_percent != null && !isInt(wk.pass_threshold_percent, 0, 100))
      errors.add(w, 'pass_threshold_percent', 'entier de 0 à 100 attendu.');
    checkQuestionCount(errors, w, wk);
    const secs = new Set();
    for (const s of wk.sections ?? []) {
      if (checkCode(errors, `${w} section`, s.code)) {
        if (secs.has(s.code)) errors.add(w, 'sections', `section « ${s.code} » en double.`);
        secs.add(s.code);
        checkQuestionCount(errors, `${w} section ${s.code}`, s);
      }
    }
    sectionsOf[wk.code] = secs;
  }
  for (const g of tax.glossary ?? []) {
    if (!isStr(g.term) || !KEYWORD_RE.test(g.term))
      errors.add('Glossaire', 'term', `terme « ${g.term} » invalide.`);
  }

  const examByCode = {};
  for (const ex of exams) {
    const w = `Examen ${ex.code}`;
    if (!checkCode(errors, w, ex.code)) continue;
    examByCode[ex.code] = ex;
    checkNames(errors, w, ex);
    if (!cCodes.has(ex.course_code))
      errors.add(w, 'course_code', `le cours « ${ex.course_code} » n'existe pas.`);
    if (!isInt(ex.question_count, 1, LIMITS.examQuestions))
      errors.add(w, 'question_count', `entier de 1 à ${LIMITS.examQuestions} attendu.`);
    if (!isInt(ex.duration_minutes, 1, LIMITS.examMinutes))
      errors.add(w, 'duration_minutes', `entier de 1 à ${LIMITS.examMinutes} attendu.`);
    if (!isInt(ex.pass_threshold_percent, 0, 100))
      errors.add(w, 'pass_threshold_percent', 'entier de 0 à 100 attendu.');
    if (
      !Array.isArray(ex.languages) ||
      ex.languages.length === 0 ||
      ex.languages.some((l) => !LANGS.includes(l))
    )
      errors.add(w, 'languages', 'tableau non vide de en / fr attendu.');
    if (ex.question_format !== 'single-choice')
      errors.add(w, 'question_format', 'seul « single-choice » est pris en charge.');
    for (const b of ['allow_back_navigation', 'allow_flagging', 'breaks_allowed'])
      if (typeof ex[b] !== 'boolean') errors.add(w, b, 'booléen attendu.');
    const sources = Array.isArray(ex.source_works) ? ex.source_works : [];
    if (!sources.length) errors.add(w, 'source_works', 'au moins une œuvre attendue.');
    for (const s of sources)
      if (!wCodes.has(s)) errors.add(w, 'source_works', `l'œuvre « ${s} » n'existe pas.`);
    const bp = Array.isArray(ex.blueprint) ? ex.blueprint : [];
    if (!bp.length && !allowUnusableExams)
      errors.add(w, 'blueprint', 'au moins un groupe attendu (RG-61).');
    let sum = 0;
    const gCodes = new Set();
    for (const g of bp) {
      const gw = `${w} groupe ${g.group_code}`;
      checkCode(errors, gw, g.group_code);
      if (gCodes.has(g.group_code)) errors.add(gw, 'group_code', 'groupe en double.');
      gCodes.add(g.group_code);
      if (!isInt(g.weight_percent, 1, 100))
        errors.add(gw, 'weight_percent', 'entier de 1 à 100 attendu.');
      else sum += g.weight_percent;
      if (!Array.isArray(g.selectors) || !g.selectors.length)
        errors.add(gw, 'selectors', 'au moins un sélecteur attendu.');
      for (const sel of g.selectors ?? []) {
        if (!sources.includes(sel.work_code))
          errors.add(
            gw,
            'selectors.work_code',
            `l'œuvre « ${sel.work_code} » n'est pas dans source_works.`,
          );
        for (const sc of sel.section_codes ?? [])
          if (sectionsOf[sel.work_code] && !sectionsOf[sel.work_code].has(sc))
            errors.add(
              gw,
              'selectors.section_codes',
              `la section « ${sc} » n'existe pas dans « ${sel.work_code} ».`,
            );
        checkKeywords(errors, gw, sel.keywords);
      }
    }
    if (bp.length && sum !== 100 && !allowUnusableExams)
      errors.add(
        w,
        'blueprint',
        `la somme des poids vaut ${sum} % au lieu de 100 % : examen inutilisable (RG-61).`,
      );
  }

  for (const s of simus) {
    const w = `Examen blanc ${s.code}`;
    if (!checkCode(errors, w, s.code)) continue;
    checkNames(errors, w, s);
    const ex = examByCode[s.exam_code];
    if (!eCodes.has(s.exam_code)) {
      errors.add(w, 'exam_code', `l'examen « ${s.exam_code} » n'existe pas.`);
      continue;
    }
    if (!SIMU_MODES.includes(s.mode)) errors.add(w, 'mode', 'strict ou training attendu.');
    if (s.question_count != null && !isInt(s.question_count, 1, LIMITS.examQuestions))
      errors.add(w, 'question_count', 'entier ou null attendu.');
    if (s.duration_minutes != null && !isInt(s.duration_minutes, 1, LIMITS.examMinutes))
      errors.add(w, 'duration_minutes', 'entier ou null attendu.');
    if (s.pass_threshold_percent != null && !isInt(s.pass_threshold_percent, 0, 100))
      errors.add(w, 'pass_threshold_percent', 'entier de 0 à 100 ou null attendu.');
    if (s.segment_size != null && !SEGMENT_SIZES.includes(s.segment_size))
      errors.add(w, 'segment_size', `valeurs autorisées : ${SEGMENT_SIZES.join(', ')}.`);
    if (s.sampling != null && !SAMPLINGS.includes(s.sampling))
      errors.add(w, 'sampling', 'blueprint ou uniform attendu.');
    if (s.language != null && !LANGS.includes(s.language))
      errors.add(w, 'language', 'en, fr ou null attendu.');
    if (s.feedback_mode != null && !FEEDBACK_MODES.includes(s.feedback_mode))
      errors.add(w, 'feedback_mode', 'immediate ou end attendu.');
    if (s.presentation_mode != null && !PRESENTATION_MODES.includes(s.presentation_mode))
      errors.add(w, 'presentation_mode', 'interactive ou recall attendu.');
    if (s.mode === 'strict' && ex) {
      if (s.segment_size && !ex.breaks_allowed)
        errors.add(
          w,
          'segment_size',
          "doit valoir 0 en mode strict : l'examen n'autorise pas les pauses (RG-64).",
        );
      if (s.feedback_mode && s.feedback_mode !== 'end')
        errors.add(w, 'feedback_mode', 'doit valoir « end » en mode strict (RG-64).');
      if (s.presentation_mode && s.presentation_mode !== 'interactive')
        errors.add(w, 'presentation_mode', 'doit valoir « interactive » en mode strict (RG-64).');
    }
  }

  return { ok: errors.ok, errors: errors.list, total: errors.total };
}
