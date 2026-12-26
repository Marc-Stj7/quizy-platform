/**
 * Constantes du jeu et des règles de gestion (DAF 2.1) : toutes les valeurs sont ici.
 * Module PUR, partagé par l'application web et la CLI : ni navigateur, ni Node.
 * Pour changer une règle, on modifie une valeur ; pour ajouter un critère, on ajoute une entrée.
 */

/** Difficultés (RG-04, RG-05) : points d'une bonne réponse et temps limite en secondes. */
export const DIFFICULTIES = {
  facile: { label: 'Facile', points: 10, timeLimit: 30 },
  moyen: { label: 'Moyen', points: 20, timeLimit: 30 },
  difficile: { label: 'Difficile', points: 30, timeLimit: 20 },
};

/** Valeur du réglage « Difficulté » qui accepte toutes les difficultés (RG-15). */
export const MIXED = 'mixte';

/** Bonus de rapidité (RG-06) : +5 points pour une bonne réponse en moins de 10 secondes. */
export const SPEED_BONUS = { points: 5, underSeconds: 10 };

/** Temps compté par question pour la durée estimée quand le chrono est désactivé (RG-16). */
export const UNTIMED_ESTIMATE_SECONDS = 20;

/** Durée maximale d'une pause entre deux tranches (RG-25), en secondes. */
export const PAUSE_MAX_SECONDS = 10 * 60;

/** Seuil de réussite par défaut, en pourcentage (RG-13). */
export const DEFAULT_PASS_THRESHOLD = 50;

/**
 * Messages d'appréciation (RG-09), du seuil le plus haut au plus bas.
 * Le premier dont `min` est atteint est retenu.
 */
export const APPRECIATIONS = [
  { min: 80, message: 'Excellent !' },
  { min: 50, message: 'Bien joué' },
  { min: 0, message: 'Continue tes efforts' },
];

/** Catégories de la banque intégrée (DAF §9). */
export const CATEGORIES = {
  javascript: { label: 'JavaScript', icon: '🟨' },
  react: { label: 'React', icon: '⚛️' },
  'html-css': { label: 'HTML & CSS', icon: '🎨' },
  culture: { label: 'Culture générale', icon: '🌍' },
  ceh: { label: 'CEH (cybersécurité)', icon: '🛡️' },
  pentest: { label: 'Test d’intrusion', icon: '🎯' },
  sysadmin: { label: 'Administration système', icon: '🐧' },
};

/**
 * Catégorie v1 d'un cours de la taxonomie v2 : code du cours en minuscules (JAVASCRIPT → javascript).
 * Les banques v2 alimentent ainsi les catégories de l'accueil (DAT §4.10).
 */
export const categoryOfCourse = (courseCode) => String(courseCode).toLowerCase();

/** Catégorie des meilleurs scores pour « Toutes les catégories ». */
export const ALL_CATEGORIES = 'toutes';

/** Catégorie par défaut d'une question importée et des meilleurs scores d'un quiz importé (RG-10). */
export const IMPORTED_CATEGORY = 'importe';

/** Libellé d'une catégorie, y compris les catégories spéciales. */
export function categoryLabel(category) {
  if (category === ALL_CATEGORIES || category === null || category === undefined) {
    return 'Toutes les catégories';
  }
  if (category === IMPORTED_CATEGORY) return 'Quiz importé';
  return CATEGORIES[category]?.label ?? category;
}

/**
 * Réglages d'une partie (RG-14 à RG-24), affichés tels quels par le composant QuizSettings.
 * Pour ajouter un réglage : ajouter une entrée ici, puis l'utiliser dans le domaine.
 * - `type: 'choice'` : boutons radio ; `type: 'toggle'` : interrupteur activé / désactivé.
 * - `default` : valeur par défaut (RG-14).
 */
export const SETTINGS = [
  {
    key: 'difficulty',
    label: 'Difficulté',
    type: 'choice',
    default: 'moyen',
    options: [
      { value: 'facile', label: 'Facile' },
      { value: 'moyen', label: 'Moyen' },
      { value: 'difficile', label: 'Difficile' },
      { value: MIXED, label: 'Mixte' },
    ],
  },
  {
    key: 'questionCount',
    label: 'Questions',
    type: 'choice',
    default: 10,
    // 0 signifie « toutes les questions disponibles ».
    options: [
      { value: 10, label: '10' },
      { value: 20, label: '20' },
      { value: 50, label: '50' },
      { value: 100, label: '100' },
      { value: 0, label: 'Toutes' },
    ],
  },
  {
    key: 'segmentSize',
    label: 'Tranches',
    type: 'choice',
    default: 20,
    // 0 signifie « aucune tranche ».
    options: [
      { value: 0, label: 'Aucune' },
      { value: 10, label: '10' },
      { value: 20, label: '20' },
      { value: 25, label: '25' },
    ],
  },
  {
    key: 'timerEnabled',
    label: 'Chronométrage',
    type: 'toggle',
    default: true,
    options: [
      { value: true, label: 'Activé — 30 s par question (20 s en difficile)' },
      { value: false, label: 'Désactivé — sans limite de temps' },
    ],
  },
  {
    key: 'feedbackMode',
    label: 'Correction',
    type: 'choice',
    default: 'immediate',
    options: [
      { value: 'immediate', label: 'Immédiate' },
      { value: 'end', label: 'À la fin' },
    ],
  },
  {
    key: 'presentationMode',
    label: 'Présentation',
    type: 'choice',
    default: 'interactive',
    options: [
      { value: 'interactive', label: 'Interactif' },
      { value: 'reading', label: 'Lecture puis réponse' },
    ],
  },
];

/** Réglages par défaut, construits à partir de SETTINGS (RG-14). */
export const DEFAULT_SETTINGS = Object.fromEntries(SETTINGS.map((s) => [s.key, s.default]));

/** Libellé de la valeur d'un réglage, par exemple settingLabel('feedbackMode', 'end') → « À la fin ». */
export function settingLabel(key, value) {
  const setting = SETTINGS.find((s) => s.key === key);
  return setting?.options.find((o) => o.value === value)?.label ?? String(value);
}

/** Vrai si `value` fait partie des valeurs proposées pour le réglage `key`. */
export function isAllowedSetting(key, value) {
  const setting = SETTINGS.find((s) => s.key === key);
  return Boolean(setting?.options.some((o) => o.value === value));
}

/**
 * Limites des fichiers importés dans l'application (RG-21, RG-22, FORMATS §1), alignées sur `LIMITS`
 * (format v2). Les identifiants des fichiers v1 peuvent aller jusqu'à 50 caractères.
 */
export const IMPORT_LIMITS = {
  maxBytes: 2 * 1024 * 1024,
  maxQuestions: 1000,
  maxErrors: 20,
  titleLength: 120,
  idLength: 50,
  categoryLength: 50,
  questionLength: 500,
  optionLength: 200,
  explanationLength: 1000,
};

/** Meilleurs scores (RG-10, RG-11). */
export const HIGH_SCORES = {
  storageKey: 'react-quiz:highscores',
  perCategory: 10,
  maxScore: 100000,
  // 3 à 20 caractères : lettres (accentuées comprises), chiffres, tiret et espace.
  pseudoPattern: /^[\p{L}\p{N} -]{3,20}$/u,
};

// ------------------------------------------------------------------ format v2, CLI, examens (DAF 2.1)

/** Clés des difficultés, dans l'ordre (RG-15) : ['facile', 'moyen', 'difficile']. */
export const DIFFICULTY_KEYS = Object.keys(DIFFICULTIES);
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
