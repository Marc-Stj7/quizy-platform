import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { CATEGORIES } from '../../src/domain/constants.js';
import { resultToJson } from '../../src/services/exportService.js';
import { clearBankCache } from '../../src/services/bankService.js';
import { loadCategory, loadSources } from '../../src/services/questionService.js';
import { filesRead, makeFile, servePublicBanks } from '../helpers.js';
import { freezeClock, makeBank, option, renderApp } from '../renderApp.jsx';

const example = (name) => readFileSync(resolve(process.cwd(), 'examples', name), 'utf8');

/** Joue une partie de `count` questions en répondant juste, et arrive sur les résultats. */
async function playToResults(user) {
  await user.click(await screen.findByRole('button', { name: /JavaScript/ }));
  await user.click(screen.getByRole('button', { name: 'Commencer le quiz' }));
  // React Router 7 navigue dans une transition : on attend l'écran suivant.
  await screen.findByRole('heading', { name: /Question numéro/ });
  for (;;) {
    await user.click(option('A'));
    const last = screen.queryByRole('button', { name: 'Voir les résultats →' });
    if (last) {
      await user.click(last);
      await screen.findByRole('heading', { name: /Résultats/ });
      return;
    }
    await user.click(screen.getByRole('button', { name: 'Suivant →' }));
  }
}

describe('accueil', () => {
  it('affiche les catégories, le résumé et la durée estimée', async () => {
    const { user } = renderApp({ bank: makeBank(30) });
    expect(await screen.findByRole('button', { name: /JavaScript.*30 questions/ })).toBeVisible();
    expect(screen.getByRole('button', { name: /Toutes les catégories/ })).toBeVisible();
    expect(screen.getByTestId('resume')).toHaveTextContent('Choisis une source');
    expect(screen.getByRole('button', { name: 'Commencer le quiz' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /JavaScript/ }));
    const resume = screen.getByTestId('resume');
    expect(resume).toHaveTextContent(
      'JavaScript · Moyen · 30 questions disponibles → 10 questions',
    );
    expect(resume).toHaveTextContent(
      '1 tranche · Chrono activé · Correction immédiate · Interactif',
    );
    expect(resume).toHaveTextContent('Durée estimée : 5 min · Seuil de réussite : 50 %');
    expect(screen.getByLabelText('50')).toBeDisabled();
    expect(screen.getByLabelText('Toutes')).toBeEnabled();

    await user.click(screen.getByLabelText('Facile'));
    expect(resume).toHaveTextContent('Aucune question ne correspond à cette difficulté');
    expect(screen.getByRole('button', { name: 'Commencer le quiz' })).toBeDisabled();
  });

  it('réserve la place des cartes pendant le chargement, sans les rendre cliquables', async () => {
    let finish;
    const pending = new Promise((resolve) => {
      finish = resolve;
    });
    renderApp({ loadSources: () => pending });

    expect(screen.getByRole('status')).toHaveTextContent('Chargement des questions…');
    // Une place par catégorie connue, plus « Toutes les catégories ».
    expect(screen.getAllByTestId('carte-en-attente')).toHaveLength(
      Object.keys(CATEGORIES).length + 1,
    );
    expect(screen.queryByRole('button', { name: /JavaScript/ })).not.toBeInTheDocument();

    finish([{ category: 'javascript', count: 4 }]);
    expect(await screen.findByRole('button', { name: /JavaScript/ })).toBeVisible();
    expect(screen.queryByTestId('carte-en-attente')).not.toBeInTheDocument();
  });

  it('ne lit que la taxonomie à l’ouverture, puis les œuvres de la catégorie choisie', async () => {
    clearBankCache();
    const fetchFn = servePublicBanks();
    const { user } = renderApp({
      loadSources: () => loadSources(fetchFn),
      loadQuestions: (category) => loadCategory(category, fetchFn),
    });
    await user.click(await screen.findByRole('button', { name: /React.*30 questions/ }));
    expect(await screen.findByText(/questions disponibles/)).toBeVisible();
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json', 'react-bases.questions.json']);

    // Une catégorie déjà lue n'est pas demandée une deuxième fois.
    await user.click(screen.getByRole('button', { name: /HTML/ }));
    await user.click(screen.getByRole('button', { name: /React.*30 questions/ }));
    expect(await screen.findByText(/questions disponibles/)).toBeVisible();
    expect(filesRead(fetchFn)).toHaveLength(3);
  });

  it('annonce le chargement d’une catégorie, puis garde le choix et les réglages après une erreur', async () => {
    let fail;
    const loadQuestions = vi
      .fn()
      .mockImplementationOnce(() => new Promise((_, reject) => (fail = reject)))
      .mockResolvedValue(makeBank(30));
    const { user } = renderApp({ bank: makeBank(30), loadQuestions });
    await user.click(await screen.findByRole('button', { name: /JavaScript/ }));
    const resume = screen.getByTestId('resume');
    expect(resume).toHaveTextContent('Chargement des questions : JavaScript…');
    expect(screen.getByRole('button', { name: 'Commencer le quiz' })).toBeDisabled();
    const counts = screen.getByRole('group', { name: 'Questions' });
    await user.click(within(counts).getByLabelText('20'));

    fail(new Error('réseau'));
    await user.click(await within(resume).findByRole('button', { name: 'Réessayer' }));
    expect(await within(resume).findByText('20 questions')).toBeVisible();
    expect(screen.getByRole('button', { name: /JavaScript/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(loadQuestions.mock.calls).toEqual([['javascript'], ['javascript']]);
  });

  it('affiche une erreur et « Réessayer » si les catégories ne se chargent pas', async () => {
    const loadSources = vi
      .fn()
      .mockRejectedValueOnce(new Error('réseau'))
      .mockResolvedValue([{ category: 'javascript', count: 4 }]);
    const { user } = renderApp({ loadSources });
    expect(await screen.findByText(/Impossible de charger les questions/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('button', { name: /JavaScript/ })).toBeInTheDocument();
  });

  it('importe un fichier CSV et joue avec ses questions', async () => {
    const { user } = renderApp();
    await screen.findByRole('button', { name: /JavaScript/ });
    await user.upload(
      screen.getByLabelText('Fichier de questions'),
      makeFile(example('quiz-exemple.csv'), 'quiz-exemple.csv'),
    );
    expect(await screen.findByText(/6 questions valides · Seuil de réussite : 50 %/)).toBeVisible();
    expect(screen.getByTestId('resume')).toHaveTextContent('quiz-exemple · Mixte');
    expect(screen.getByTestId('resume')).toHaveTextContent('→ 6 questions');

    await user.click(screen.getByRole('button', { name: /JavaScript/ }));
    expect(screen.getByRole('button', { name: /quiz-exemple/ })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await user.click(screen.getByRole('button', { name: /quiz-exemple/ }));
    await user.click(screen.getByRole('button', { name: 'Commencer le quiz' }));
    expect(await screen.findByText('Question 1 / 6 · Tranche 1 / 1')).toBeInTheDocument();
  });

  it('refuse un fichier invalide et liste les erreurs', async () => {
    const { user } = renderApp();
    await screen.findByRole('button', { name: /JavaScript/ });
    await user.upload(
      screen.getByLabelText('Fichier de questions'),
      makeFile(example('quiz-invalide.csv'), 'quiz-invalide.csv'),
    );
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Import refusé : 5 erreurs dans « quiz-invalide.csv »');
    expect(
      within(alert).getByText('Ligne 4 : bonne_reponse doit valoir A, B, C ou D.'),
    ).toBeVisible();
  });

  it('retire un quiz importé', async () => {
    const { user } = renderApp();
    await screen.findByRole('button', { name: /JavaScript/ });
    await user.upload(
      screen.getByLabelText('Fichier de questions'),
      makeFile(example('quiz-exemple.json'), 'quiz-exemple.json'),
    );
    expect(await screen.findByText(/questions valides · Seuil de réussite : 60 %/)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'retirer ✕' }));
    expect(screen.getByTestId('resume')).toHaveTextContent('Choisis une source');
  });
});

describe('résultats, meilleurs scores et import de résultat', () => {
  it('enregistre un meilleur score, l’affiche, puis rouvre un résultat exporté', async () => {
    freezeClock();
    const { user } = renderApp({ bank: makeBank(2) });
    await playToResults(user);

    await user.type(screen.getByLabelText('Pseudo'), '!!');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Le pseudo doit contenir');
    await user.clear(screen.getByLabelText('Pseudo'));
    await user.type(screen.getByLabelText('Pseudo'), 'Léa');
    await user.click(screen.getByRole('button', { name: 'Enregistrer' }));
    expect(screen.getByText(/Score enregistré/)).toBeInTheDocument();

    await user.click(screen.getByRole('link', { name: 'Voir les meilleurs scores' }));
    const row = await screen.findByRole('row', { name: /Léa/ });
    expect(row).toHaveTextContent('50');
    expect(row).toHaveTextContent('100 %');

    await user.click(screen.getByRole('tab', { name: 'React' }));
    expect(screen.getByText('Aucun score pour cette catégorie.')).toBeVisible();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'JavaScript' })).toHaveAttribute(
      'aria-selected',
      'true',
    );

    const exported = JSON.parse(
      resultToJson(
        {
          quiz: { title: 'Quiz du formateur', source: 'import', category: 'importe' },
          settings: {
            difficulty: 'mixte',
            questionCount: 0,
            segmentSize: 20,
            timerEnabled: true,
            feedbackMode: 'end',
            presentationMode: 'interactive',
          },
          startedAt: '2026-11-27T14:30:00.000Z',
          finishedAt: '2026-11-27T14:31:00.000Z',
          pauses: [],
          passThreshold: 60,
          answers: [
            {
              questionId: 'a',
              question: 'Combien font 2 + 2 ?',
              options: ['3', '4', '5', '6'],
              correctIndex: 1,
              choiceIndex: 1,
              correct: true,
              timedOut: false,
              seconds: 4,
              points: 15,
              segment: 1,
              difficulty: 'facile',
              explanation: '',
              answeredAt: '2026-11-27T14:30:04.000Z',
            },
          ],
        },
        Date.parse('2026-11-27T14:40:00.000Z'),
      ),
    );
    await user.upload(
      screen.getByLabelText('Fichier de résultats'),
      makeFile(JSON.stringify(exported), 'resultat.json'),
    );
    expect(await screen.findByText(/Résultat importé — exporté le/)).toBeInTheDocument();
    expect(screen.getByText('· seuil de réussite : 60 %')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: '↻ Rejouer' })).not.toBeInTheDocument();
    expect(screen.queryByLabelText('Pseudo')).not.toBeInTheDocument();
  });

  it('refuse un fichier de résultats invalide', async () => {
    const { user } = renderApp({ route: '/scores' });
    await user.upload(screen.getByLabelText('Fichier de résultats'), makeFile('{}', 'r.json'));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      "Ce fichier n'est pas un fichier de résultats React Quiz.",
    );
  });

  it('efface les scores après confirmation', async () => {
    localStorage.setItem(
      'react-quiz:highscores',
      JSON.stringify([
        {
          pseudo: 'Sam',
          score: 210,
          percentage: 70,
          difficulty: 'moyen',
          category: 'javascript',
          date: '2026-11-22T10:00:00.000Z',
        },
      ]),
    );
    const { user } = renderApp({ route: '/scores' });
    expect(screen.getByRole('row', { name: /Sam/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Effacer les scores' }));
    await user.click(screen.getByRole('button', { name: 'Effacer' }));
    expect(screen.getByText('Aucun score pour cette catégorie.')).toBeVisible();
  });

  it('Rejouer relance une partie, Nouveau quiz revient à l’accueil', async () => {
    const { user } = renderApp({ bank: makeBank(1) });
    await playToResults(user);
    await user.click(screen.getByRole('button', { name: '↻ Rejouer' }));
    expect(await screen.findByText('Question 1 / 1 · Tranche 1 / 1')).toBeInTheDocument();
    await user.click(option('A'));
    await user.click(screen.getByRole('button', { name: 'Voir les résultats →' }));
    await user.click(await screen.findByRole('button', { name: 'Nouveau quiz' }));
    expect(await screen.findByText('Teste tes connaissances !')).toBeInTheDocument();
  });

  it('exporte les résultats en JSON et en CSV', async () => {
    const createObjectURL = vi.spyOn(URL, 'createObjectURL');
    vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    const { user } = renderApp({ bank: makeBank(1) });
    await playToResults(user);
    await user.click(screen.getByRole('button', { name: 'Exporter (JSON)' }));
    await user.click(screen.getByRole('button', { name: 'Exporter (CSV)' }));
    expect(createObjectURL).toHaveBeenCalledTimes(2);
  });
});

describe('navigation', () => {
  it('#/quiz et #/resultats sans partie redirigent vers l’accueil', async () => {
    renderApp({ route: '/quiz' });
    expect(await screen.findByText('Teste tes connaissances !')).toBeInTheDocument();
  });

  it('#/resultats sans résultat redirige vers l’accueil ; une adresse inconnue aussi', async () => {
    renderApp({ route: '/resultats' });
    expect(await screen.findByText('Teste tes connaissances !')).toBeInTheDocument();
  });

  it('affiche le guide', async () => {
    const { user } = renderApp({ route: '/guide' });
    expect(screen.getByRole('heading', { name: 'Guide d’utilisation' })).toBeInTheDocument();
    expect(screen.getByText('Choisir une proposition')).toBeInTheDocument();
    await user.click(within(screen.getByRole('main')).getByRole('link', { name: 'Scores' }));
    expect(await screen.findByRole('heading', { name: 'Meilleurs scores' })).toBeInTheDocument();
  });
});
