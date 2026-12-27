// Opérations sur les questions d'une banque : fusion à l'import, filtre à l'export. Module PUR.

/** Que faire d'une question importée dont l'identifiant existe déjà dans la banque. */
export const DUPLICATE_POLICIES = ['fail', 'skip', 'replace'];

/**
 * Ajoute `incoming` à la fin de `existing`. Un doublon (même `id`) est remplacé sur place avec
 * `replace`, laissé tel quel sinon ; `duplicates` les liste, à l'appelant de refuser avec `fail`.
 */
export function mergeQuestions(existing, incoming, policy) {
  const byId = new Map(existing.map((question) => [question.id, question]));
  const duplicates = incoming.filter(({ id }) => byId.has(id)).map(({ id }) => id);
  const replace = policy === 'replace';
  for (const question of incoming)
    if (replace || !byId.has(question.id)) byId.set(question.id, question);
  return {
    questions: [...byId.values()],
    duplicates,
    added: incoming.length - duplicates.length,
    replaced: replace ? duplicates.length : 0,
    skipped: replace ? 0 : duplicates.length,
  };
}

/** Questions d'une des sections et portant un des mots-clés. Un filtre vide garde tout. */
export function filterQuestions(questions, { sections = [], keywords = [] }) {
  return questions.filter(
    (question) =>
      (!sections.length || sections.includes(question.section_code)) &&
      (!keywords.length || (question.keywords ?? []).some((k) => keywords.includes(k))),
  );
}
