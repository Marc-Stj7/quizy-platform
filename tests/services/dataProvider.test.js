import { beforeEach, describe, expect, it } from 'vitest';
import { clearBankCache } from '../../src/services/bankService.js';
import { getQuestions, getTaxonomy } from '../../src/services/dataProvider.js';
import { loadExamBanks, loadExamData } from '../../src/services/examService.js';
import { loadCategory } from '../../src/services/questionService.js';
import { filesRead, readJson, servePublicBanks } from '../helpers.js';

beforeEach(() => clearBankCache());

describe('dataProvider : lecture à la demande (ADR-03, DAT §4.10)', () => {
  it('ne lit qu’une fois la taxonomie et une banque, même demandées en même temps', async () => {
    const fetchFn = servePublicBanks();
    await Promise.all([getTaxonomy(fetchFn), getTaxonomy(fetchFn)]);
    const [a, b] = await Promise.all([
      getQuestions('REACT-BASES', fetchFn),
      getQuestions('REACT-BASES', fetchFn),
    ]);
    expect(a).toBe(b);
    expect(a).toHaveLength(30);
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json', 'react-bases.questions.json']);
  });

  it('relit la taxonomie et la banque après une erreur', async () => {
    const fetchFn = servePublicBanks();
    await getTaxonomy(fetchFn);
    fetchFn.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(getQuestions('REACT-BASES', fetchFn)).rejects.toThrow(
      'Chargement impossible de react-bases.questions.json (réseau indisponible).',
    );
    await expect(getQuestions('REACT-BASES', fetchFn)).resolves.toHaveLength(30);
    expect(filesRead(fetchFn).slice(2)).toEqual(['taxonomy.json', 'react-bases.questions.json']);
  });

  it('compte les questions quand une ancienne taxonomie ne donne pas les nombres', async () => {
    const taxonomy = readJson('public/banks/taxonomy.json');
    const old = taxonomy.works.find((w) => w.code === 'CEH-312-50');
    delete old.question_count;
    const fetchFn = servePublicBanks({ 'taxonomy.json': taxonomy });
    const { works } = await getTaxonomy(fetchFn);
    expect(works.find((w) => w.code === 'CEH-312-50').question_count).toBe(95);
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json', 'ceh-312-50.questions.json']);
  });
});

describe('œuvre créée sans question (RG-31)', () => {
  it('ne demande pas sa banque, qui n’existe pas encore', async () => {
    const taxonomy = readJson('public/banks/taxonomy.json');
    const empty = { code: 'REACT-NEUF', course_code: 'REACT', name_fr: 'Neuf', question_count: 0 };
    taxonomy.works.push({ ...empty, file: 'react-neuf.questions.json' });
    const fetchFn = servePublicBanks({ 'taxonomy.json': taxonomy });
    expect(await loadCategory('react', fetchFn)).toHaveLength(30);
    expect(await loadExamBanks(['REACT-NEUF'], fetchFn)).toEqual({ 'REACT-NEUF': [] });
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json', 'react-bases.questions.json']);
  });
});

describe('examService', () => {
  it('ouvrir la page Examens ne lit que la taxonomie', async () => {
    const fetchFn = servePublicBanks();
    const { taxonomy } = await loadExamData(fetchFn);
    expect(taxonomy.exams.map((e) => e.code)).toContain('CEH-V13');
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json']);
  });

  it('ne propose pas un examen en construction, ni ses examens blancs (RG-61)', async () => {
    const tax = readJson('public/banks/taxonomy.json');
    tax.exams.find((e) => e.code === 'CEH-V13').blueprint.pop();
    const { taxonomy } = await loadExamData(servePublicBanks({ 'taxonomy.json': tax }));
    expect(taxonomy.exams.map((e) => e.code)).toEqual(['AFP-PE-FOUNDATION']);
    expect(taxonomy.simu_exams.map((s) => s.exam_code)).toEqual(['AFP-PE-FOUNDATION']);
  });

  it('lancer un examen ne lit que ses source_works', async () => {
    const fetchFn = servePublicBanks();
    const { taxonomy } = await loadExamData(fetchFn);
    const exam = taxonomy.exams.find((e) => e.code === 'CEH-V13');
    const banks = await loadExamBanks(exam.source_works, fetchFn);
    expect(Object.keys(banks)).toEqual(exam.source_works);
    expect(filesRead(fetchFn).slice(1).sort()).toEqual(
      exam.source_works.map((code) => `${code.toLowerCase()}.questions.json`).sort(),
    );
  });
});
