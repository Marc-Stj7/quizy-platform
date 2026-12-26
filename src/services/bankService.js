// Seul module autorisé à faire des appels réseau dans le front (DAT §9, règle Semgrep
// quizy.privacy.fetch-outside-bank-service) : il ne lit que les fichiers statiques de public/banks/.
import { validateQuestionsFile, validateTaxonomy } from '../formats/validation.js';
import { bankFileName } from '../domain/constants.js';

export const BANKS_URL = `${import.meta.env.BASE_URL}banks/`;
const TAXONOMY_FILE = 'taxonomy.json';
/** Lectures en cours ou terminées, par nom de fichier : un fichier n'est demandé qu'une fois. */
const cache = new Map();

/** Vide le cache des banques (tests, rechargement après une erreur). */
export function clearBankCache() {
  cache.clear();
}

/**
 * Lit un fichier une seule fois. Après une erreur, tout le cache est vidé : un nouvel essai relit
 * aussi la taxonomie, qui a pu changer si le site a été mis à jour entre-temps.
 */
function readOnce(file, read) {
  if (!cache.has(file)) {
    const reading = read().catch((error) => {
      clearBankCache();
      throw error;
    });
    cache.set(file, reading);
  }
  return cache.get(file);
}

async function getJson(file, fetchFn) {
  let res;
  try {
    res = await fetchFn(`${BANKS_URL}${file}`, { cache: 'no-cache' });
  } catch {
    // Le message du navigateur (« Failed to fetch ») est en anglais et n'aide pas.
    throw new Error(`Chargement impossible de ${file} (réseau indisponible).`);
  }
  if (!res.ok) throw new Error(`Chargement impossible de ${file} (HTTP ${res.status}).`);
  return res.json();
}

/**
 * Charge et valide `taxonomy.json`. Un examen en construction ne bloque pas le site : la page
 * Examens l'écarte (UC-31). `fetchFn` est remplaçable dans les tests.
 */
export function loadTaxonomy(fetchFn = fetch) {
  return readOnce(TAXONOMY_FILE, async () => {
    const tax = await getJson(TAXONOMY_FILE, fetchFn);
    const v = validateTaxonomy(tax, { allowUnusableExams: true });
    if (!v.ok)
      throw new Error(`taxonomy.json invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`);
    return tax;
  });
}

/** Charge et valide la banque d'une œuvre, seulement quand elle est demandée (ADR-03 révisée). */
export function loadBank(taxonomy, workCode, fetchFn = fetch) {
  const file = bankFileName(workCode);
  return readOnce(file, async () => {
    const v = validateQuestionsFile(await getJson(file, fetchFn), { taxonomy, workCode });
    if (!v.ok)
      throw new Error(
        `Banque ${workCode} invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`,
      );
    return v.data.questions;
  });
}
