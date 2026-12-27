// qz exam create|delete · qz exam blueprint set|remove · qz simu-exam create|delete (UC-31, UC-32)
import {
  DEFAULT_PASS_THRESHOLD,
  LANGS,
  LIMITS,
  MAX_BREAK_MINUTES,
  SAMPLINGS,
  SEGMENT_SIZES,
  SIMU_MODES,
} from '../../src/domain/constants.js';
import { isUsable } from '../../src/domain/exams.js';
import { nameOf } from '../../src/domain/taxonomy.js';
import {
  CliError,
  UsageError,
  editTaxonomy,
  readTaxonomy,
  resolveWorkspace,
} from '../workspace.js';
import { blueprintShow, findExam } from './exam.js';
import { confirm, done, find, findSection } from './structure.js';
import {
  flag,
  keywordList,
  names,
  optionalChoice,
  optionalInt,
  optionalText,
  requiredCode,
  requiredCodes,
  requiredInt,
} from './options.js';

const examOf = (taxonomy, code) => findExam({ taxonomy }, code);
const withExam = (taxonomy, exam) => ({
  ...taxonomy,
  exams: taxonomy.exams.map((e) => (e.code === exam.code ? exam : e)),
});

/** Langues de l'épreuve : `en`, `fr`, `en,fr` ou `fr,en` ; la première est imposée en mode strict. */
function languages(values) {
  if (values.lang == null) return ['en'];
  const list = values.lang.split(',').map((l) => l.trim());
  if (list.some((l) => !LANGS.includes(l)) || new Set(list).size !== list.length)
    throw UsageError('--lang attend en, fr ou en,fr.');
  return list;
}

// ------------------------------------------------------------------------------- examen

export async function examCreate(ctx) {
  const { values } = ctx;
  const code = requiredCode(values);
  const courseCode = requiredCode(values, 'course');
  const exam = {
    code,
    course_code: courseCode,
    provider: optionalText(values, 'provider'),
    official_code: optionalText(values, 'official-code'),
    version: optionalText(values, 'official-version'),
    ...names(values),
    languages: languages(values),
    question_count: requiredInt(values, 'questions', 1, LIMITS.examQuestions),
    duration_minutes: requiredInt(values, 'duration', 1, LIMITS.examMinutes),
    pass_threshold_percent: optionalInt(values, 'threshold', 0, 100) ?? DEFAULT_PASS_THRESHOLD,
    question_format: 'single-choice',
    allow_back_navigation: flag(values, 'back-navigation', true),
    allow_flagging: flag(values, 'flagging', true),
    breaks_allowed: flag(values, 'breaks', false),
    source_works: requiredCodes(values, 'source-works'),
    note_fr: optionalText(values, 'note-fr', LIMITS.explanation),
    note_en: optionalText(values, 'note-en', LIMITS.explanation),
    blueprint: [],
  };

  await editTaxonomy(resolveWorkspace(values.workspace), (taxonomy) => {
    find(taxonomy, 'course', courseCode);
    for (const work of exam.source_works) find(taxonomy, 'work', work);
    const exams = taxonomy.exams ?? [];
    if (exams.some((e) => e.code === code))
      throw new CliError(
        `L'examen « ${code} » existe déjà. Pour le voir : qz exam show --code "${code}"`,
        2,
      );
    return { taxonomy: { ...taxonomy, exams: [...exams, exam] } };
  });
  return done(
    ctx,
    `Ajout : ${code}, ${nameOf(exam)}. Examen inutilisable tant que son blueprint ne fait pas 100 % : qz exam blueprint set --exam "${code}" --group "…" --name "…" --weight … --sections "${exam.source_works[0]}:…"`,
    exam,
  );
}

/** Le code est toujours à retaper ; un examen qui a des examens blancs demande aussi --force. */
export async function examDelete(ctx) {
  const { values, out } = ctx;
  const root = resolveWorkspace(values.workspace);
  const code = requiredCode(values);
  const simusOf = (taxonomy) => {
    examOf(taxonomy, code);
    return (taxonomy.simu_exams ?? []).filter((s) => s.exam_code === code).map((s) => s.code);
  };

  const simus = simusOf(await readTaxonomy(root));
  if (simus.length) {
    const details = `L'examen « ${code} » contient : examens blancs ${simus.join(', ')}.`;
    if (!values.force)
      throw new CliError(
        `${details} Supprimez-les d'abord, ou ajoutez --force pour tout supprimer.`,
        2,
      );
    if (!values.quiet && !values.json) out.text(`${details} Tout sera supprimé.`);
  }
  await confirm(ctx, code);
  // Refait sous verrou : seuls les examens blancs annoncés peuvent être supprimés.
  await editTaxonomy(
    root,
    (taxonomy) => {
      if (JSON.stringify(simusOf(taxonomy)) !== JSON.stringify(simus))
        throw new CliError('Le contenu a changé entre-temps : relancez la commande.', 4);
      return {
        taxonomy: {
          ...taxonomy,
          exams: taxonomy.exams.filter((e) => e.code !== code),
          simu_exams: (taxonomy.simu_exams ?? []).filter((s) => s.exam_code !== code),
        },
      };
    },
    ctx.saving,
  );
  return done(ctx, `Suppression : ${code}`, { deleted: code });
}

// ------------------------------------------------------------------------------- blueprint

/** `ŒUVRE:SECTION,SECTION`, ou `ŒUVRE` pour toute l'œuvre. L'œuvre doit être une source de l'examen. */
function selectorOf(taxonomy, exam, spec, keywords) {
  const [workCode, sectionList = '', extra] = spec.split(':').map((x) => x.trim());
  const hint = `Écrivez --sections "ŒUVRE:SECTION,SECTION", ou --sections "ŒUVRE" pour toute l'œuvre.`;
  if (extra !== undefined) throw UsageError(`--sections « ${spec} » mal écrit. ${hint}`);
  if (!exam.source_works.includes(workCode))
    throw new CliError(
      `« ${workCode} » n'est pas une œuvre source de l'examen ${exam.code} (sources : ${exam.source_works.join(', ')}). ${hint}`,
      2,
    );
  const work = find(taxonomy, 'work', workCode);
  const sections = [...new Set(sectionList.split(',').map((s) => s.trim()))].filter(Boolean);
  for (const section of sections) findSection(work, section);
  return { work_code: workCode, section_codes: sections, keywords };
}

/** Après un changement : la couverture (UC-31), et le code 5 tant que les poids ne font pas 100 %. */
function showBlueprint(ctx, exam, message) {
  const { values, out } = ctx;
  if (values.quiet) return isUsable(exam) ? 0 : 5;
  if (!values.json) out.text(message);
  return blueprintShow({ ...ctx, values: { ...values, exam: exam.code } });
}

/** Ajoute un groupe, ou modifie un groupe existant sans changer sa place ni ce qui n'est pas précisé. */
export async function blueprintSet(ctx) {
  const { values } = ctx;
  const examCode = requiredCode(values, 'exam');
  const groupCode = requiredCode(values, 'group');
  const weight = requiredInt(values, 'weight', 1, 100);
  const keywords = values.keywords == null ? null : keywordList(values, 'keywords');
  const specs = values.sections ?? [];

  const { exam } = await editTaxonomy(
    resolveWorkspace(values.workspace),
    (taxonomy) => {
      const current = examOf(taxonomy, examCode);
      const existing = current.blueprint.find((g) => g.group_code === groupCode);
      if (!existing && !specs.length)
        throw UsageError(
          `Option --sections manquante : --sections "${current.source_works[0]}:SECTION,SECTION", ou --sections "${current.source_works[0]}" pour toute l'œuvre.`,
        );
      const renamed = [values.name, values['name-en']].some((n) => n?.trim());
      const given = renamed
        ? Object.fromEntries(Object.entries(names(values)).filter(([, n]) => n))
        : {};
      const selectors = specs.length
        ? specs.map((spec) => selectorOf(taxonomy, current, spec, keywords ?? []))
        : existing.selectors.map((s) => (keywords ? { ...s, keywords } : s));
      const group = existing
        ? { ...existing, ...given, weight_percent: weight, selectors }
        : { group_code: groupCode, ...names(values), weight_percent: weight, selectors };
      const blueprint = existing
        ? current.blueprint.map((g) => (g.group_code === groupCode ? group : g))
        : [...current.blueprint, group];
      const exam = { ...current, blueprint };
      return { taxonomy: withExam(taxonomy, exam), exam };
    },
    ctx.saving,
  );
  return showBlueprint(ctx, exam, `Groupe ${groupCode} enregistré dans ${examCode}.`);
}

export async function blueprintRemove(ctx) {
  const { values } = ctx;
  const examCode = requiredCode(values, 'exam');
  const groupCode = requiredCode(values, 'group');
  const { exam } = await editTaxonomy(
    resolveWorkspace(values.workspace),
    (taxonomy) => {
      const current = examOf(taxonomy, examCode);
      if (!current.blueprint.some((g) => g.group_code === groupCode))
        throw new CliError(
          `Le groupe « ${groupCode} » n'existe pas dans « ${examCode} ». Groupes : qz exam blueprint show --exam "${examCode}"`,
          3,
        );
      const exam = {
        ...current,
        blueprint: current.blueprint.filter((g) => g.group_code !== groupCode),
      };
      return { taxonomy: withExam(taxonomy, exam), exam };
    },
    ctx.saving,
  );
  return showBlueprint(ctx, exam, `Groupe ${groupCode} retiré de ${examCode}.`);
}

// ------------------------------------------------------------------------------- examen blanc

/** Valeurs non précisées : celles de l'examen (null, RG-62) ; tranches de 20 en entraînement (RG-64). */
export async function simuCreate(ctx) {
  const { values } = ctx;
  const code = requiredCode(values);
  const examCode = requiredCode(values, 'exam');
  const texts = names(values);
  const mode = optionalChoice(values, 'mode', SIMU_MODES) ?? 'strict';
  const questions = optionalInt(values, 'questions', 1, LIMITS.examQuestions);
  const duration = optionalInt(values, 'duration', 1, LIMITS.examMinutes);
  const threshold = optionalInt(values, 'threshold', 0, 100);
  const batch = optionalChoice(values, 'batch-size', SEGMENT_SIZES);
  const sampling = optionalChoice(values, 'sampling', SAMPLINGS) ?? 'blueprint';
  const language = optionalChoice(values, 'lang', LANGS);
  const segment = batch == null ? (mode === 'training' ? 20 : 0) : Number(batch);

  const { simu } = await editTaxonomy(resolveWorkspace(values.workspace), (taxonomy) => {
    const exam = examOf(taxonomy, examCode);
    if (questions > exam.question_count)
      throw UsageError(
        `--questions vaut au plus ${exam.question_count}, le nombre de questions de l'examen ${exam.code}.`,
      );
    if (mode === 'strict' && segment && !exam.breaks_allowed)
      throw UsageError(
        `--batch-size : l'examen ${exam.code} interdit les pauses (RG-64), un examen blanc strict ne se découpe pas en tranches.`,
      );
    const simus = taxonomy.simu_exams ?? [];
    if (simus.some((s) => s.code === code))
      throw new CliError(
        `L'examen blanc « ${code} » existe déjà. Pour le voir : qz simu-exam show --code "${code}"`,
        2,
      );
    const simu = {
      code,
      exam_code: examCode,
      ...texts,
      mode,
      question_count: questions,
      duration_minutes: duration,
      pass_threshold_percent: threshold,
      segment_size: segment,
      max_break_minutes: MAX_BREAK_MINUTES,
      sampling,
      prefer_unseen: Boolean(values['prefer-unseen']),
      language,
      feedback_mode: 'end',
      presentation_mode: 'interactive',
    };
    return { taxonomy: { ...taxonomy, simu_exams: [...simus, simu] }, simu };
  });
  return done(ctx, `Ajout : ${code}, ${nameOf(simu)} (examen ${examCode}, mode ${mode})`, simu);
}

export async function simuDelete(ctx) {
  const { values } = ctx;
  const root = resolveWorkspace(values.workspace);
  const code = requiredCode(values);
  const without = (taxonomy) => {
    const simus = taxonomy.simu_exams ?? [];
    if (!simus.some((s) => s.code === code))
      throw new CliError(`Examen blanc inconnu : « ${code} ». Liste : qz simu-exam list`, 3);
    return { taxonomy: { ...taxonomy, simu_exams: simus.filter((s) => s.code !== code) } };
  };
  without(await readTaxonomy(root)); // un code inconnu est signalé avant la confirmation
  await confirm(ctx, code);
  await editTaxonomy(root, without, ctx.saving);
  return done(ctx, `Suppression : ${code}`, { deleted: code });
}
