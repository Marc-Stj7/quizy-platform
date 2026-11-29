// Valeurs des règles de gestion (DAF 2.1). Module PUR : ni navigateur, ni Node.

export const PASS_THRESHOLD_DEFAULT = 50; // RG-13
export const DIFFICULTIES = ['facile', 'moyen', 'difficile']; // RG-15
export const POINTS = { facile: 10, moyen: 20, difficile: 30 }; // RG-05
export const LANGS = ['en', 'fr'];

export const LIMITS = Object.freeze({
  maxFileBytes: 2 * 1024 * 1024, // RG-21
  maxQuestions: 1000, // RG-21
  maxErrors: 20, // RG-23
  title: 120,
  questionText: 500, // RG-22
  optionText: 200,
  explanation: 1000,
  context: 2000,
  keywordsPerQuestion: 10,
  recallText: 200, // RG-40
  examQuestions: 1000, // RG-60
  examMinutes: 600,
});

export const CODE_RE = /^[A-Z0-9][A-Z0-9_-]{1,23}$/;
export const KEYWORD_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
export const QUESTION_ID_RE = /^[A-Za-z0-9_-]{1,40}$/;

export const DEFAULT_GLOBAL_SECONDS_PER_QUESTION = 60; // RG-41
export const MAX_BREAK_MINUTES = 10; // RG-25

export const SIMU_MODES = ['strict', 'training']; // RG-64
export const SAMPLINGS = ['blueprint', 'uniform'];
export const FEEDBACK_MODES = ['immediate', 'end'];
export const PRESENTATION_MODES = ['interactive', 'recall'];
export const SEGMENT_SIZES = [0, 10, 20, 25]; // RG-24

// RG-67 : indice de préparation
export const READINESS = Object.freeze({
  window: 3,
  minShareOfExam: 0.4,
  readyMargin: 5,
  groupTolerance: 10,
});

/** Nom du fichier de banque, dérivé d'un code d'œuvre validé (PB-07). */
export const bankFileName = (workCode) => `${workCode.toLowerCase()}.questions.json`;
