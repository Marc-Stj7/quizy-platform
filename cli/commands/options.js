// Lecture des options communes aux commandes de structure, avec des messages qui disent quoi écrire.
import { CODE_RE, LIMITS } from '../../src/domain/constants.js';
import { suggestCode } from '../../src/domain/structure.js';
import { UsageError } from '../workspace.js';

const filled = (value) => (value?.trim() ? value.trim() : null);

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

/** Entier facultatif compris entre deux bornes. */
export function optionalInt(values, option, min, max) {
  if (values[option] == null) return null;
  const n = Number(values[option]);
  if (!/^\d+$/.test(values[option]) || n < min || n > max)
    throw UsageError(`--${option} attend un entier de ${min} à ${max}.`);
  return n;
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
