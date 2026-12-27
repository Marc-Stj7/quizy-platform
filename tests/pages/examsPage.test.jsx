import { act, render, renderHook, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { formatCountdown } from '../../src/domain/time.js';
import { correctionRows, useExamSession } from '../../src/hooks/useExamSession.js';
import ExamsPage from '../../src/pages/ExamsPage.jsx';
import { clearBankCache } from '../../src/services/bankService.js';
import { HISTORY } from '../../src/services/storageService.js';
import {
  cehBanks,
  cehExam,
  cehOnlyTaxonomy,
  cehTaxonomy,
  filesRead,
  servePublicBanks,
} from '../helpers.js';
import { renderApp } from '../renderApp.jsx';

const examData = async () => ({ taxonomy: cehOnlyTaxonomy() });
const examBanks = async () => cehBanks();

beforeEach(() => clearBankCache());
afterEach(() => vi.unstubAllGlobals());

function renderPage(props = {}) {
  const user = userEvent.setup();
  const onSessionChange = vi.fn();
  const view = render(
    <ExamsPage
      loadData={examData}
      loadBanks={examBanks}
      onSessionChange={onSessionChange}
      {...props}
    />,
  );
  return { ...view, user, onSessionChange };
}

describe('page Examens — accueil (UC-31, RG-68)', () => {
  it('garde le pied de page hors de l’écran pendant le chargement (ENF-05)', () => {
    renderPage({ loadData: () => new Promise(() => {}) });
    const status = screen.getByRole('status');
    expect(status).toHaveTextContent('Chargement des examens…');
    expect(status.parentElement).toHaveClass('min-h-svh');
  });

  it('affiche la fiche d’examen, les examens blancs, l’entraînement libre et un historique vide', async () => {
    renderPage();
    expect(
      await screen.findByRole('heading', { name: /Examen Certified Ethical Hacker v13/ }),
    ).toBeInTheDocument();
    expect(screen.getByText('125 questions')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Lancer « Examen blanc AFP-PE Foundation »' }),
    ).toBeInTheDocument();
    // Seule la banque CEH a des questions ici : les deux examens annoncent une réduction.
    expect(screen.getAllByText(/un examen blanc complet sera réduit/)).toHaveLength(2);
    expect(
      screen.getByRole('button', { name: 'Lancer « Examen blanc complet »' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Lancer « Demi-examen par tranches »' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Sections \(20\/20 · 95 questions\)/)).toBeInTheDocument();
    expect(screen.getByText(/Aucune session pour l’instant/)).toBeInTheDocument();
  });

  it('sélectionne les sections de l’entraînement libre', async () => {
    const { user } = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Aucune' }));
    expect(screen.getByText(/Sections \(0\/20 · 0 questions\)/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Commencer l’entraînement' })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /^M03/ }));
    expect(screen.getByText(/Sections \(1\/20 · 10 questions\)/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Tout sélectionner' }));
    expect(screen.getByText(/Sections \(20\/20/)).toBeInTheDocument();
  });

  it('signale une erreur de chargement et permet de réessayer', async () => {
    const loadData = vi
      .fn()
      .mockRejectedValueOnce(new Error('HTTP 404.'))
      .mockImplementation(examData);
    const { user } = renderPage({ loadData });
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger les examens. HTTP 404.',
    );
    await user.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('heading', { name: /Prépare ton examen/ })).toBeInTheDocument();
    expect(loadData).toHaveBeenCalledTimes(2);
  });
});

describe('page Examens — examen blanc (RG-38, RG-39, RG-64)', () => {
  it('se passe au clavier, se termine sur confirmation et alimente l’historique', async () => {
    const { user, onSessionChange } = renderPage();
    await user.click(
      await screen.findByRole('button', { name: 'Lancer « Demi-examen par tranches »' }),
    );
    expect(onSessionChange).toHaveBeenLastCalledWith(true);
    expect(screen.getByRole('timer')).toHaveTextContent('1:55:00');
    expect(screen.getByText('0/60 répondues')).toBeInTheDocument();

    await user.keyboard('b');
    await user.keyboard('u');
    await user.keyboard('f');
    expect(screen.getByRole('checkbox', { name: /Je n’en savais rien/ })).toBeChecked();
    expect(screen.getByRole('button', { name: /À revoir/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      screen.getByRole('button', { name: 'Question 1, répondue, à revoir' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1/60 répondues')).toBeInTheDocument();

    await user.keyboard('{ArrowRight}');
    expect(screen.getByText(/Question 2 \/ 60/)).toBeInTheDocument();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByText(/Question 1 \/ 60/)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Terminer' }));
    expect(screen.getByRole('alertdialog')).toHaveTextContent(
      '59 question(s) sans réponse. 1 question(s) à revoir.',
    );
    await user.click(screen.getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Terminer' }));
    await user.click(screen.getByRole('button', { name: 'Terminer et voir le résultat' }));

    expect(onSessionChange).toHaveBeenLastCalledWith(false);
    expect(screen.getByRole('heading', { name: 'Matrice de maîtrise' })).toBeInTheDocument();
    expect(screen.getByText('Non réussi')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Par groupe du blueprint' })).toBeInTheDocument();
    const saved = JSON.parse(window.localStorage.getItem(HISTORY.storageKey));
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({ kind: 'simu', examCode: 'CEH-V13', delivered: 60 });

    await user.click(screen.getByRole('button', { name: 'Retour aux examens' }));
    expect(screen.getByText(/Demi-examen par tranches · 60 questions/)).toBeInTheDocument();
    expect(screen.getByText(/Préparation CEH-V13 : Données insuffisantes/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Effacer l’historique' }));
    expect(screen.getByText(/Aucune session pour l’instant/)).toBeInTheDocument();
  });

  it('demande confirmation avant de quitter (Échap) et n’enregistre rien', async () => {
    const { user } = renderPage();
    await user.click(
      await screen.findByRole('button', { name: 'Lancer « Examen blanc complet »' }),
    );
    await user.keyboard('{Escape}');
    const dialog = screen.getByRole('dialog', { name: "Quitter l'examen blanc ?" });
    await user.click(within(dialog).getByRole('button', { name: 'Continuer' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Quitter' }));
    await user.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Quitter' }));
    expect(await screen.findByRole('heading', { name: /Prépare ton examen/ })).toBeInTheDocument();
    expect(window.localStorage.getItem(HISTORY.storageKey)).toBeNull();
  });
});

describe('page Examens — banques lues au lancement', () => {
  const start = { name: 'Lancer « Examen blanc complet »' };

  it('annonce le chargement, bloque un second lancement, puis démarre le chrono', async () => {
    let finish;
    const loadBanks = vi.fn(() => new Promise((resolve) => (finish = resolve)));
    const { user } = renderPage({ loadBanks });
    await user.click(await screen.findByRole('button', start));
    expect(screen.getByRole('status')).toHaveTextContent(
      'Chargement des questions : Examen blanc complet…',
    );
    expect(screen.getByRole('button', start)).toBeDisabled();
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(loadBanks).toHaveBeenCalledWith(cehExam().source_works);
    finish(cehBanks());
    expect(await screen.findByRole('timer')).toBeInTheDocument();
  });

  it('permet de réessayer quand une banque ne se charge pas', async () => {
    const loadBanks = vi
      .fn()
      .mockRejectedValueOnce(new Error('HTTP 503.'))
      .mockImplementation(examBanks);
    const { user } = renderPage({ loadBanks });
    await user.click(await screen.findByRole('button', start));
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Impossible de charger les questions : Examen blanc complet. HTTP 503.',
    );
    await user.click(screen.getByRole('button', { name: 'Réessayer' }));
    expect(await screen.findByRole('timer')).toBeInTheDocument();
  });

  it('ne démarre rien si on quitte la page pendant le chargement', async () => {
    let finish;
    const { user, unmount, onSessionChange } = renderPage({
      loadBanks: () => new Promise((resolve) => (finish = resolve)),
    });
    await user.click(await screen.findByRole('button', start));
    unmount();
    await act(async () => finish(cehBanks()));
    expect(onSessionChange).not.toHaveBeenCalledWith(true);
  });
});

describe('page Examens — entraînement libre (RG-39, RG-42)', () => {
  it('valide en deux temps, corrige, puis propose de réviser erreurs et incertitudes', async () => {
    const { user } = renderPage();
    await user.click(await screen.findByRole('radio', { name: '10' }));
    await user.click(screen.getByRole('button', { name: 'Commencer l’entraînement' }));
    expect(screen.queryByRole('timer')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Valider' })).toBeDisabled();

    for (let i = 0; i < 10; i += 1) {
      await user.keyboard('a');
      await user.keyboard('{Enter}');
      expect(screen.getByText(/^(✅ Correct\.|❌ Incorrect\.)/)).toBeInTheDocument();
      await user.click(
        screen.getByRole('button', { name: i === 9 ? 'Voir le résultat' : 'Suivante →' }),
      );
    }
    expect(screen.getByRole('heading', { name: 'Par section' })).toBeInTheDocument();
    const retry = screen.queryByRole('button', { name: /Réviser mes erreurs et incertitudes/ });
    if (retry) {
      await user.click(retry);
      expect(screen.getByText(/Révision des erreurs et incertitudes/)).toBeInTheDocument();
    }
  });
});

describe('useExamSession', () => {
  it('termine l’examen blanc quand le chrono global est écoulé (RG-41)', () => {
    vi.useFakeTimers();
    try {
      let t = 1_000_000;
      const { result } = renderHook(() => useExamSession({ now: () => t, seed: () => 42 }));
      const tax = cehTaxonomy();
      act(() => result.current.startSimu(cehExam(), tax.simu_exams[1], cehBanks()));
      expect(result.current.session.seed).toBe(42);
      t += 115 * 60_000;
      act(() => vi.advanceTimersByTime(1000));
      expect(result.current.session).toBeNull();
      expect(result.current.result.endedBy).toBe('timeout');
      expect(result.current.result.score.total).toBe(60);
    } finally {
      vi.useRealTimers();
    }
  });

  it('ignore les actions sans session et refuse le retour arrière interdit', () => {
    const { result } = renderHook(() => useExamSession({ seed: () => 7 }));
    act(() => {
      result.current.choose(0);
      result.current.next();
      result.current.finish();
    });
    expect(result.current.session).toBeNull();
    expect(result.current.result).toBeNull();
    const questions = cehBanks()['CEH-312-50'].slice(0, 3);
    act(() => result.current.startTraining({ questions, count: 'all' }));
    act(() => result.current.go(2));
    act(() => result.current.toggleFlag());
    expect(result.current.session.answers[2].flag).toBe(false);
    expect(correctionRows(result.current.session).every((r) => r.mastery === 'gap')).toBe(true);
  });
});

describe('formatCountdown', () => {
  it('affiche les heures seulement quand il le faut', () => {
    expect(formatCountdown(4 * 3600)).toBe('4:00:00');
    expect(formatCountdown(18 * 60 + 41.2)).toBe('18:42');
    expect(formatCountdown(-5)).toBe('00:00');
  });
});

describe('application : route #/examens', () => {
  it('ajoute « Examens » au menu et masque le menu pendant une session (B1)', async () => {
    const fetchFn = servePublicBanks();
    vi.stubGlobal('fetch', fetchFn);
    const { user } = renderApp({ route: '/' });
    await user.click(await screen.findByRole('link', { name: 'Examens' }));
    expect(await screen.findByRole('heading', { name: /Prépare ton examen/ })).toBeInTheDocument();
    expect(filesRead(fetchFn)).toEqual(['taxonomy.json']);
    await user.click(
      await screen.findByRole('button', { name: 'Lancer « Examen blanc complet »' }),
    );
    await waitFor(() =>
      expect(
        screen.queryByRole('navigation', { name: 'Navigation principale' }),
      ).not.toBeInTheDocument(),
    );
    expect(filesRead(fetchFn)).toHaveLength(1 + cehExam().source_works.length);
  });
});
