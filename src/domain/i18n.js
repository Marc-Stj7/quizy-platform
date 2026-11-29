// Langue d'affichage et repli (RG-34).

const other = (lang) => (lang === 'en' ? 'fr' : 'en');

/** Texte d'un champ (`question`, `explanation`, `context`) dans la langue voulue, sinon l'autre. */
export function pick(question, field, lang) {
  const wanted = question[`${field}_${lang}`];
  if (wanted != null && wanted !== '') return { text: wanted, lang, fallback: false };
  const alt = question[`${field}_${other(lang)}`];
  if (alt != null && alt !== '') return { text: alt, lang: other(lang), fallback: true };
  return { text: null, lang, fallback: false };
}

/** Propositions dans la langue de l'énoncé affiché (une langue est toujours complète, RG-22). */
export function pickOptions(question, lang) {
  const q = pick(question, 'question', lang);
  return question[`options_${q.lang}`] ?? [];
}

/** Langues complètes d'une question. */
export const languagesOf = (question) =>
  ['en', 'fr'].filter((l) => question[`question_${l}`] && Array.isArray(question[`options_${l}`]));
