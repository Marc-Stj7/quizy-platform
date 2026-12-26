// Fiche de révision Markdown (FORMATS-IMPORT-EXPORT.md §7) : questions rangées par section, puis glossaire.
import { pick, pickOptions } from '../domain/i18n.js';
import { nameOf } from '../domain/taxonomy.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const LANG = 'fr';

/** Échappe le Markdown d'un texte, sauf le code entre accents graves. */
export const escapeMarkdown = (text) =>
  text
    .split(/(`[^`\n]+`)/)
    .map((part, i) => (i % 2 ? part : part.replace(/[\\`*_[\]<>#|]/g, '\\$&')))
    .join('');

/** Texte échappé sur une seule ligne : titre, élément de liste, cellule. */
const inline = (text) => escapeMarkdown(String(text).replace(/\s*[\r\n]+\s*/g, ' '));
const cell = (text) => inline(text).replace(/(?<!\\)\|/g, '\\|');

function questionBlock(question, number) {
  const { text, lang } = pick(question, 'question', LANG);
  const options = pickOptions(question, LANG);
  const context = pick(question, 'context', lang).text;
  const explanation = pick(question, 'explanation', lang).text;
  const answer = question.correct_answer_index;
  const lines = [`### ${number}. ${inline(text)}`, ''];
  if (context)
    lines.push(...context.split(/\r?\n/).map((l) => `> ${escapeMarkdown(l)}`.trimEnd()), '');
  lines.push(...options.map((option, i) => `- ${LETTERS[i]}. ${inline(option)}`), '');
  lines.push(`- **Bonne réponse :** ${LETTERS[answer]}. ${inline(options[answer])}`);
  if (explanation) lines.push(`- **Explication :** ${inline(explanation)}`);
  if (question.keywords?.length)
    lines.push(`- **Mots-clés :** ${question.keywords.map((k) => `\`${k}\``).join(' · ')}`);
  return [...lines, ''];
}

function glossaryBlock(glossary, questions) {
  const used = new Set(questions.flatMap((question) => question.keywords ?? []));
  const rows = glossary
    .filter(({ term }) => used.has(term))
    .map((entry) => [entry.term, pick(entry, 'definition', LANG).text])
    .filter(([, definition]) => definition);
  if (!rows.length) return [];
  return [
    '## Glossaire',
    '',
    '| Terme | Définition |',
    '|-------|------------|',
    ...rows.map(([term, definition]) => `| ${term} | ${cell(definition)} |`),
    '',
  ];
}

/** Fiche des questions d'une œuvre, en français (repli sur l'anglais). */
export function revisionSheet({ work, questions, glossary = [] }) {
  const sections = work.sections ?? [];
  const known = new Set(sections.map((s) => s.code));
  const groups = [
    ...sections.map((s) => ({
      title: `${s.code} — ${inline(nameOf(s))}`,
      items: questions.filter((question) => question.section_code === s.code),
    })),
    { title: 'Sans section', items: questions.filter((x) => !known.has(x.section_code)) },
  ].filter(({ items }) => items.length);
  let number = 0;
  return [
    `# Fiche de révision — ${inline(nameOf(work))}`,
    '',
    `Œuvre ${work.code} · ${questions.length} question${questions.length > 1 ? 's' : ''}`,
    '',
    ...groups.flatMap(({ title, items }) => [
      `## ${title}`,
      '',
      ...items.flatMap((question) => questionBlock(question, ++number)),
    ]),
    ...glossaryBlock(glossary, questions),
  ].join('\n');
}
