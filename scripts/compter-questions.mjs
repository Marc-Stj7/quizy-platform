#!/usr/bin/env node
// Écrit dans taxonomy.json le nombre de questions de chaque œuvre et de chaque section
// (`question_count`), lus par le site pour ne charger une banque que lorsqu'elle est choisie.
// À lancer après chaque ajout ou retrait de questions. `qz validate --all` signale un oubli.
// Usage : node scripts/compter-questions.mjs [espace-de-travail]   (défaut : public/banks)
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { bankFileName } from '../src/domain/constants.js';
import { withCounts } from '../src/domain/taxonomy.js';

const root = path.resolve(process.argv[2] ?? 'public/banks');
const file = path.join(root, 'taxonomy.json');
const readJson = (f) => JSON.parse(readFileSync(f, 'utf8'));

const taxonomy = readJson(file);
// Une œuvre créée avec `qz work create` n'a pas de banque avant son premier import.
const questionsOf = (work) => {
  const bank = path.join(root, bankFileName(work.code));
  return existsSync(bank) ? readJson(bank).questions : [];
};
taxonomy.works = taxonomy.works.map((work) => withCounts(work, questionsOf(work)));
writeFileSync(file, `${JSON.stringify(taxonomy, null, 2)}\n`);
const total = taxonomy.works.reduce((sum, work) => sum + work.question_count, 0);
process.stdout.write(`${taxonomy.works.length} œuvres, ${total} questions comptées.\n`);
