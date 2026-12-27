// Examens et examens blancs (RG-60 à RG-69). Module PUR, partagé par le web et Quizy.
import { DEFAULT_GLOBAL_SECONDS_PER_QUESTION, READINESS } from './constants.js';
import { mulberry32, shuffle } from './random.js';

/**
 * Répartit n unités proportionnellement aux poids, par la méthode des plus forts restes
 * (RG-63). Calcul en entiers : pas d'erreur d'arrondi. Égalité : ordre des poids.
 */
export function allocate(weights, n) {
  const total = weights.reduce((a, b) => a + b, 0);
  if (total <= 0 || n <= 0) return weights.map(() => 0);
  const base = weights.map((w) => Math.floor((w * n) / total));
  const rest = n - base.reduce((a, b) => a + b, 0);
  const order = weights
    .map((w, i) => ({ i, r: (w * n) % total }))
    .sort((a, b) => b.r - a.r || a.i - b.i);
  for (let k = 0; k < rest; k++) base[order[k].i]++;
  return base;
}

/** Une question correspond-elle à un sélecteur de groupe ? */
export function matchesSelector(question, workCode, selector) {
  if (selector.work_code !== workCode) return false;
  const sections = selector.section_codes ?? [];
  if (sections.length && !sections.includes(question.section_code)) return false;
  const kws = selector.keywords ?? [];
  if (kws.length && !(question.keywords ?? []).some((k) => kws.includes(k))) return false;
  return true;
}

/**
 * Range les questions des banques dans les groupes du blueprint. Une question qui correspond
 * à plusieurs groupes va dans le PREMIER (RG-61).
 * banks : { [workCode]: questions[] }
 */
export function groupQuestions(exam, banks) {
  const groups = exam.blueprint.map((g) => ({ ...g, items: [] }));
  for (const workCode of exam.source_works) {
    for (const question of banks[workCode] ?? []) {
      const g = groups.find((grp) =>
        grp.selectors.some((s) => matchesSelector(question, workCode, s)),
      );
      if (g) g.items.push({ workCode, question });
    }
  }
  return groups;
}

export const blueprintSum = (exam) => exam.blueprint.reduce((a, g) => a + g.weight_percent, 0);

/** Un examen dont les poids ne font pas 100 % ne se passe pas (RG-61). */
export const isUsable = (exam) => blueprintSum(exam) === 100;

/** Couverture de n questions, à partir du nombre de questions disponibles par groupe. */
function coverageOf(exam, availableByGroup, n) {
  const groups = exam.blueprint;
  const need = allocate(
    groups.map((g) => g.weight_percent),
    n,
  );
  const rows = groups.map((g, i) => ({
    group_code: g.group_code,
    name_fr: g.name_fr,
    name_en: g.name_en,
    weight_percent: g.weight_percent,
    required: need[i],
    available: availableByGroup[i],
    percent: need[i] ? Math.min(100, Math.round((availableByGroup[i] / need[i]) * 100)) : 100,
  }));
  const available = rows.reduce((a, r) => a + r.available, 0);
  return {
    rows,
    requested: n,
    available,
    deliverable: Math.min(n, available),
    usable: isUsable(exam),
  };
}

/** Couverture de la banque pour n questions (UC-31, `qz exam blueprint show`). */
export function coverage(exam, banks, n = exam.question_count) {
  return coverageOf(
    exam,
    groupQuestions(exam, banks).map((g) => g.items.length),
    n,
  );
}

/**
 * Même couverture, calculée avec les nombres de la taxonomie, sans lire les banques.
 * `exact` vaut faux si un sélecteur choisit par mots-clés : le nombre est alors un minimum.
 */
export function coverageFromCounts(exam, works, n = exam.question_count) {
  const available = exam.blueprint.map(() => 0);
  for (const workCode of exam.source_works) {
    const work = works.find((w) => w.code === workCode);
    if (!work) continue;
    const sections = work.sections ?? [];
    const inSections = sections.reduce((sum, s) => sum + s.question_count, 0);
    const parts = [
      ...sections.map((s) => ({ section_code: s.code, count: s.question_count })),
      { section_code: null, count: work.question_count - inSections },
    ];
    for (const part of parts) {
      const i = exam.blueprint.findIndex((g) =>
        g.selectors.some((s) => matchesSelector(part, workCode, s)),
      );
      if (i >= 0) available[i] += part.count;
    }
  }
  const exact = !exam.blueprint.some((g) => g.selectors.some((s) => s.keywords?.length));
  return { ...coverageOf(exam, available, n), exact };
}

/** RG-62 et RG-64 : réglages effectifs d'un examen blanc. */
export function effectiveSimuSettings(exam, simu) {
  const strict = simu.mode === 'strict';
  return {
    mode: simu.mode,
    feedbackMode: strict ? 'end' : (simu.feedback_mode ?? 'end'),
    presentationMode: strict ? 'interactive' : (simu.presentation_mode ?? 'interactive'),
    timerMode: 'global',
    segmentSize: strict
      ? exam.breaks_allowed
        ? (simu.segment_size ?? 0)
        : 0
      : (simu.segment_size ?? 20),
    maxBreakMinutes: simu.max_break_minutes ?? 10,
    allowLanguageSwitch: !strict,
    keywordHints: strict ? 'never' : 'after-answer',
    allowBackNavigation: strict ? exam.allow_back_navigation : true,
    allowFlagging: strict ? exam.allow_flagging : true,
    language: simu.language ?? exam.languages[0],
    passThreshold: simu.pass_threshold_percent ?? exam.pass_threshold_percent,
    sampling: simu.sampling ?? 'blueprint',
    preferUnseen: Boolean(simu.prefer_unseen),
  };
}

/** RG-62 : durée au prorata, qui conserve l'allure de l'épreuve réelle. */
export function proratedMinutes(exam, questions) {
  return Math.round((exam.duration_minutes * questions) / exam.question_count);
}

/** Allure affichée sur la fiche d'examen (RG-68), en secondes par question. */
export const paceSeconds = (exam) => Math.round((exam.duration_minutes * 60) / exam.question_count);

/** Ordre de tirage d'un groupe : jamais vues d'abord si demandé (RG-65), chaque partie mélangée. */
function candidates(items, rng, preferUnseen, seenIds) {
  if (!preferUnseen) return shuffle(items, rng);
  const unseen = items.filter((it) => !seenIds.has(it.question.id));
  const seen = items.filter((it) => seenIds.has(it.question.id));
  return [...shuffle(unseen, rng), ...shuffle(seen, rng)];
}

/**
 * Tire un examen blanc (RG-63, RG-65, RG-66).
 * @returns {{ items, requested, delivered, durationMinutes, coverageWarnings, settings, seed }}
 */
export function drawSimuExam({ exam, simu, banks, seed, seenIds = new Set() }) {
  const settings = effectiveSimuSettings(exam, simu);
  const rng = mulberry32(seed);
  const requested = simu.question_count ?? exam.question_count;
  const groups = groupQuestions(exam, banks);
  const available = groups.reduce((a, g) => a + g.items.length, 0);
  const n = Math.min(requested, available);

  let take;
  const coverageWarnings = [];
  if (settings.sampling === 'uniform') {
    const all = groups.flatMap((g) => g.items.map((it) => ({ ...it, group_code: g.group_code })));
    take = candidates(all, rng, settings.preferUnseen, seenIds).slice(0, n);
  } else {
    const weights = groups.map((g) => g.weight_percent);
    const need = allocate(weights, n);
    const counts = need.map((k, i) => Math.min(k, groups[i].items.length));
    groups.forEach((g, i) => {
      if (need[i] > g.items.length)
        coverageWarnings.push({
          group_code: g.group_code,
          required: need[i],
          available: g.items.length,
        });
    });
    // Manque réparti sur les groupes qui ont encore des questions, au prorata de leur poids.
    let deficit = n - counts.reduce((a, b) => a + b, 0);
    while (deficit > 0) {
      const spare = groups.map((g, i) => (g.items.length > counts[i] ? weights[i] : 0));
      if (!spare.some((w) => w > 0)) break;
      const extra = allocate(spare, deficit);
      let given = 0;
      extra.forEach((e, i) => {
        const add = Math.min(e, groups[i].items.length - counts[i]);
        counts[i] += add;
        given += add;
      });
      if (given === 0) {
        const i = spare.findIndex((w) => w > 0);
        counts[i]++;
        given = 1;
      }
      deficit -= given;
    }
    take = groups.flatMap((g, i) =>
      candidates(g.items, rng, settings.preferUnseen, seenIds)
        .slice(0, counts[i])
        .map((it) => ({ ...it, group_code: g.group_code })),
    );
  }

  if (requested > available) {
    coverageWarnings.unshift({ group_code: '*', required: requested, available });
  }

  const items = shuffle(take, rng).map((it) => ({
    workCode: it.workCode,
    groupCode: it.group_code,
    question: it.question,
    displayedOrder: shuffle([0, 1, 2, 3], rng),
  }));

  const durationMinutes = simu.duration_minutes ?? proratedMinutes(exam, items.length);
  return {
    items,
    requested,
    delivered: items.length,
    durationMinutes,
    coverageWarnings,
    settings,
    seed,
  };
}

/** Secondes par question pour un chrono global hors examen (RG-41). */
export const globalSeconds = (count, pace = DEFAULT_GLOBAL_SECONDS_PER_QUESTION) => count * pace;

/**
 * RG-67 : indice de préparation sur les derniers examens blancs d'un examen.
 * sessions : [{ date, delivered, percent, groups: { [code]: { questions, correct } } }] (ordre quelconque)
 */
export function readiness(exam, sessions, threshold = exam.pass_threshold_percent) {
  const min = Math.ceil(exam.question_count * READINESS.minShareOfExam);
  const eligible = sessions
    .filter((s) => s.delivered >= min)
    .sort((a, b) => String(a.date).localeCompare(String(b.date)))
    .slice(-READINESS.window);
  if (eligible.length < READINESS.window)
    return { status: 'insufficient', mean: null, weakGroups: [], sessions: eligible.length };

  const mean =
    Math.round((eligible.reduce((a, s) => a + s.percent, 0) / eligible.length) * 10) / 10;
  const agg = {};
  for (const s of eligible) {
    for (const [code, g] of Object.entries(s.groups ?? {})) {
      agg[code] ??= { questions: 0, correct: 0 };
      agg[code].questions += g.questions;
      agg[code].correct += g.correct;
    }
  }
  const weakGroups = Object.entries(agg)
    .map(([code, g]) => ({ code, percent: Math.round((g.correct / g.questions) * 1000) / 10 }))
    .filter((g) => g.percent < threshold)
    .sort((a, b) => a.percent - b.percent);
  const groupsOk = weakGroups.every((g) => g.percent >= threshold - READINESS.groupTolerance);

  let status = 'not-ready';
  if (mean >= threshold + READINESS.readyMargin && groupsOk) status = 'ready';
  else if (mean >= threshold) status = 'almost';
  return { status, mean, weakGroups, sessions: eligible.length };
}

export const READINESS_LABELS = {
  insufficient: 'Données insuffisantes',
  'not-ready': 'Pas encore prêt',
  almost: 'Presque prêt',
  ready: 'Prêt',
};
