import { act, fireEvent, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { initialState } from '../../src/context/quizReducer.js';
import { makeQuestion, makeQuestions } from '../helpers.js';
import { freezeClock, makeBank, option, renderApp } from '../renderApp.jsx';

/** Choisit la catégorie JavaScript et règle les options demandées sur l'accueil. */
async function setUp(user, { choices = [], timerOff = false } = {}) {
  await user.click(await screen.findByRole('button', { name: /JavaScript/ }));
  // Un choix est « libellé » ou [« réglage », « libellé »] quand le libellé est ambigu (« 10 »).
  for (const choice of choices) {
    const [group, label] = Array.isArray(choice) ? choice : [null, choice];
    const scope = group ? within(screen.getByRole('group', { name: group })) : screen;
    await user.click(scope.getByLabelText(label));
  }
  if (timerOff) await user.click(screen.getByRole('switch'));
  await user.click(screen.getByRole('button', { name: 'Commencer le quiz' }));
  // React Router 7 navigue dans une transition : on attend l'écran de question.
  await screen.findByRole('heading', { name: /Question numéro/ });
}

describe('partie complète', () => {
  it('Interactif + correction immédiate : retour immédiat puis résultats', async () => {
    freezeClock();
    const { user } = renderApp();
    await setUp(user);

    expect(screen.getByText('Question 1 / 4 · Tranche 1 / 1')).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveAccessibleName('Temps restant : 30 secondes');
    expect(screen.getByText('Score : 0')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Suivant →' })).toBeDisabled();

    // 1re question juste et rapide : 20 + 5 de bonus.
    await user.click(option('A'));
    expect(screen.getByText(/Bonne réponse — \+25 points/)).toBeInTheDocument();
    expect(screen.getByText(/💡 Explication/)).toBeInTheDocument();
    expect(option('B')).toBeDisabled();
    expect(screen.getByText('Score : 25')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Suivant →' }));

    // 2e question fausse : la bonne réponse est révélée.
    await user.click(option('B'));
    expect(screen.getByText('❌ Mauvaise réponse — 0 point')).toBeInTheDocument();
    expect(option('A')).toHaveAccessibleName(/bonne réponse/);
    await user.click(screen.getByRole('button', { name: 'Suivant →' }));

    await user.click(option('A'));
    await user.click(screen.getByRole('button', { name: 'Suivant →' }));
    await user.click(option('A'));
    await user.click(screen.getByRole('button', { name: 'Voir les résultats →' }));

    expect(await screen.findByRole('heading', { name: /Résultats/ })).toBeInTheDocument();
    expect(screen.getByText('🎉 Réussi')).toBeInTheDocument();
    expect(screen.getByText('75 / 80 points')).toBeInTheDocument();
    expect(screen.getByText('3 / 4 bonnes réponses · 75 %')).toBeInTheDocument();
    expect(screen.getByText('Bien joué')).toBeInTheDocument();

    // Correction filtrable : « Erreurs uniquement » ne montre que la question fausse.
    const list = screen.getByRole('list', { name: '' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(4);
    await user.click(screen.getByLabelText('Erreurs uniquement'));
    expect(within(screen.getByRole('list', { name: '' })).getAllByRole('listitem')).toHaveLength(1);
  });

  it('Lecture puis réponse + correction à la fin : aucune indication pendant la partie', async () => {
    const { user } = renderApp();
    await setUp(user, { choices: ['Lecture puis réponse', 'À la fin'] });

    expect(screen.getByText('Étape 1/2 · Lecture')).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Réponse A/ })).not.toBeInTheDocument();

    for (let i = 0; i < 4; i += 1) {
      await user.click(screen.getByRole('button', { name: 'Afficher les propositions' }));
      expect(screen.getByText('Étape 2/2 · Réponse')).toBeInTheDocument();
      expect(screen.getByRole('timer')).toBeInTheDocument();
      await user.click(option(i === 0 ? 'B' : 'A'));
      expect(screen.getByText('✔ Réponse enregistrée')).toBeInTheDocument();
      expect(screen.queryByText(/Bonne réponse|Mauvaise réponse/)).not.toBeInTheDocument();
      expect(screen.queryByText(/Score :/)).not.toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /Suivant|Voir les résultats/ }));
    }

    expect(await screen.findByText('3 / 4 bonnes réponses · 75 %')).toBeInTheDocument();
  });

  it('chronométrage désactivé : pas de minuteur et pas de bonus', async () => {
    const { user } = renderApp({ bank: makeBank(2) });
    await setUp(user, { timerOff: true });

    expect(screen.getByText('⏱ sans limite')).toBeInTheDocument();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    await user.click(option('A'));
    expect(screen.getByText('✅ Bonne réponse — +20 points')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Suivant →' }));
    await user.click(option('A'));
    await user.click(screen.getByRole('button', { name: 'Voir les résultats →' }));
    expect(await screen.findByText('40 / 40 points')).toBeInTheDocument();
  });

  it('se joue entièrement au clavier', async () => {
    const { user } = renderApp({ bank: makeBank(1) });
    await setUp(user, { choices: ['Lecture puis réponse'] });

    await user.keyboard(' ');
    expect(screen.getByText('Étape 2/2 · Réponse')).toBeInTheDocument();
    // Les propositions sont mélangées : on lit la position (1 à 4) d'une mauvaise réponse.
    const buttons = within(
      screen.getByRole('group', { name: 'Propositions de réponse' }),
    ).getAllByRole('button');
    const wrongKey = String(buttons.indexOf(option('B')) + 1);
    const rightKey = String(buttons.indexOf(option('A')) + 1);
    await user.keyboard(wrongKey);
    expect(screen.getByText('❌ Mauvaise réponse — 0 point')).toBeInTheDocument();
    // RG-08 : la bonne réponse tapée ensuite est ignorée.
    await user.keyboard(rightKey);
    expect(screen.getAllByText(/Mauvaise réponse/)).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Voir les résultats →' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(await screen.findByText('Non réussi')).toBeInTheDocument();
    expect(screen.getByText('Continue tes efforts')).toBeInTheDocument();
  });
});

describe('tranches et pauses', () => {
  it('bilan de tranche, pause de 10:00 puis reprise', async () => {
    const { user } = renderApp({ bank: makeBank(12) });
    await setUp(user, { choices: ['Toutes', ['Tranches', '10']] });
    expect(screen.getByText('Question 1 / 12 · Tranche 1 / 2')).toBeInTheDocument();

    for (let i = 0; i < 10; i += 1) {
      await user.click(option('A'));
      await user.click(screen.getByRole('button', { name: 'Suivant →' }));
    }
    expect(screen.getByText('✅ Tranche 1 / 2 terminée')).toBeInTheDocument();
    expect(screen.getByText('Cette tranche : 10 / 10 bonnes réponses')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Prendre une pause' }));
    expect(screen.getByText('☕ Pause')).toBeInTheDocument();
    expect(screen.getByText('10 : 00')).toBeInTheDocument();
    expect(screen.getByText(/Prochaine : tranche 2 \/ 2/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reprendre' }));
    expect(screen.getByText('Question 11 / 12 · Tranche 2 / 2')).toBeInTheDocument();
  });

  it('la pause reprend automatiquement après 10 minutes', () => {
    const questions = makeQuestions(4);
    const state = {
      ...initialState,
      status: 'paused',
      bank: questions,
      source: { type: 'banque', category: 'javascript', title: 'JavaScript', passThreshold: 50 },
      settings: { ...initialState.settings, segmentSize: 10 },
      questions,
      index: 1,
      phase: 'answered',
      startedAt: Date.now() - 700_000,
      pauseStartedAt: Date.now() - 600_000,
      answers: [],
    };
    renderApp({ route: '/quiz', state });
    expect(screen.getByText('Question 3 / 4 · Tranche 1 / 1')).toBeInTheDocument();
  });
});

describe('minuteur', () => {
  it('« Temps écoulé » au bout de 30 secondes, et la bonne réponse est révélée', async () => {
    vi.useFakeTimers();
    const { loadSources, loadQuestions } = renderApp({ bank: makeBank(2) });
    await act(async () => {
      await loadSources.mock.results[0].value;
    });
    fireEvent.click(screen.getByRole('button', { name: /JavaScript/ }));
    await act(async () => {
      await loadQuestions.mock.results[0].value;
    });
    await act(async () => {
      fireEvent.click(screen.getByRole('button', { name: 'Commencer le quiz' }));
    });

    act(() => vi.advanceTimersByTime(21_000));
    expect(screen.getByRole('timer')).toHaveTextContent('00:09');
    act(() => vi.advanceTimersByTime(10_000));
    expect(screen.getByText('⏱ Temps écoulé — 0 point')).toBeInTheDocument();
    expect(option('A')).toHaveAccessibleName(/bonne réponse/);
    expect(option('A')).toBeDisabled();
  });
});

describe('code en ligne (FORMATS §2)', () => {
  it('affiche le code entre accents graves en <code>, de la question à la correction', async () => {
    const bank = [
      makeQuestion(1, {
        question: 'Question numéro 1 : que fait `sort` ?',
        options: ['`trie`', '`tac`', '`cut`', '`wc`'],
        explanation: 'Voir `man sort`.',
      }),
    ];
    const { user, container } = renderApp({ bank });
    const codes = () => [...container.querySelectorAll('code')].map((c) => c.textContent);
    await setUp(user);

    expect(codes()).toEqual(expect.arrayContaining(['sort', 'trie', 'tac', 'cut', 'wc']));
    await user.click(screen.getByRole('button', { name: /tac/ }));
    expect(codes()).toContain('man sort');
    expect(container).not.toHaveTextContent('`');

    await user.click(screen.getByRole('button', { name: 'Voir les résultats →' }));
    await screen.findByRole('heading', { name: /Résultats/ });
    expect(codes()).toEqual(['sort', 'tac', 'trie', 'man sort']);
    expect(container).not.toHaveTextContent('`');
  });
});

describe('quitter une partie (UC-11)', () => {
  it('demande une confirmation, Échap annule, Quitter revient à l’accueil', async () => {
    const { user } = renderApp();
    await setUp(user);

    await user.click(screen.getByRole('button', { name: 'quitter ✕' }));
    const dialog = screen.getByRole('dialog', { name: 'Quitter la partie ?' });
    expect(within(dialog).getByRole('button', { name: 'Annuler' })).toHaveFocus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'quitter ✕' }));
    await user.tab();
    expect(screen.getByRole('button', { name: 'Quitter' })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Annuler' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Quitter' }));
    expect(await screen.findByText('Teste tes connaissances !')).toBeInTheDocument();
  });
});
