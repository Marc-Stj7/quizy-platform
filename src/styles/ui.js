/**
 * Classes Tailwind partagées : un seul endroit pour l'apparence des boutons et des cartes.
 * Une fonction plutôt qu'un composant, pour pouvoir styler un <button> comme un <Link>.
 */

const BUTTON_BASE =
  'inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-2 text-base font-semibold ' +
  'transition-colors duration-200 cursor-pointer select-none ' +
  'disabled:cursor-not-allowed disabled:opacity-45 aria-disabled:cursor-not-allowed aria-disabled:opacity-45';

const BUTTON_VARIANTS = {
  // Une seule action principale par écran (B1).
  primary:
    'bg-accent-strong text-on-accent shadow-sm hover:enabled:bg-accent-hover ' +
    'active:enabled:bg-accent-hover',
  secondary:
    'border border-line bg-raised text-accent-strong hover:enabled:border-accent ' +
    'hover:enabled:bg-wash',
  ghost: 'text-ink-soft hover:enabled:bg-wash hover:enabled:text-ink',
  // Sur un fond dégradé de marque (écran de pause).
  inverse: 'bg-white text-brand-dark shadow-sm hover:enabled:bg-brand-teal-bright',
};

/** Classes d'un bouton : `variant` = 'primary' | 'secondary' | 'ghost' | 'inverse'. */
export function button(variant = 'secondary', extra = '') {
  return `${BUTTON_BASE} ${BUTTON_VARIANTS[variant]} ${extra}`.trim();
}

/** Carte : surface surélevée, bordure fine translucide. */
export const card = 'rounded-2xl border border-line bg-raised p-5 shadow-sm';

/** Pile verticale de sections. */
export const stack = 'flex flex-col gap-4';

/** Titre de section (étapes ①②③, Correction…). */
export const sectionTitle = 'text-2xl font-bold tracking-tight text-ink';

/** Carte d'une source (accueil), partagée par la carte cliquable et sa place pendant le chargement. */
export function sourceCard(wide = false) {
  const base =
    'relative flex min-h-12 min-w-0 items-center gap-3 rounded-2xl border border-line bg-raised p-4 ' +
    'text-left shadow-sm sm:min-h-32 sm:flex-col sm:justify-center sm:text-center';
  return wide ? `${base} sm:col-span-2` : base;
}
