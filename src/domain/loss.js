/** Détecte si une modification fait perdre des données. Module pur, sans accès aux fichiers. */

// Recalculés à chaque écriture : leur changement ne perd rien.
const COMPUTED = new Set(['updated_at', 'question_count']);

const keyOf = (item) =>
  item?.code ?? item?.group_code ?? item?.term ?? item?.id ?? JSON.stringify(item);

/** Vrai si un élément ou une valeur de `before` a disparu de `after`, ou a été remplacé. */
export function losesData(before, after) {
  if (before == null || before === after) return false;
  if (typeof before !== 'object' || after == null || typeof after !== 'object') return true;
  if (Array.isArray(before)) {
    if (!Array.isArray(after)) return true;
    const kept = new Map(after.map((item) => [keyOf(item), item]));
    return before.some((item) => !kept.has(keyOf(item)) || losesData(item, kept.get(keyOf(item))));
  }
  return Object.keys(before).some(
    (key) => !COMPUTED.has(key) && losesData(before[key], after[key]),
  );
}
