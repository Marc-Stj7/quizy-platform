import '@testing-library/jest-dom/vitest';
import { afterEach, vi } from 'vitest';
import { cleanup } from '@testing-library/react';

// jsdom ne fournit pas URL.createObjectURL : on le simule pour les exports (Blob).
if (!URL.createObjectURL) URL.createObjectURL = () => 'blob:test';
if (!URL.revokeObjectURL) URL.revokeObjectURL = () => {};

// Démonte les composants rendus, restaure les simulations et l’horloge, vide le localStorage
// (absent dans les tests de la CLI, qui tournent dans l’environnement node).
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
  if (typeof window !== 'undefined') window.localStorage.clear();
});
