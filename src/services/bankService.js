// Seul module autorisé à faire des appels réseau dans le front (DAT §9, règle Semgrep
// quizy.privacy.fetch-outside-bank-service) : il ne lit que les fichiers statiques de public/banks/.
import { validateQuestionsFile, validateTaxonomy } from '../formats/validation.js';
import { bankFileName } from '../domain/constants.js';

export const BANKS_URL = `${import.meta.env.BASE_URL}banks/`;
const cache = new Map();

/** Vide le cache des banques (tests, rechargement après une erreur). */
export function clearBankCache() {
  cache.clear();
}

async function getJson(file, fetchFn) {
  const res = await fetchFn(`${BANKS_URL}${file}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Chargement impossible de ${file} (HTTP ${res.status}).`);
  return res.json();
}

/** Charge et valide `taxonomy.json`. `fetchFn` est remplaçable dans les tests. */
export async function loadTaxonomy(fetchFn = fetch) {
  const tax = await getJson('taxonomy.json', fetchFn);
  const v = validateTaxonomy(tax);
  if (!v.ok)
    throw new Error(`taxonomy.json invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`);
  return tax;
}

/** Charge et valide la banque d'une œuvre, seulement quand elle est demandée (ADR-03 révisée). */
export async function loadBank(taxonomy, workCode, fetchFn = fetch) {
  if (cache.has(workCode)) return cache.get(workCode);
  const data = await getJson(bankFileName(workCode), fetchFn);
  const v = validateQuestionsFile(data, { taxonomy, workCode });
  if (!v.ok)
    throw new Error(
      `Banque ${workCode} invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`,
    );
  cache.set(workCode, v.data.questions);
  return v.data.questions;
}
