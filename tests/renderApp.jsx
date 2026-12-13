import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import App from '../src/App.jsx';
import { QuizProvider } from '../src/context/QuizContext.jsx';
import { initialState } from '../src/context/quizReducer.js';
import { T0, makeQuestions } from './helpers.js';

/** Banque de test : `count` questions JavaScript de difficulté moyenne. */
export const makeBank = (count = 4) => makeQuestions(count);

/**
 * Affiche toute l'application à l'adresse `route`.
 * `state` : état de départ (par défaut, la banque est chargée par `loadQuestions`).
 */
export function renderApp({ route = '/', bank = makeBank(), state, loadQuestions } = {}) {
  const load = loadQuestions ?? vi.fn(async () => bank);
  const user = userEvent.setup();
  const view = render(
    <MemoryRouter initialEntries={[route]}>
      <QuizProvider loadQuestions={load} initial={state ?? initialState}>
        <App />
      </QuizProvider>
    </MemoryRouter>,
  );
  return { ...view, user, load };
}

/**
 * Arrête l'horloge (`Date`) sans toucher aux minuteries, dont React et user-event ont besoin.
 * À appeler quand un test attend le bonus de rapidité ou un temps restant exact : sinon le résultat
 * dépend de la vitesse de la machine. L'horloge est rétablie après chaque test (tests/setup.js).
 */
export function freezeClock() {
  vi.useFakeTimers({ toFake: ['Date'], now: T0 });
}

/** Numéro de la question affichée (« Question numéro 7 ? » → 7). */
export function currentNumber() {
  const heading = screen.getByRole('heading', { level: 2, name: /Question numéro/ });
  return Number(heading.textContent.match(/\d+/)[0]);
}

/** Bouton d'une proposition de la question affichée (A = bonne réponse dans makeQuestion). */
export function option(letter) {
  const n = currentNumber();
  return screen.getByRole('button', { name: new RegExp(`Réponse ${letter}${n}(?!\\d)`) });
}
