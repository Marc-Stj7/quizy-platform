// Seul module autorisé à faire des appels réseau dans le front (DAT §9, règle Semgrep
// quizy.privacy.fetch-outside-bank-service) : il ne lit que les fichiers statiques de public/banks/.
import { validateQuestionsFile, validateTaxonomy } from '../formats/validation.js';
import { bankFileName } from '../domain/constants.js';

const base = `${import.meta.env.BASE_URL}banks/`;
const cache = new Map();

async function getJson(file) {
  const res = await fetch(`${base}${file}`, { cache: 'no-cache' });
  if (!res.ok) throw new Error(`Chargement impossible de ${file} (HTTP ${res.status}).`);
  return res.json();
}

export async function loadTaxonomy() {
  const tax = await getJson('taxonomy.json');
  const v = validateTaxonomy(tax);
  if (!v.ok) throw new Error(`taxonomy.json invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`);
  return tax;
}

/** Charge et valide la banque d'une œuvre, seulement quand elle est choisie (ADR-03 révisée). */
export async function loadBank(taxonomy, workCode) {
  if (cache.has(workCode)) return cache.get(workCode);
  const data = await getJson(bankFileName(workCode));
  const v = validateQuestionsFile(data, { taxonomy, workCode });
  if (!v.ok) throw new Error(`Banque ${workCode} invalide : ${v.errors[0]?.where} — ${v.errors[0]?.message}`);
  cache.set(workCode, v.data.questions);
  return v.data.questions;
}
