// Lecture des options communes aux commandes qui écrivent, avec des messages qui disent quoi écrire.
import { CODE_RE, LIMITS } from '../../src/domain/constants.js';
import { isKeyword, suggestCode, suggestKeyword } from '../../src/domain/structure.js';
import { UsageError } from '../workspace.js';

const filled = (value) => (value?.trim() ? value.trim() : null);
const either = (choices) => `${choices.slice(0, -1).join(', ')} ou ${choices.at(-1)}`;
const listOf = (text) => [...new Set(text.split(',').map((x) => x.trim()))].filter(Boolean);

/** Valeur d'une option obligatoire. */
export function required(values, option) {
  const value = filled(values[option]);
  if (!value) throw UsageError(`Option --${option} manquante. Voir docs/CLI.md.`);
  return value;
}

/** Code obligatoire et bien écrit. */
export function requiredCode(values, option = 'code') {
  const code = required(values, option);
  if (CODE_RE.test(code)) return code;
  const suggestion = suggestCode(code);
  throw UsageError(
    `Code « ${code} » invalide dans --${option} (majuscules, chiffres, - et _, 2 à 24 caractères).${suggestion ? ` Essayez « ${suggestion} ».` : ''}`,
  );
}

/** Liste de codes séparés par des virgules, sans doublon, tous bien écrits. */
export function requiredCodes(values, option) {
  const codes = listOf(required(values, option));
  if (!codes.length) throw UsageError(`Option --${option} manquante. Voir docs/CLI.md.`);
  for (const code of codes) requiredCode({ [option]: code }, option);
  return codes;
}

/** Entier facultatif compris entre deux bornes. */
export function optionalInt(values, option, min, max) {
  if (values[option] == null) return null;
  const n = Number(values[option]);
  if (!/^\d+$/.test(values[option]) || n < min || n > max)
    throw UsageError(`--${option} attend un entier de ${min} à ${max}.`);
  return n;
}

/** Entier obligatoire compris entre deux bornes. */
export function requiredInt(values, option, min, max) {
  required(values, option);
  return optionalInt(values, option, min, max);
}

/** Valeur facultative prise dans une liste. */
export function optionalChoice(values, option, choices) {
  const value = filled(values[option]);
  if (value == null) return null;
  if (!choices.map(String).includes(value))
    throw UsageError(`--${option} attend ${either(choices)}.`);
  return value;
}

/** Texte facultatif et borné. */
export function optionalText(values, option, max = LIMITS.title) {
  const value = filled(values[option]);
  if (value?.length > max)
    throw UsageError(`--${option} trop long : ${value.length} caractères, ${max} au plus.`);
  return value;
}

/** Règle oui / non : --x ou --no-x, sinon la valeur par défaut. */
export function flag(values, option, fallback) {
  const yes = values[option];
  const no = values[`no-${option}`];
  if (yes && no) throw UsageError(`--${option} ou --no-${option}, pas les deux.`);
  if (yes) return true;
  if (no) return false;
  return fallback;
}

/** Noms donnés par --name (français) et --name-en ; au moins un des deux est attendu. */
export function names(values) {
  const given = { name_en: filled(values['name-en']), name_fr: filled(values.name) };
  if (!given.name_en && !given.name_fr) throw UsageError('Option --name ou --name-en manquante.');
  for (const name of Object.values(given))
    if (name?.length > LIMITS.title)
      throw UsageError(`Nom trop long : ${name.length} caractères, ${LIMITS.title} au plus.`);
  return given;
}

/** Mot-clé bien écrit (RG-32), sinon une erreur qui propose une correction. */
export function assertKeyword(keyword) {
  if (isKeyword(keyword)) return;
  const suggestion = suggestKeyword(keyword);
  throw UsageError(
    `Mot-clé « ${keyword} » invalide (minuscules sans accent, chiffres et tirets, 2 à 40 caractères).${suggestion ? ` Essayez « ${suggestion} ».` : ''}`,
  );
}

/** Mots-clés séparés par des virgules, sans doublon, tous bien écrits. */
export function keywordList(values, option) {
  const keywords = listOf(required(values, option));
  keywords.forEach(assertKeyword);
  return keywords;
}
