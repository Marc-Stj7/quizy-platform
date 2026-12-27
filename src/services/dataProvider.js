/**
 * Fournisseur de données (DAT §4.10) : seul point d'accès des services et des pages aux banques.
 * Phases 0 à 2 : fichiers statiques, lus par bankService. Phase 3 : la même interface parlera à l'API.
 */
import { hasCounts, withCounts } from '../domain/taxonomy.js';
import { loadBank, loadTaxonomy } from './bankService.js';

/**
 * Questions v2 d'une œuvre, lues seulement quand elles sont demandées.
 * Une œuvre créée sans question (`question_count` à 0) n'a pas encore de banque à lire.
 */
export async function getQuestions(workCode, fetchFn) {
  const taxonomy = await loadTaxonomy(fetchFn);
  const work = taxonomy.works?.find((w) => w.code === workCode);
  return work?.question_count === 0 ? [] : loadBank(taxonomy, workCode, fetchFn);
}

/**
 * Taxonomie, avec le nombre de questions de chaque œuvre et de chaque section.
 * Si une ancienne taxonomie ne le donne pas, la banque concernée est lue pour compter.
 */
export async function getTaxonomy(fetchFn) {
  const taxonomy = await loadTaxonomy(fetchFn);
  const works = await Promise.all(
    (taxonomy.works ?? []).map(async (work) =>
      hasCounts(work) ? work : withCounts(work, await loadBank(taxonomy, work.code, fetchFn)),
    ),
  );
  return { ...taxonomy, works };
}
