import { useEffect, useState } from 'react';
import {
  applyTheme,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
} from '../services/themeService.js';

/**
 * Préférence de thème du joueur. En mode « system », le thème suit les changements
 * du réglage de l'appareil sans recharger la page.
 * @returns {{ preference: string, theme: 'light' | 'dark', setPreference: Function }}
 */
export function useTheme() {
  const [preference, setPreferenceState] = useState(loadThemePreference);
  const [theme, setTheme] = useState(() => resolveTheme(preference));

  useEffect(() => {
    const resolved = resolveTheme(preference);
    setTheme(resolved);
    applyTheme(resolved);
    if (preference !== 'system' || !window.matchMedia) return undefined;

    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => {
      const next = event.matches ? 'dark' : 'light';
      setTheme(next);
      applyTheme(next);
    };
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, [preference]);

  const setPreference = (value) => {
    saveThemePreference(value);
    setPreferenceState(value);
  };

  return { preference, theme, setPreference };
}
