// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { withLock } from '../../cli/workspace.js';
import { ROOT, q } from '../helpers.js';
import { run } from './run.js';

let ws;
beforeEach(async () => {
  ws = await fs.mkdtemp(path.join(os.tmpdir(), 'quizy-structure-'));
});
afterEach(() => fs.rm(ws, { recursive: true, force: true }));

/** Lance une commande dans l'espace de test ; `text` se découpe sur les espaces, `more` s'ajoute tel quel. */
const qz = (text, more = [], input = []) =>
  run([...text.split(' '), ...more, '--workspace', ws, '--no-color'], input);
const taxonomy = async () => JSON.parse(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8'));
const files = async () => (await fs.readdir(ws)).sort();

/** Structure du cahier des charges (CLI §9.1), avec une question qui utilise « asyncio ». */
async function pythonSpace() {
  await qz('init');
  await qz('domain create --code DEV', ['--name', 'Développement logiciel']);
  await qz('course create --domain DEV --code PY101', ['--name', 'Python avancé']);
  await qz('work create --course PY101 --code DOC-312', ['--name', 'Documentation 3.12']);
  await qz('section create --work DOC-312 --code ASY', ['--name', 'Asynchrone']);
  await qz('keywords add --target work:DOC-312 --tags asyncio,decorator');
}

/** Ajoute une banque d'une question à l'œuvre DOC-312, et met ses nombres à jour. */
async function addQuestion(over = {}) {
  const bank = {
    format: 'react-quiz/questions',
    schema_version: '2.0',
    title_fr: 'Doc',
    questions: [q({ id: 'PY-1', section_code: 'ASY', keywords: ['asyncio'], ...over })],
  };
  await fs.writeFile(path.join(ws, 'doc-312.questions.json'), JSON.stringify(bank));
  const tax = await taxonomy();
  tax.works[0].question_count = 1;
  tax.works[0].sections[0].question_count = 1;
  await fs.writeFile(path.join(ws, 'taxonomy.json'), JSON.stringify(tax));
}

describe('qz init', () => {
  it('crée un espace vide et valide, sans jamais écraser une taxonomie', async () => {
    const dir = path.join(ws, 'nouveau');
    expect((await run(['init', '--workspace', dir])).code).toBe(0);
    expect((await run(['validate', '--all', '--workspace', dir])).code).toBe(0);
    const again = await run(['init', '--workspace', dir]);
    expect(again.code).toBe(4);
    expect(again.err).toMatch(/existe déjà/);
    expect(await fs.readdir(dir)).toEqual(['taxonomy.json']);
  });
});

describe('domaine, cours, œuvre et section (UC-27, RG-31)', () => {
  it('construit la structure du cahier des charges, valide de bout en bout', async () => {
    await pythonSpace();
    const tax = await taxonomy();
    expect(tax.courses[0]).toMatchObject({ code: 'PY101', domain_code: 'DEV' });
    expect(tax.works[0]).toMatchObject({
      code: 'DOC-312',
      course_code: 'PY101',
      file: 'doc-312.questions.json',
      question_count: 0,
      sections: [{ code: 'ASY', name_fr: 'Asynchrone', order: 1, question_count: 0 }],
    });
    // Une œuvre sans question n'a pas encore de banque : l'espace reste valide.
    const check = await qz('validate --all');
    expect(check.out).toMatch(/doc-312\.questions\.json \(aucune question\)/);
    expect(check.code).toBe(0);
    expect(await files()).toEqual(['taxonomy.json']);
  });

  it('refuse un parent absent et donne la commande à lancer', async () => {
    await qz('init');
    const course = await qz('course create --domain DEV --code PY101 --name Python');
    expect(course.code).toBe(3);
    expect(course.err).toContain("Le domaine « DEV » n'existe pas.");
    expect(course.err).toContain('qz domain create --code "DEV" --name "…"');
    const work = await qz('work create --course PY101 --code DOC --name Doc');
    expect(work.code).toBe(3);
    expect(work.err).toContain('qz course create --domain "…" --code "PY101" --name "…"');
    expect((await qz('section list --work DOC')).code).toBe(3);
    expect((await taxonomy()).works).toEqual([]);
  });

  it('refuse un code mal écrit, en double, ou une option manquante', async () => {
    await pythonSpace();
    const bad = await qz('domain create --code dev --name Dev');
    expect(bad.code).toBe(1);
    expect(bad.err).toContain('Essayez « DEV »');
    const twice = await qz('domain create --code DEV --name Dev');
    expect(twice.code).toBe(2);
    expect(twice.err).toContain('Le domaine « DEV » existe déjà');
    expect((await qz('domain create --code NET')).err).toContain('--name');
    expect((await qz('course create --code PY102 --name P')).err).toContain('--domain');
    expect((await qz('section create --work DOC-312 --code ASY --name A')).code).toBe(2);
    expect((await qz('section create --work DOC-312 --code B --name B')).code).toBe(1);
    const order = await qz('section create --work DOC-312 --code BB --name B --order x');
    expect(order.code).toBe(1);
    const score = await qz(
      'work create --course PY101 --code W2 --name W --pass-threshold 101 --lang-primary fr',
    );
    expect(score.code).toBe(1);
    expect((await qz('work create --course PY101 --code W2 --name W --lang-primary de')).code).toBe(
      1,
    );
  });

  it('liste, affiche et renomme', async () => {
    await pythonSpace();
    expect((await qz('domain list')).out).toMatch(/DEV\s+Développement logiciel/);
    expect((await qz('course list --domain DEV')).out).toMatch(/PY101\s+Python avancé/);
    expect((await qz('course list --domain NET')).code).toBe(3);
    expect(JSON.parse((await qz('work list --course PY101 --json')).out)[0].code).toBe('DOC-312');
    const show = (await qz('work show --code DOC-312')).out;
    expect(show).toMatch(/PY101/);
    expect(show).toMatch(/ASY\s+Asynchrone/);
    expect(show).toMatch(/asyncio, decorator/);

    await qz('domain rename --code DEV --name Développement');
    await qz('section rename --work DOC-312 --code ASY --name-en Async');
    const tax = await taxonomy();
    expect(tax.domains[0]).toMatchObject({ name_fr: 'Développement', name_en: null });
    expect(tax.works[0].sections[0]).toMatchObject({ name_fr: 'Asynchrone', name_en: 'Async' });
    expect((await qz('domain rename --code DEV')).code).toBe(1);
    expect((await qz('course rename --code ABSENT --name X')).code).toBe(3);
  });

  it('--quiet n’affiche que les erreurs', async () => {
    await qz('init');
    expect((await qz('domain create --code DEV --name Dev --quiet')).out).toBe('');
    expect((await qz('domain create --code DEV --name Dev --quiet')).err).not.toBe('');
  });
});

describe('suppression', () => {
  it('supprime un élément vide, refuse un élément qui a un contenu', async () => {
    await pythonSpace();
    await qz('domain create --code NET --name Réseau');
    expect((await qz('domain delete --code NET')).code).toBe(0);
    const refused = await qz('domain delete --code DEV');
    expect(refused.code).toBe(2);
    expect(refused.err).toContain('PY101');
    expect(refused.err).toContain('--force');
    expect((await taxonomy()).domains.map((d) => d.code)).toEqual(['DEV']);
  });

  it('--force demande confirmation, puis supprime la branche et sa banque', async () => {
    await pythonSpace();
    await addQuestion();
    const no = await qz('domain delete --code DEV --force', [], ['non']);
    expect(no.code).toBe(1);
    expect(no.out).toContain('1 question');
    expect(no.err).toContain('Suppression annulée');
    expect(await files()).toEqual(['doc-312.questions.json', 'taxonomy.json']);

    expect((await qz('domain delete --code DEV --force', [], ['DEV'])).code).toBe(0);
    expect(await taxonomy()).toMatchObject({ domains: [], courses: [], works: [] });
    expect(await files()).toEqual(['taxonomy.json']);
  });

  it('--force sans clavier ni --yes ne supprime rien', async () => {
    await pythonSpace();
    expect((await qz('course delete --code PY101 --force')).code).toBe(1);
    expect((await qz('course delete --code PY101 --force --yes')).code).toBe(0);
    expect((await taxonomy()).courses).toEqual([]);
  });

  it('refuse de supprimer une section utilisée, même avec --force', async () => {
    await pythonSpace();
    await addQuestion();
    const used = await qz('section delete --work DOC-312 --code ASY --force');
    expect(used.code).toBe(2);
    expect(used.err).toContain('1 question');
    await qz('section create --work DOC-312 --code VIDE --name Vide');
    expect((await qz('section delete --work DOC-312 --code VIDE')).code).toBe(0);
  });

  it('refuse de supprimer une œuvre ou une section utilisée par un examen gardé', async () => {
    await qz('init');
    await qz(`taxonomy import`, [path.join(ROOT, 'examples/ceh-312-50.taxonomy.json')]);
    const work = await qz('work delete --code CEH-312-50 --force --yes');
    expect(work.code).toBe(2);
    expect(work.err).toContain('CEH-V13');
    const section = await qz('section delete --work CEH-312-50 --code M03');
    expect(section.code).toBe(2);
    expect(section.err).toContain('CEH-V13');
  });
});

describe('mots-clés et glossaire (UC-28, RG-32, RG-33)', () => {
  it('ajoute sans doublon et liste avec l’héritage', async () => {
    await pythonSpace();
    const add = await qz('keywords add --target domain:DEV --tags', ['runtime, heap,runtime']);
    expect(add.out).toContain('2 ajoutés');
    expect((await qz('keywords add --target domain:DEV --tags heap')).out).toContain('déjà');
    expect((await taxonomy()).domains[0].keywords).toEqual(['runtime', 'heap']);
    expect((await qz('keywords list --target work:DOC-312')).out).not.toMatch(/heap/);
    const all = (await qz('keywords list --target work:DOC-312 --inherited')).out;
    expect(all).toMatch(/heap\s+domaine DEV/);
    expect(all).toMatch(/asyncio\s+œuvre DOC-312/);
  });

  it('refuse un mot-clé mal écrit, avec une suggestion, et une cible inconnue', async () => {
    await pythonSpace();
    const bad = await qz('keywords add --target work:DOC-312 --tags', ['valide,Async IO']);
    expect(bad.code).toBe(1);
    expect(bad.err).toContain('Essayez « async-io »');
    expect((await taxonomy()).works[0].keywords).toEqual(['asyncio', 'decorator']);
    expect((await qz('keywords add --target section:ASY --tags a1')).code).toBe(1);
    expect((await qz('keywords add --target work:ABSENTE --tags a1')).code).toBe(3);
  });

  it('refuse de retirer un mot-clé dont une question a besoin', async () => {
    await pythonSpace();
    await addQuestion();
    const used = await qz('keywords remove --target work:DOC-312 --tags asyncio');
    expect(used.code).toBe(2);
    expect(used.err).toContain('PY-1');
    // Le mot-clé reste disponible par héritage : le retrait est alors possible.
    await qz('keywords add --target course:PY101 --tags asyncio');
    expect((await qz('keywords remove --target work:DOC-312 --tags asyncio,decorator')).code).toBe(
      0,
    );
    expect((await qz('validate --all')).code).toBe(0);
    expect((await qz('keywords remove --target work:DOC-312 --tags absent')).code).toBe(3);
  });

  it('définit un terme du glossaire, puis complète sa définition', async () => {
    await qz('init');
    await qz('keywords define --term generator --label-fr générateur');
    await qz('keywords define --term generator --def-en', ['Yields values lazily.']);
    expect((await taxonomy()).glossary).toEqual([
      {
        term: 'generator',
        label_en: null,
        label_fr: 'générateur',
        definition_en: 'Yields values lazily.',
        definition_fr: null,
      },
    ]);
    expect((await qz('keywords define --term generator')).code).toBe(1);
  });
});

describe('qz taxonomy import et export', () => {
  const example = path.join(ROOT, 'examples/ceh-312-50.taxonomy.json');

  it('--dry-run n’écrit rien, l’import crée tout, un second import ne change rien', async () => {
    await qz('init');
    const before = await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8');
    const dry = await qz('taxonomy import --dry-run', [example]);
    expect(dry.code).toBe(0);
    expect(dry.out).toMatch(/\+ Examen CEH-V13/);
    expect(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8')).toBe(before);

    expect((await qz('taxonomy import', [example])).code).toBe(0);
    expect((await qz('validate --all')).code).toBe(0);
    const once = await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8');
    expect((await qz('taxonomy import', [example])).out).toContain('Rien à changer');
    expect(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8')).toBe(once);
  });

  it('refuse un fichier d’un autre format et un résultat invalide, sans rien écrire', async () => {
    await qz('init');
    const file = path.join(ws, 'fichier.json');
    await fs.writeFile(file, JSON.stringify({ format: 'react-quiz/questions' }));
    expect((await qz('taxonomy import', [file])).code).toBe(2);
    const orphan = { courses: [{ code: 'PY', domain_code: 'DEV', name_fr: 'Python' }] };
    await fs.writeFile(
      file,
      JSON.stringify({ format: 'react-quiz/taxonomy', schema_version: '2.0', ...orphan }),
    );
    const r = await qz('taxonomy import', [file]);
    expect(r.code).toBe(2);
    expect(r.err).toContain("le domaine « DEV » n'existe pas");
    expect((await taxonomy()).courses).toEqual([]);
    expect((await qz('taxonomy import')).code).toBe(1);
  });

  it('retire les séquences de terminal d’un fichier piégé dans les messages (R14)', async () => {
    await qz('init');
    const file = path.join(ws, 'piege.json');
    const domains = [{ code: 'DEV\u001b[2J', name_fr: 'Piège' }];
    await fs.writeFile(
      file,
      JSON.stringify({ format: 'react-quiz/taxonomy', schema_version: '2.0', domains }),
    );
    const r = await qz('taxonomy import', [file]);
    expect(r.code).toBe(2);
    expect(r.err).toContain('code « DEV[2J » invalide');
    expect(r.err).not.toContain('\u001b');
  });

  it('exporte un fichier que la commande sait relire', async () => {
    await pythonSpace();
    const out = path.join(ws, 'exports');
    expect((await qz('taxonomy export --out', [out])).code).toBe(0);
    const [name] = await fs.readdir(out);
    expect(name).toMatch(/^quiz-taxonomie-\d{8}-\d{6}\.json$/);
    const other = path.join(ws, 'copie');
    await run(['init', '--workspace', other]);
    const r = await run(['taxonomy', 'import', path.join(out, name), '--workspace', other]);
    expect(r.code).toBe(0);
    expect(r.out).toMatch(/\+ Œuvre DOC-312/);
  });
});

describe('verrou et écriture atomique (R15)', () => {
  it('refuse d’écrire pendant une autre commande, puis retire son propre verrou', async () => {
    await qz('init');
    await withLock(ws, async () => {
      const r = await qz('domain create --code DEV --name Dev');
      expect(r.code).toBe(4);
      expect(r.err).toContain('.quizy.lock');
    });
    expect((await qz('domain create --code DEV --name Dev')).code).toBe(0);
    await expect(
      withLock(ws, async () => {
        throw new Error('panne');
      }),
    ).rejects.toThrow('panne');
    expect(await files()).toEqual(['taxonomy.json']);
  });

  it('ne perd aucune écriture quand plusieurs commandes partent ensemble', async () => {
    await qz('init');
    const names = ['AA', 'BB', 'CC', 'DD'];
    const results = await Promise.all(
      names.map((code) => qz(`domain create --code ${code} --name ${code}`)),
    );
    const accepted = names.filter((_, i) => results[i].code === 0);
    expect(accepted.length).toBeGreaterThan(0);
    expect((await taxonomy()).domains.map((d) => d.code).sort()).toEqual(accepted);
  });

  it('refuse un espace absent ou déjà invalide, sans rien modifier', async () => {
    const r = await qz('domain create --code DEV --name Dev');
    expect(r.code).toBe(4);
    expect(r.err).toContain('qz init');
    await fs.writeFile(path.join(ws, 'taxonomy.json'), '{"format":"x"}');
    expect((await qz('domain create --code DEV --name Dev')).code).toBe(2);
    expect(await fs.readFile(path.join(ws, 'taxonomy.json'), 'utf8')).toBe('{"format":"x"}');
  });
});
