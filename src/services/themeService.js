/**
 * Gestionnaire de thème : clair, sombre ou « système » (suit le réglage de l'appareil).
 * Le choix est gardé dans le localStorage et validé à la lecture (SECURITY.md §4).
 * public/theme-init.js applique le même choix avant l'affichage pour éviter un flash de couleur.
 */

export const THEME_STORAGE_KEY = 'react-quiz:theme';

export const THEMES = [
  { value: 'light', label: 'Clair', icon: '☀️' },
  { value: 'dark', label: 'Sombre', icon: '🌙' },
  { value: 'system', label: 'Système', icon: '💻' },
];

/** Couleur de la barre du navigateur, identique au fond de la page. */
const THEME_COLORS = { light: '#f8faf9', dark: '#052425' };

const isTheme = (value) => THEMES.some((t) => t.value === value);

/** Lit la préférence enregistrée ; « system » si elle est absente ou invalide. */
export function loadThemePreference(storage = window.localStorage) {
  try {
    const value = storage.getItem(THEME_STORAGE_KEY);
    return isTheme(value) ? value : 'system';
  } catch {
    return 'system';
  }
}

/** Enregistre la préférence (ignorée si le stockage est indisponible). */
export function saveThemePreference(value, storage = window.localStorage) {
  if (!isTheme(value)) return;
  try {
    storage.setItem(THEME_STORAGE_KEY, value);
  } catch {
    // Stockage indisponible : le thème reste appliqué pour cette visite.
  }
}

/** Vrai si l'appareil demande un thème sombre. */
export function systemPrefersDark() {
  return Boolean(window.matchMedia?.('(prefers-color-scheme: dark)').matches);
}

/** Thème réellement affiché : 'light' ou 'dark'. */
export function resolveTheme(preference, prefersDark = systemPrefersDark()) {
  if (preference === 'system') return prefersDark ? 'dark' : 'light';
  return preference;
}

/** Applique un thème résolu à la page : data-theme, color-scheme et <meta name="theme-color">. */
export function applyTheme(theme, root = document.documentElement) {
  root.dataset.theme = theme;
  root.style.colorScheme = theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}
