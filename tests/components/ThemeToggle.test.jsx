import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ThemeToggle from '../../src/components/ThemeToggle.jsx';
import { THEME_STORAGE_KEY } from '../../src/services/themeService.js';

/** Simule le réglage « sombre » de l'appareil et permet de le changer en cours de test. */
function mockSystemTheme(initialDark) {
  const listeners = new Set();
  const query = {
    matches: initialDark,
    addEventListener: (_, fn) => listeners.add(fn),
    removeEventListener: (_, fn) => listeners.delete(fn),
  };
  window.matchMedia = vi.fn(() => query);
  return {
    listeners,
    change(dark) {
      query.matches = dark;
      listeners.forEach((fn) => fn({ matches: dark }));
    },
  };
}

afterEach(() => {
  delete window.matchMedia;
  delete document.documentElement.dataset.theme;
});

describe('ThemeToggle', () => {
  it('propose Clair, Sombre et Système, avec Système par défaut', () => {
    render(<ThemeToggle />);
    expect(screen.getByRole('group', { name: 'Thème' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: /Système/ })).toBeChecked();
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('applique et mémorise le thème choisi', async () => {
    const user = userEvent.setup();
    render(<ThemeToggle />);
    await user.click(screen.getByRole('radio', { name: /Sombre/ }));
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    await user.click(screen.getByRole('radio', { name: /Clair/ }));
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('reprend la préférence enregistrée au chargement', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    render(<ThemeToggle />);
    expect(screen.getByRole('radio', { name: /Sombre/ })).toBeChecked();
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('en mode Système, suit le changement de réglage de l’appareil', async () => {
    const system = mockSystemTheme(true);
    const user = userEvent.setup();
    const { unmount } = render(<ThemeToggle />);
    expect(document.documentElement.dataset.theme).toBe('dark');
    act(() => system.change(false));
    expect(document.documentElement.dataset.theme).toBe('light');

    // Un choix explicite arrête l'écoute du réglage de l'appareil.
    await user.click(screen.getByRole('radio', { name: /Sombre/ }));
    expect(system.listeners.size).toBe(0);
    unmount();
  });
});
