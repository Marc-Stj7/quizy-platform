// Générateur pseudo-aléatoire à graine (RG-66). Spécifié pour être réimplémenté à l'identique
// en Java (MIGRATION-SPRING-BOOT.md, P5) : mulberry32 sur 32 bits + mélange de Fisher-Yates.

/** Renvoie une fonction qui donne un nombre dans [0, 1). Même graine → même suite. */
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Mélange de Fisher-Yates ; ne modifie pas le tableau reçu. */
export function shuffle(items, rng = Math.random) {
  const a = items.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Graine entière positive sur 31 bits (pour l'afficher et la rejouer facilement). */
export function newSeed(rng = Math.random) {
  return Math.floor(rng() * 0x7fffffff);
}
