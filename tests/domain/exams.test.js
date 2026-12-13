import { describe, expect, it } from 'vitest';
import {
  allocate,
  blueprintSum,
  coverage,
  drawSimuExam,
  effectiveSimuSettings,
  globalSeconds,
  groupQuestions,
  matchesSelector,
  paceSeconds,
  proratedMinutes,
  readiness,
} from '../../src/domain/exams.js';
import { cehBanks, cehExam, cehTaxonomy, readJson } from '../helpers.js';

const rules = readJson('tests/fixtures/rules/exams.json');
const simu = (code) => cehTaxonomy().simu_exams.find((s) => s.code === code);

describe('allocate (RG-63, plus forts restes)', () => {
  it.each(rules.allocate)('$weights × $n', ({ weights, n, expected }) => {
    expect(allocate(weights, n)).toEqual(expected);
  });
  it('renvoie des zéros si le total des poids est nul', () => {
    expect(allocate([0, 0], 5)).toEqual([0, 0]);
  });
});

describe('prorata (RG-62) et allure (RG-68)', () => {
  it.each(rules.prorata)(
    '$questions questions → $expected_minutes min',
    ({ duration_minutes, exam_questions, questions, expected_minutes }) => {
      expect(proratedMinutes({ duration_minutes, question_count: exam_questions }, questions)).toBe(
        expected_minutes,
      );
    },
  );
  it('allure CEH ≈ 1 min 55', () => {
    expect(paceSeconds(cehExam())).toBe(115);
  });
  it('chrono global par défaut', () => {
    expect(globalSeconds(10)).toBe(600);
    expect(globalSeconds(10, 30)).toBe(300);
  });
});

describe('blueprint et couverture', () => {
  it('la somme des poids CEH vaut 100', () => {
    expect(blueprintSum(cehExam())).toBe(100);
  });
  it('suit le CEH Exam Blueprint v5.0 à une question près par domaine', () => {
    // Nombre de questions par domaine dans le document officiel (avril 2024), 125 au total.
    const official = [7, 21, 19, 30, 18, 6, 12, 6, 6];
    const { rows } = coverage(cehExam(), cehBanks());
    rows.forEach((row, i) => {
      expect(Math.abs(row.required - official[i]), row.group_code).toBeLessThanOrEqual(1);
    });
    // « Vulnerability Analysis » (M05) relève du domaine 3, et non de la reconnaissance.
    const sections = (code) =>
      cehExam().blueprint.find((g) => g.group_code === code).selectors[0].section_codes;
    expect(sections('B2')).toEqual(['M02', 'M03', 'M04']);
    expect(sections('B3')).toEqual(['M05', 'M06', 'M07']);
  });
  it('couverture exacte de la banque CEH (95 questions pour 125)', () => {
    const cov = coverage(cehExam(), cehBanks());
    expect(cov.available).toBe(95);
    expect(cov.deliverable).toBe(95);
    expect(cov.usable).toBe(true);
    expect(cov.rows.map((r) => [r.group_code, r.required, r.available])).toEqual([
      ['B1', 8, 6],
      ['B2', 21, 21],
      ['B3', 19, 15],
      ['B4', 30, 20],
      ['B5', 18, 13],
      ['B6', 6, 5],
      ['B7', 11, 6],
      ['B8', 6, 3],
      ['B9', 6, 6],
    ]);
    expect(cov.rows.filter((r) => r.available < r.required)).toHaveLength(7);
  });
  it('une question est comptée dans le premier groupe qui la sélectionne (RG-61)', () => {
    const exam = {
      source_works: ['W'],
      blueprint: [
        {
          group_code: 'G1',
          weight_percent: 50,
          selectors: [{ work_code: 'W', section_codes: [], keywords: [] }],
        },
        {
          group_code: 'G2',
          weight_percent: 50,
          selectors: [{ work_code: 'W', section_codes: ['S1'], keywords: [] }],
        },
      ],
    };
    const groups = groupQuestions(exam, { W: [{ id: 'a', section_code: 'S1' }] });
    expect(groups[0].items).toHaveLength(1);
    expect(groups[1].items).toHaveLength(0);
  });
  it('sélecteur par mots-clés et par œuvre', () => {
    const sel = { work_code: 'W', section_codes: [], keywords: ['nmap'] };
    expect(matchesSelector({ keywords: ['nmap'] }, 'W', sel)).toBe(true);
    expect(matchesSelector({ keywords: ['xss'] }, 'W', sel)).toBe(false);
    expect(matchesSelector({ keywords: [] }, 'W', sel)).toBe(false);
    expect(matchesSelector({ keywords: ['nmap'] }, 'X', sel)).toBe(false);
  });
});

describe('drawSimuExam', () => {
  it('demi-examen de 60 : répartition B1 à B9 = 4/10/9/15/8/3/5/3/3 et 115 min', () => {
    const d = drawSimuExam({
      exam: cehExam(),
      simu: simu('CEH-BLANC-60'),
      banks: cehBanks(),
      seed: 42,
    });
    const per = Object.fromEntries(
      cehExam().blueprint.map((g) => [
        g.group_code,
        d.items.filter((i) => i.groupCode === g.group_code).length,
      ]),
    );
    expect(Object.values(per)).toEqual([4, 10, 9, 15, 8, 3, 5, 3, 3]);
    expect(d.delivered).toBe(60);
    expect(d.durationMinutes).toBe(115);
    expect(d.coverageWarnings).toEqual([]);
    expect(new Set(d.items.map((i) => i.question.id)).size).toBe(60);
  });

  it('même graine et même banque → même examen blanc (RG-66)', () => {
    const a = drawSimuExam({
      exam: cehExam(),
      simu: simu('CEH-BLANC-60'),
      banks: cehBanks(),
      seed: 123,
    });
    const b = drawSimuExam({
      exam: cehExam(),
      simu: simu('CEH-BLANC-60'),
      banks: cehBanks(),
      seed: 123,
    });
    const c = drawSimuExam({
      exam: cehExam(),
      simu: simu('CEH-BLANC-60'),
      banks: cehBanks(),
      seed: 124,
    });
    const sig = (d) =>
      d.items.map((i) => `${i.question.id}:${i.displayedOrder.join('')}`).join(',');
    expect(sig(a)).toBe(sig(b));
    expect(sig(a)).not.toBe(sig(c));
  });

  it('banque insuffisante : examen complet réduit à 95 questions, manques signalés (RG-63)', () => {
    const d = drawSimuExam({
      exam: cehExam(),
      simu: simu('CEH-BLANC-COMPLET'),
      banks: cehBanks(),
      seed: 1,
    });
    expect(d.requested).toBe(125);
    expect(d.delivered).toBe(95);
    expect(d.coverageWarnings[0]).toEqual({ group_code: '*', required: 125, available: 95 });
    expect(d.coverageWarnings.map((w) => w.group_code)).toContain('B8');
    expect(d.durationMinutes).toBe(182);
  });

  it('un groupe en manque : le déficit est réparti sur les autres groupes', () => {
    const exam = {
      question_count: 10,
      duration_minutes: 10,
      pass_threshold_percent: 50,
      languages: ['fr'],
      allow_back_navigation: true,
      allow_flagging: true,
      breaks_allowed: false,
      source_works: ['W'],
      blueprint: [
        {
          group_code: 'A',
          weight_percent: 50,
          selectors: [{ work_code: 'W', section_codes: ['SA'] }],
        },
        {
          group_code: 'B',
          weight_percent: 50,
          selectors: [{ work_code: 'W', section_codes: ['SB'] }],
        },
      ],
    };
    const qs = [...Array(2)]
      .map((_, i) => ({ id: `a${i}`, section_code: 'SA' }))
      .concat([...Array(20)].map((_, i) => ({ id: `b${i}`, section_code: 'SB' })));
    const d = drawSimuExam({
      exam,
      simu: { mode: 'training', question_count: 10 },
      banks: { W: qs },
      seed: 5,
    });
    expect(d.delivered).toBe(10);
    expect(d.items.filter((i) => i.groupCode === 'A')).toHaveLength(2);
    expect(d.items.filter((i) => i.groupCode === 'B')).toHaveLength(8);
    expect(d.coverageWarnings).toEqual([{ group_code: 'A', required: 5, available: 2 }]);
  });

  it('tirage uniforme et préférence pour les questions jamais vues (RG-65)', () => {
    const all = cehBanks()['CEH-312-50'];
    const seen = new Set(all.slice(0, 85).map((x) => x.id));
    const d = drawSimuExam({
      exam: cehExam(),
      simu: { mode: 'training', question_count: 10, sampling: 'uniform', prefer_unseen: true },
      banks: cehBanks(),
      seed: 9,
      seenIds: seen,
    });
    expect(d.delivered).toBe(10);
    expect(d.items.every((i) => !seen.has(i.question.id))).toBe(true);
  });
});

describe('effectiveSimuSettings (RG-64)', () => {
  it("mode strict : règles de l'examen, pas de bascule ni de badges", () => {
    const s = effectiveSimuSettings(cehExam(), {
      mode: 'strict',
      segment_size: 20,
      feedback_mode: 'immediate',
    });
    expect(s).toMatchObject({
      feedbackMode: 'end',
      presentationMode: 'interactive',
      segmentSize: 0,
      allowLanguageSwitch: false,
      keywordHints: 'never',
      allowBackNavigation: true,
      language: 'en',
      passThreshold: 70,
    });
  });
  it("mode strict avec pauses autorisées par l'examen", () => {
    const s = effectiveSimuSettings(
      { ...cehExam(), breaks_allowed: true, allow_flagging: false },
      { mode: 'strict', segment_size: 25 },
    );
    expect(s.segmentSize).toBe(25);
    expect(s.allowFlagging).toBe(false);
  });
  it('mode entraînement : tranches de 20 par défaut, langue libre', () => {
    const s = effectiveSimuSettings(cehExam(), {
      mode: 'training',
      language: 'fr',
      pass_threshold_percent: 60,
    });
    expect(s).toMatchObject({
      segmentSize: 20,
      allowLanguageSwitch: true,
      allowFlagging: true,
      language: 'fr',
      passThreshold: 60,
      keywordHints: 'after-answer',
    });
  });
});

describe('readiness (RG-67)', () => {
  const exam = cehExam();
  const s = (date, delivered, percent, groups = {}) => ({ date, delivered, percent, groups });
  it('moins de 3 examens blancs éligibles : données insuffisantes', () => {
    expect(readiness(exam, [s('2026-11-01', 60, 80), s('2026-11-02', 10, 90)]).status).toBe(
      'insufficient',
    );
  });
  it('presque prêt : moyenne ≥ seuil (exemple de docs/CLI.md)', () => {
    const r = readiness(exam, [
      s('2026-11-22', 60, 58),
      s('2026-11-25', 60, 67),
      s('2026-11-27', 95, 72),
      s('2026-11-29', 95, 76),
    ]);
    expect(r.status).toBe('almost');
    expect(r.mean).toBe(71.7);
  });
  it('prêt : moyenne ≥ seuil + 5 et aucun groupe très faible', () => {
    const g = { B1: { questions: 10, correct: 7 } };
    expect(readiness(exam, [s('1', 95, 80, g), s('2', 95, 78, g), s('3', 95, 79, g)]).status).toBe(
      'ready',
    );
  });
  it('groupe très faible : pas « prêt » malgré la moyenne', () => {
    const g = { B5: { questions: 10, correct: 5 } };
    const r = readiness(exam, [s('1', 95, 80, g), s('2', 95, 80, g), s('3', 95, 80, g)]);
    expect(r.status).toBe('almost');
    expect(r.weakGroups[0]).toEqual({ code: 'B5', percent: 50 });
  });
  it('pas encore prêt', () => {
    expect(readiness(exam, [s('1', 95, 40), s('2', 95, 50), s('3', 95, 60)]).status).toBe(
      'not-ready',
    );
  });
});
