import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { computeResult } from '../../src/domain/scoring.js';
import { questionsToCsv, questionsToJson, resultToJson } from '../../src/services/exportService.js';
import {
  CSV_HEADER,
  MESSAGES,
  checkFile,
  importQuestionsFile,
  importResultFile,
  parseQuestions,
  parseQuestionsCsv,
  parseQuestionsJson,
  parseResultJson,
} from '../../src/services/importService.js';
import { makeFile, makeQuestion, makeQuestions, T0 } from '../helpers.js';

const example = (name) => readFileSync(resolve(process.cwd(), 'examples', name), 'utf8');
const HEADER = CSV_HEADER.join(';');

describe('contrôle du fichier avant lecture (R8)', () => {
  it('refuse une mauvaise extension ou un fichier de plus de 2 Mo', () => {
    expect(checkFile({ name: 'quiz.txt', size: 10 })).toBe(MESSAGES.extension);
    expect(checkFile({ name: 'quiz.JSON', size: 10 })).toBeNull();
    expect(checkFile({ name: 'quiz.csv', size: 2 * 1024 * 1024 + 1 })).toBe(MESSAGES.tooBig);
    expect(checkFile({ name: 'resultat.csv', size: 10 }, ['.json'])).toBe(MESSAGES.resultExtension);
  });
});

describe('questions JSON', () => {
  it('importe le fichier d’exemple (enveloppe v1, seuil de 60 %)', () => {
    const outcome = parseQuestionsJson(example('quiz-exemple.json'), 'quiz-exemple.json');
    expect(outcome.ok).toBe(true);
    expect(outcome.quiz.title).toBe('Révision JavaScript — Chapitre 3');
    expect(outcome.quiz.passThreshold).toBe(60);
    expect(outcome.quiz.questions).toHaveLength(5);
    expect(outcome.quiz.questions[1]).toEqual({
      id: 'import-002',
      category: 'javascript',
      difficulty: 'moyen',
      question: 'Que renvoie typeof null ?',
      options: ['"null"', '"object"', '"undefined"', '"number"'],
      correctIndex: 1,
      explanation: '',
      points: 20,
    });
  });

  it('accepte un simple tableau : titre = nom du fichier, seuil = 50 %', () => {
    const outcome = parseQuestionsJson(JSON.stringify([makeQuestion(1)]), 'mes-questions.json');
    expect(outcome.quiz.title).toBe('mes-questions');
    expect(outcome.quiz.passThreshold).toBe(50);
  });

  it('recalcule les points et ne garde aucun champ inconnu', () => {
    const raw = {
      ...makeQuestion(1, { difficulty: 'difficile' }),
      points: 999,
      pirate: '<script>',
    };
    const [question] = parseQuestionsJson(JSON.stringify([raw])).quiz.questions;
    expect(question.points).toBe(30);
    expect(question).not.toHaveProperty('pirate');
  });

  it('messages d’erreur de l’enveloppe (FORMATS §6)', () => {
    expect(parseQuestionsJson('{ pas du json').errors).toEqual([MESSAGES.badJson]);
    expect(parseQuestionsJson('{"format":"autre"}').errors).toEqual([MESSAGES.notQuestions]);
    expect(parseQuestionsJson('"texte"').errors).toEqual([MESSAGES.notQuestions]);
    const v2 = { format: 'react-quiz/questions', version: 2, questions: [] };
    expect(parseQuestionsJson(JSON.stringify(v2)).errors).toEqual([MESSAGES.version]);
    expect(parseQuestionsJson('[]').errors).toEqual([MESSAGES.questionCount]);
    expect(parseQuestionsJson(JSON.stringify(makeQuestions(1001))).errors).toEqual([
      MESSAGES.questionCount,
    ]);
    const badMeta = {
      format: 'react-quiz/questions',
      version: 1,
      title: 'x'.repeat(121),
      passThreshold: 120,
      questions: [makeQuestion(1)],
    };
    expect(parseQuestionsJson(JSON.stringify(badMeta)).errors).toEqual([
      'title doit contenir de 1 à 120 caractères.',
      'passThreshold doit être un entier de 0 à 100.',
    ]);
  });

  it('refuse tout le fichier si une question est invalide, avec des messages précis (RG-23)', () => {
    const questions = [
      makeQuestion(1),
      makeQuestion(2),
      makeQuestion(3),
      { ...makeQuestion(4), options: ['a', 'b', 'c'] },
      { ...makeQuestion(5), options: ['a', 'a', 'b', 'c'], correctIndex: 7, difficulty: 'expert' },
      { ...makeQuestion(6), question: '', explanation: 'x'.repeat(1001) },
      'pas un objet',
      { ...makeQuestion(8), id: 'q-001' },
    ];
    const outcome = parseQuestionsJson(JSON.stringify(questions));
    expect(outcome.ok).toBe(false);
    expect(outcome.errors).toEqual([
      'Question 4 : il faut exactement 4 propositions.',
      'Question 5 : il faut 4 propositions différentes.',
      'Question 5 : correctIndex doit être un entier de 0 à 3.',
      'Question 5 : difficulty doit valoir facile, moyen ou difficile.',
      'Question 6 : question doit contenir de 1 à 500 caractères.',
      'Question 6 : explanation doit contenir 1000 caractères au plus.',
      'Question 7 : la question doit être un objet.',
      "Question 8 : l'identifiant « q-001 » est déjà utilisé.",
    ]);
  });

  it('affiche au plus 20 erreurs mais compte toutes les erreurs', () => {
    const broken = Array.from({ length: 30 }, (_, i) => ({ ...makeQuestion(i), difficulty: 'x' }));
    const outcome = parseQuestionsJson(JSON.stringify(broken));
    expect(outcome.errors).toHaveLength(20);
    expect(outcome.errorCount).toBe(30);
  });
});

describe('questions CSV', () => {
  it('importe le fichier d’exemple (guillemets, « ; » et seuil de 50 %)', () => {
    const outcome = parseQuestionsCsv(example('quiz-exemple.csv'), 'quiz-exemple.csv');
    expect(outcome.ok).toBe(true);
    expect(outcome.quiz.title).toBe('quiz-exemple');
    expect(outcome.quiz.passThreshold).toBe(50);
    expect(outcome.quiz.questions).toHaveLength(6);
    expect(outcome.quiz.questions[1].options[1]).toBe('"object"');
    expect(outcome.quiz.questions[1].correctIndex).toBe(1);
    expect(outcome.quiz.questions[4].question).toContain('« carte » ; lequel');
  });

  it('refuse le fichier invalide d’exemple avec un message par erreur', () => {
    const outcome = parseQuestionsCsv(example('quiz-invalide.csv'), 'quiz-invalide.csv');
    expect(outcome.ok).toBe(false);
    expect(outcome.errors).toEqual([
      'Ligne 3 : il faut 4 propositions différentes.',
      'Ligne 4 : bonne_reponse doit valoir A, B, C ou D.',
      'Ligne 5 : difficulte doit valoir facile, moyen ou difficile.',
      'Ligne 6 : question doit contenir de 1 à 500 caractères.',
      'Ligne 7 : 9 colonnes attendues, 6 trouvées.',
    ]);
  });

  it('vérifie l’en-tête exact et le nombre de lignes', () => {
    expect(parseQuestionsCsv('categorie;question\nx;y').errors).toEqual([MESSAGES.header]);
    expect(parseQuestionsCsv('').errors).toEqual([MESSAGES.header]);
    expect(parseQuestionsCsv(`${HEADER}\n`).errors).toEqual([MESSAGES.questionCount]);
    expect(parseQuestionsCsv(`${HEADER}\n"non fermé`).errors).toEqual([
      "Ligne 2 : un guillemet n'est pas refermé.",
    ]);
  });

  it('accepte une lettre minuscule et une catégorie vide (par défaut « importe »)', () => {
    const outcome = parseQuestionsCsv(`${HEADER}\n;facile;Q ?;a;b;c;d;d;`);
    expect(outcome.quiz.questions[0]).toMatchObject({ category: 'importe', correctIndex: 3 });
  });

  it('choisit le lecteur selon l’extension', () => {
    expect(parseQuestions(example('quiz-exemple.csv'), 'a.CSV').ok).toBe(true);
    expect(parseQuestions(example('quiz-exemple.json'), 'a.json').ok).toBe(true);
  });
});

describe('aller-retour export → import des questions', () => {
  const questions = [
    makeQuestion(1, { question: 'Que vaut -1 + "=" ?', options: ['-1', '=', '@x', '+2'] }),
    makeQuestion(2, {
      difficulty: 'facile',
      correctIndex: 3,
      explanation: 'Avec ; et "guillemets"',
    }),
  ];

  it('JSON exporté puis réimporté sans erreur', () => {
    const text = questionsToJson(questions, { title: 'Mon quiz', passThreshold: 70, now: T0 });
    const outcome = parseQuestionsJson(text, 'x.json');
    expect(outcome.quiz.title).toBe('Mon quiz');
    expect(outcome.quiz.passThreshold).toBe(70);
    // Les points sont recalculés depuis la difficulté : 10 en facile, 20 en moyen.
    const expected = questions.map((q) => ({ ...q, points: q.difficulty === 'facile' ? 10 : 20 }));
    expect(outcome.quiz.questions).toEqual(expected);
  });

  it('CSV exporté puis réimporté : mêmes questions malgré la neutralisation des formules', () => {
    const outcome = parseQuestionsCsv(questionsToCsv(questions), 'x.csv');
    expect(outcome.ok).toBe(true);
    outcome.quiz.questions.forEach((q, i) => {
      expect(q.question).toBe(questions[i].question);
      expect(q.options).toEqual(questions[i].options);
      expect(q.correctIndex).toBe(questions[i].correctIndex);
      expect(q.explanation).toBe(questions[i].explanation);
    });
  });
});

describe('import de fichiers (FileReader)', () => {
  it('importQuestionsFile lit un vrai fichier', async () => {
    const outcome = await importQuestionsFile(makeFile(example('quiz-exemple.csv'), 'q.csv'));
    expect(outcome.ok).toBe(true);
    const refused = await importQuestionsFile(makeFile('x', 'q.txt'));
    expect(refused.errors).toEqual([MESSAGES.extension]);
  });
});

describe('résultats JSON (UC-14, R9)', () => {
  const answer = (overrides) => ({
    questionId: 'js-011',
    question: 'Que renvoie typeof null ?',
    options: ['"null"', '"object"', '"undefined"', '"number"'],
    correctIndex: 1,
    choiceIndex: 1,
    timedOut: false,
    seconds: 6,
    segment: 1,
    difficulty: 'moyen',
    explanation: 'Comportement historique du langage.',
    answeredAt: '2026-11-27T14:30:12.400Z',
    ...overrides,
  });

  const original = computeResult({
    quiz: { title: 'JavaScript', source: 'banque', category: 'javascript' },
    settings: {
      difficulty: 'moyen',
      questionCount: 20,
      segmentSize: 10,
      timerEnabled: true,
      feedbackMode: 'immediate',
      presentationMode: 'interactive',
    },
    passThreshold: 50,
    startedAt: '2026-11-27T14:30:00.000Z',
    finishedAt: '2026-11-27T14:39:58.500Z',
    pauses: [
      {
        afterSegment: 1,
        startedAt: '2026-11-27T14:33:30.000Z',
        endedAt: '2026-11-27T14:36:30.000Z',
      },
    ],
    answers: [
      answer(),
      answer({ choiceIndex: 0, seconds: 12 }),
      answer({ choiceIndex: null, timedOut: true, seconds: 30, segment: 2 }),
    ],
  });

  it('un résultat exporté puis réimporté est identique au résultat d’origine', () => {
    const outcome = parseResultJson(resultToJson(original, T0));
    expect(outcome.ok).toBe(true);
    const { exportedAt, ...reimported } = outcome.result;
    expect(exportedAt).toBe('2026-11-27T14:30:00.000Z');
    expect(reimported).toEqual(original);
  });

  it('recalcule score, pourcentage et verdict d’un fichier modifié à la main', () => {
    const forged = JSON.parse(resultToJson(original, T0));
    forged.score = 9999;
    forged.percentage = 100;
    forged.passed = true;
    forged.passThreshold = 80;
    forged.answers[1].correct = true;
    forged.answers[1].points = 35;
    const outcome = parseResultJson(JSON.stringify(forged));
    expect(outcome.result.score).toBe(25);
    expect(outcome.result.percentage).toBe(33);
    expect(outcome.result.passThreshold).toBe(80);
    expect(outcome.result.passed).toBe(false);
    expect(outcome.result.answers[1].correct).toBe(false);
  });

  it('refuse un fichier qui n’est pas un résultat ou dont les champs sont invalides', () => {
    expect(parseResultJson('nope').errors).toEqual([MESSAGES.badJson]);
    expect(parseResultJson('{"format":"react-quiz/questions"}').errors).toEqual([
      MESSAGES.notResults,
    ]);
    expect(parseResultJson('{"format":"react-quiz/resultats","version":3}').errors).toEqual([
      MESSAGES.version,
    ]);

    const broken = JSON.parse(resultToJson(original, T0));
    broken.quiz = { title: '', source: 'web', category: 'x'.repeat(60) };
    broken.settings.segmentSize = 7;
    broken.passThreshold = -1;
    broken.finishedAt = '2026-11-27T14:00:00.000Z';
    broken.exportedAt = 'hier';
    broken.pauses = [{ afterSegment: 0 }];
    broken.answers[0] = { ...broken.answers[0], options: ['a'], choiceIndex: 9, answeredAt: 'x' };
    broken.answers[1] = 'texte';
    const outcome = parseResultJson(JSON.stringify(broken));
    expect(outcome.ok).toBe(false);
    expect(outcome.errors).toEqual([
      'quiz.title est invalide.',
      'quiz.source doit valoir banque ou import.',
      'quiz.category est invalide.',
      'settings.segmentSize est invalide.',
      'passThreshold doit être un entier de 0 à 100.',
      'finishedAt doit être postérieur à startedAt.',
      'exportedAt doit être une date ISO 8601.',
      'Pause 1 : la pause est invalide.',
      'Réponse 1 : il faut exactement 4 propositions.',
      'Réponse 1 : choiceIndex doit valoir null ou de 0 à 3.',
      'Réponse 1 : answeredAt doit être une date ISO 8601.',
      'Réponse 2 : la réponse doit être un objet.',
    ]);

    const empty = { ...JSON.parse(resultToJson(original, T0)), answers: [], startedAt: 'x' };
    expect(parseResultJson(JSON.stringify(empty)).errors).toEqual([
      'startedAt et finishedAt doivent être des dates ISO 8601.',
      MESSAGES.answerCount,
    ]);
  });

  it('importResultFile n’accepte que le JSON (RG-29)', async () => {
    const csv = await importResultFile(makeFile('a;b', 'resultat.csv'));
    expect(csv.errors).toEqual([MESSAGES.resultExtension]);
    const json = await importResultFile(makeFile(resultToJson(original, T0), 'r.json'));
    expect(json.ok).toBe(true);
  });
});
