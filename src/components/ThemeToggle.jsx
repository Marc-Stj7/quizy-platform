import { useTheme } from '../hooks/useTheme.js';
import { THEMES } from '../services/themeService.js';

/**
 * Choix du thème : Clair, Sombre ou Système (suit le réglage de l'appareil).
 * Boutons radio natifs : flèches du clavier, lecteurs d'écran et clic sur le libellé fonctionnent.
 */
export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();

  return (
    <fieldset className="flex rounded-xl border border-line bg-wash p-1">
      <legend className="sr-only">Thème</legend>
      {THEMES.map((theme) => (
        <label key={theme.value} className="relative" title={theme.label}>
          <input
            type="radio"
            name="theme"
            value={theme.value}
            checked={preference === theme.value}
            onChange={() => setPreference(theme.value)}
            className="peer sr-only"
          />
          <span className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-sm font-medium text-ink-soft transition-colors duration-200 peer-checked:bg-raised peer-checked:text-ink peer-checked:shadow-sm peer-focus-visible:outline-3 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-accent hover:text-ink">
            <span aria-hidden="true">{theme.icon}</span>
            <span className="max-sm:sr-only">{theme.label}</span>
          </span>
        </label>
      ))}
    </fieldset>
  );
}
