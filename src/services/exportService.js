/**
 * Export des questions et des résultats (UC-10, UC-13) aux formats de FORMATS §1 à §5.
 * Les fichiers sont créés dans le navigateur (Blob) : rien n'est envoyé à un serveur (R11).
 */
import { fileTimestamp, toIso } from '../domain/time.js';
import { toCsv } from './csv.js';
import { CSV_HEADER, FORMAT_VERSION, QUESTIONS_FORMAT, RESULTS_FORMAT } from './importService.js';

const LETTERS = ['A', 'B', 'C', 'D'];
// L'indicateur d'ordre des octets aide Excel à reconnaître l'UTF-8 (accents).
const UTF8_BOM = '﻿';

/** Nom d'un fichier exporté (RG-27) : « quiz-resultats-20261127-143205.json ». */
export function exportFileName(type, extension, now) {
  return `quiz-${type}-${fileTimestamp(now)}.${extension}`;
}

/** Fichier de questions JSON, réimportable tel quel (FORMATS §1). */
export function questionsToJson(questions, { title, passThreshold, now }) {
  const data = {
    format: QUESTIONS_FORMAT,
    version: FORMAT_VERSION,
    title,
    passThreshold,
    createdAt: toIso(now),
    questions: questions.map((q) => ({
      id: q.id,
      category: q.category,
      difficulty: q.difficulty,
      question: q.question,
      options: [...q.options],
      correctIndex: q.correctIndex,
      explanation: q.explanation,
    })),
  };
  return JSON.stringify(data, null, 2);
}

/** Fichier de questions CSV, réimportable (FORMATS §2). */
export function questionsToCsv(questions) {
  const rows = questions.map((q) => [
    q.category,
    q.difficulty,
    q.question,
    ...q.options,
    LETTERS[q.correctIndex],
    q.explanation,
  ]);
  return toCsv([CSV_HEADER, ...rows]);
}

/** Fichier de résultats JSON, réimportable (FORMATS §3). */
export function resultToJson(result, now) {
  const data = {
    format: RESULTS_FORMAT,
    version: FORMAT_VERSION,
    exportedAt: toIso(now),
    quiz: { ...result.quiz },
    settings: { ...result.settings },
    startedAt: result.startedAt,
    finishedAt: result.finishedAt,
    playSeconds: result.playSeconds,
    pauseSeconds: result.pauseSeconds,
    pauses: result.pauses.map((p) => ({ ...p })),
    score: result.score,
    maxScore: result.maxScore,
    correctCount: result.correctCount,
    total: result.total,
    percentage: result.percentage,
    passThreshold: result.passThreshold,
    passed: result.passed,
    answers: result.answers.map((a) => ({
      questionId: a.questionId,
      question: a.question,
      options: [...a.options],
      correctIndex: a.correctIndex,
      choiceIndex: a.choiceIndex,
      correct: a.correct,
      timedOut: a.timedOut,
      seconds: a.seconds,
      points: a.points,
      segment: a.segment,
      difficulty: a.difficulty,
      explanation: a.explanation,
      answeredAt: a.answeredAt,
    })),
  };
  return JSON.stringify(data, null, 2);
}

export const RESULT_CSV_HEADER = [
  'numero',
  'tranche',
  'question',
  'reponse_donnee',
  'bonne_reponse',
  'correcte',
  'temps_ecoule',
  'secondes',
  'points',
  'repondu_le',
];

/** Fichier de résultats CSV, pour les tableurs, non réimportable (FORMATS §4). */
export function resultToCsv(result) {
  const yesNo = (value) => (value ? 'oui' : 'non');
  const rows = result.answers.map((a, i) => [
    i + 1,
    a.segment,
    a.question,
    a.choiceIndex === null ? '' : a.options[a.choiceIndex],
    a.options[a.correctIndex],
    yesNo(a.correct),
    yesNo(a.timedOut),
    a.seconds,
    a.points,
    a.answeredAt,
  ]);
  return toCsv([RESULT_CSV_HEADER, ...rows]);
}

/** Fait télécharger un fichier par le navigateur. */
export function downloadFile(content, fileName, mimeType) {
  const blob = new Blob([content], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

/** Exporte des questions (`format` : 'json' ou 'csv'). Renvoie le nom du fichier. */
export function exportQuestions(questions, format, meta, now = Date.now()) {
  const fileName = exportFileName('questions', format, now);
  if (format === 'csv') {
    downloadFile(UTF8_BOM + questionsToCsv(questions), fileName, 'text/csv');
  } else {
    downloadFile(questionsToJson(questions, { ...meta, now }), fileName, 'application/json');
  }
  return fileName;
}

/** Exporte un résultat (`format` : 'json' ou 'csv'). Renvoie le nom du fichier. */
export function exportResult(result, format, now = Date.now()) {
  const fileName = exportFileName('resultats', format, now);
  if (format === 'csv') {
    downloadFile(UTF8_BOM + resultToCsv(result), fileName, 'text/csv');
  } else {
    downloadFile(resultToJson(result, now), fileName, 'application/json');
  }
  return fileName;
}
