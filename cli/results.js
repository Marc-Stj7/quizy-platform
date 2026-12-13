// Résultats JSON v2 (FORMATS-IMPORT-EXPORT.md §5) : construction, lecture d'un dossier de résultats.
import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { groupStats, mastery, scoreSession } from '../src/domain/scoring.js';
import { readJsonFile } from './workspace.js';

/** Empreinte des banques utilisées (RG-66) : un même seed ne redonne le même examen que si elle est identique. */
export function bankHash(questionsByWork, workCodes) {
  const h = createHash('sha256');
  for (const code of [...workCodes].sort())
    h.update(code).update(JSON.stringify(questionsByWork[code] ?? []));
  return `sha256:${h.digest('hex').slice(0, 12)}`;
}

const stamp = (d) => d.toISOString().replace(/[-:]/g, '').replace('T', '-').slice(0, 15); // AAAAMMJJ-HHMMSS
export const resultsFileName = (date) => `quiz-resultats-${stamp(date)}.json`; // RG-27

export function buildResults({
  exam,
  simu,
  draw,
  answers,
  startedAt,
  finishedAt,
  pauses,
  bankHashValue,
  endedBy,
  languageSwitches,
}) {
  const items = draw.items.map((it, i) => {
    const a = answers[i];
    const q = it.question;
    const answered = a.choicePos != null;
    const userIndex = answered ? it.displayedOrder[a.choicePos] : null;
    const correct = answered && userIndex === q.correct_answer_index;
    return {
      question_id: q.id,
      segment: draw.settings.segmentSize ? Math.floor(i / draw.settings.segmentSize) + 1 : 1,
      section_code: q.section_code ?? null,
      blueprint_group: it.groupCode,
      difficulty: q.difficulty,
      keywords: q.keywords ?? [],
      question_en: q.question_en ?? null,
      question_fr: q.question_fr ?? null,
      options_en: q.options_en ?? null,
      options_fr: q.options_fr ?? null,
      displayed_order: it.displayedOrder,
      correct_answer_index: q.correct_answer_index,
      user_answer_index: userIndex,
      is_correct: correct,
      dont_know_checked: a.dontKnow,
      flagged: a.flagged,
      timed_out: !answered && endedBy === 'timeout',
      mastery: mastery({ answered, correct, dontKnow: a.dontKnow }),
      recall_text: null,
      language_displayed: a.language ?? draw.settings.language,
      time_spent_seconds:
        a.answeredAt && a.shownAt ? Math.round((a.answeredAt - a.shownAt) / 1000) : null,
      points: 0,
      timestamp_shown: a.shownAt ? new Date(a.shownAt).toISOString() : null,
      timestamp_answered: a.answeredAt ? new Date(a.answeredAt).toISOString() : null,
      explanation_en: q.explanation_en ?? null,
      explanation_fr: q.explanation_fr ?? null,
    };
  });
  const scoreInput = items.map((x) => ({
    answered: x.user_answer_index != null,
    correct: x.is_correct,
    dontKnow: x.dont_know_checked,
  }));
  const score = scoreSession(scoreInput, draw.settings.passThreshold);
  const groups = groupStats(
    items.map((x) => ({ ...x, answered: x.user_answer_index != null, correct: x.is_correct })),
    (x) => x.blueprint_group,
  );
  const pauseSeconds = pauses.reduce((a, p) => a + p.seconds, 0);
  const playSeconds = Math.max(0, Math.round((finishedAt - startedAt) / 1000) - pauseSeconds);

  return {
    format: 'react-quiz/results',
    schema_version: '2.0',
    exported_at: new Date(finishedAt).toISOString(),
    export_filter: 'all',
    session_metadata: {
      session_id: globalThis.crypto.randomUUID(),
      source_type: 'bank',
      source_title: exam.name_fr ?? exam.name_en,
      domain_code: null,
      course_code: exam.course_code,
      work_code: exam.source_works.length === 1 ? exam.source_works[0] : null,
      section_codes: [],
      keyword_filter: { mode: 'any', keywords: [] },
      language_primary: draw.settings.language,
      language_secondary: null,
      language_switches: languageSwitches,
      profile_code: null,
      settings: {
        question_count: draw.requested,
        difficulty: 'mixte',
        presentation_mode: draw.settings.presentationMode,
        feedback_mode: draw.settings.feedbackMode,
        timer_mode: 'global',
        global_seconds_per_question: Math.round(
          (draw.durationMinutes * 60) / Math.max(1, draw.delivered),
        ),
        segment_size: draw.settings.segmentSize,
        keyword_hints: draw.settings.keywordHints,
      },
      pass_threshold_percent: draw.settings.passThreshold,
      batch_size: draw.settings.segmentSize,
      max_break_minutes: draw.settings.maxBreakMinutes,
      started_at: new Date(startedAt).toISOString(),
      finished_at: new Date(finishedAt).toISOString(),
      play_seconds: playSeconds,
      pause_seconds: pauseSeconds,
      total_questions: score.total,
      correct_count: score.correct,
      score_points: 0,
      max_points: 0,
      score_percent: score.percent,
      passed: score.passed,
      mastery: score.mastery,
      exam: {
        exam_code: exam.code,
        simu_exam_code: simu.code,
        mode: simu.mode,
        seed: draw.seed,
        bank_hash: bankHashValue,
        sampling: draw.settings.sampling,
        requested_questions: draw.requested,
        delivered_questions: draw.delivered,
        duration_minutes: draw.durationMinutes,
        time_used_seconds: playSeconds,
        ended_by: endedBy,
        coverage_warnings: draw.coverageWarnings,
        blueprint: exam.blueprint.map((g) => ({
          group_code: g.group_code,
          weight_percent: g.weight_percent,
          questions: groups[g.group_code]?.questions ?? 0,
          correct: groups[g.group_code]?.correct ?? 0,
          score_percent: groups[g.group_code]?.percent ?? null,
        })),
      },
    },
    pauses,
    items,
  };
}

/** Lit les résultats JSON v2 d'un dossier (taille contrôlée, fichiers invalides ignorés). */
export async function readResultsDir(dir) {
  let names;
  try {
    names = await fs.readdir(dir);
  } catch {
    return [];
  }
  const out = [];
  for (const n of names.filter((x) => /^quiz-resultats-.*\.json$/.test(x)).sort()) {
    try {
      const data = await readJsonFile(path.join(dir, n));
      if (
        data?.format === 'react-quiz/results' &&
        Array.isArray(data.items) &&
        data.session_metadata
      )
        out.push({ file: n, data });
    } catch {
      /* fichier illisible : ignoré */
    }
  }
  return out;
}

/** RG-29 / R9 : score et groupes RECALCULÉS à partir des réponses, jamais repris du fichier. */
export function sessionSummary(data) {
  const items = data.items.map((x) => ({
    answered: Number.isInteger(x.user_answer_index),
    correct:
      Number.isInteger(x.user_answer_index) && x.user_answer_index === x.correct_answer_index,
    dontKnow: x.dont_know_checked === true,
    group: x.blueprint_group,
  }));
  const threshold = Number.isInteger(data.session_metadata.pass_threshold_percent)
    ? data.session_metadata.pass_threshold_percent
    : 50;
  const score = scoreSession(items, threshold);
  const groups = groupStats(items, (x) => x.group);
  return {
    date: data.session_metadata.started_at,
    delivered: items.length,
    percent: score.percent,
    passed: score.passed,
    groups,
  };
}
