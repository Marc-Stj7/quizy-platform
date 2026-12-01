import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  loadThemePreference,
  resolveTheme,
  saveThemePreference,
  systemPrefersDark,
} from '../../src/services/themeService.js';

afterEach(() => {
  delete window.matchMedia;
  document.head.querySelector('meta[name="theme-color"]')?.remove();
});

describe('préférence de thème', () => {
  it('« system » par défaut, ou si la valeur enregistrée est invalide', () => {
    expect(loadThemePreference()).toBe('system');
    localStorage.setItem(THEME_STORAGE_KEY, '<script>');
    expect(loadThemePreference()).toBe('system');
  });

  it('enregistre et relit une préférence valide, ignore une valeur inconnue', () => {
    saveThemePreference('dark');
    expect(loadThemePreference()).toBe('dark');
    saveThemePreference('fluo');
    expect(loadThemePreference()).toBe('dark');
  });

  it('un stockage indisponible ne fait pas planter le thème', () => {
    const broken = {
      getItem() {
        throw new Error('refusé');
      },
      setItem() {
        throw new Error('plein');
      },
    };
    expect(loadThemePreference(broken)).toBe('system');
    expect(() => saveThemePreference('light', broken)).not.toThrow();
  });
});

describe('thème affiché', () => {
  it('« system » suit le réglage de l’appareil', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('lit prefers-color-scheme quand matchMedia existe', () => {
    expect(systemPrefersDark()).toBe(false);
    window.matchMedia = vi.fn(() => ({ matches: true }));
    expect(systemPrefersDark()).toBe(true);
  });

  it('applique data-theme, color-scheme et la couleur de la barre du navigateur', () => {
    const meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.append(meta);
    applyTheme('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
    expect(meta.getAttribute('content')).toBe('#052425');
  });
});
