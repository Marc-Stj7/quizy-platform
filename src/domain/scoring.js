// Score, verdict, matrice de maîtrise et statistiques par groupe (RG-13, RG-37, RG-47).
import { PASS_THRESHOLD_DEFAULT } from './constants.js';

/**
 * RG-37 : maîtrisé, réussi par chance, confusion, lacune.
 * Une question sans réponse compte comme une lacune.
 */
export function mastery({ answered, correct, dontKnow }) {
  if (!answered) return 'gap';
  if (correct) return dontKnow ? 'lucky' : 'mastered';
  return dontKnow ? 'gap' : 'confused';
}

const round1 = (x) => Math.round(x * 10) / 10;

/** items : [{ answered, correct, dontKnow }] */
export function scoreSession(items, threshold = PASS_THRESHOLD_DEFAULT) {
  const total = items.length;
  const correct = items.filter((i) => i.answered && i.correct).length;
  const percent = total ? round1((correct / total) * 100) : 0;
  const counts = { mastered: 0, lucky: 0, confused: 0, gap: 0 };
  for (const i of items) counts[mastery(i)]++;
  return { total, correct, percent, passed: percent >= threshold, threshold, mastery: counts };
}

/** Statistiques par clé (section, groupe du blueprint, mot-clé). */
export function groupStats(items, keyOf) {
  const out = {};
  for (const i of items) {
    const keys = [].concat(keyOf(i) ?? []);
    for (const k of keys) {
      out[k] ??= { questions: 0, correct: 0, percent: 0 };
      out[k].questions++;
      if (i.answered && i.correct) out[k].correct++;
    }
  }
  for (const k of Object.keys(out)) out[k].percent = round1((out[k].correct / out[k].questions) * 100);
  return out;
}

/** RG-09 */
export function appreciation(percent) {
  if (percent >= 80) return 'Excellent !';
  if (percent >= 50) return 'Bien joué';
  return 'Continue tes efforts';
}
