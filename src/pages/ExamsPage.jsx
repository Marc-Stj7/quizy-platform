import { useCallback, useEffect, useRef, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import ExamOverview from '../components/exams/ExamOverview.jsx';
import ExamResults from '../components/exams/ExamResults.jsx';
import ExamSession from '../components/exams/ExamSession.jsx';
import { nameOf } from '../domain/taxonomy.js';
import { useExamSession } from '../hooks/useExamSession.js';
import { loadExamBanks, loadExamData } from '../services/examService.js';

const IDLE = { status: 'idle' };

/** Raccourcis clavier d'une session (GUIDE §3.2). */
function useExamKeyboard(exam, onEscape, enabled) {
  const { choose, toggleDontKnow, toggleFlag, next, go, session } = exam;
  useEffect(() => {
    if (!enabled) return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) {
        if (!(t.type === 'checkbox' && e.key !== ' ')) return;
      }
      if (e.key === 'Escape') {
        onEscape();
        return;
      }
      const key = e.key.toLowerCase();
      let p = 'abcd'.indexOf(key);
      if (p < 0) p = '1234'.indexOf(key);
      if (p >= 0 && key.length === 1) {
        e.preventDefault();
        choose(p);
      } else if (key === 'u') {
        e.preventDefault();
        toggleDontKnow();
      } else if (key === 'f') {
        e.preventDefault();
        toggleFlag();
      } else if (
        e.key === 'ArrowRight' ||
        (e.key === 'Enter' && t?.tagName !== 'BUTTON' && t?.tagName !== 'A')
      ) {
        e.preventDefault();
        next();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        go((session?.cur ?? 0) - 1);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [enabled, choose, toggleDontKnow, toggleFlag, next, go, session?.cur, onEscape]);
}

/**
 * Page « Examens » (UC-31 à UC-34) : fiches d'examen, examens blancs strict et entraînement,
 * entraînement libre par sections, historique et indice de préparation. La page n'a besoin que de
 * la taxonomie ; les banques sont lues au lancement d'un examen blanc ou d'un entraînement.
 * `onSessionChange(running)` prévient l'application pour masquer le menu pendant une session (B1).
 */
export default function ExamsPage({
  loadData = loadExamData,
  loadBanks = loadExamBanks,
  onSessionChange,
}) {
  const [data, setData] = useState({ status: 'loading' });
  // Lancement en attente de ses banques : { status: 'idle' | 'loading' | 'error', title, message, run }.
  const [launch, setLaunch] = useState(IDLE);
  const lastLaunch = useRef(0);
  const [quitting, setQuitting] = useState(false);
  const exam = useExamSession();
  const running = Boolean(exam.session);

  const load = useCallback(async () => {
    setData({ status: 'loading' });
    try {
      setData({ status: 'ready', ...(await loadData()) });
    } catch (error) {
      setData({ status: 'error', message: error.message });
    }
  }, [loadData]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    onSessionChange?.(running);
    // Début et fin de session : on revient en haut de la page.
    document.scrollingElement?.scrollTo?.(0, 0);
  }, [running, onSessionChange]);
  useEffect(() => () => onSessionChange?.(false), [onSessionChange]);

  /** Lit les banques demandées, puis démarre la session. Un départ de la page annule le démarrage. */
  const launchWith = async (title, workCodes, start) => {
    lastLaunch.current += 1;
    const id = lastLaunch.current;
    setLaunch({ status: 'loading', title });
    try {
      const banks = await loadBanks(workCodes);
      if (id !== lastLaunch.current) return;
      setLaunch(IDLE);
      start(banks);
    } catch (error) {
      if (id !== lastLaunch.current) return;
      setLaunch({
        status: 'error',
        title,
        message: error.message,
        run: () => launchWith(title, workCodes, start),
      });
    }
  };
  useEffect(
    () => () => {
      lastLaunch.current += 1;
    },
    [],
  );

  const startSimu = (e, simu) =>
    launchWith(nameOf(simu), e.source_works, (banks) => exam.startSimu(e, simu, banks));
  const startTraining = ({ work, sections, count }) =>
    launchWith(nameOf(work), [work.code], (banks) =>
      exam.startTraining({
        work,
        questions: banks[work.code].filter((q) => sections.includes(q.section_code)),
        count,
      }),
    );

  const askQuit = useCallback(() => setQuitting(true), []);
  useExamKeyboard(exam, askQuit, running && !quitting);

  if (data.status === 'loading') {
    // La hauteur d'un écran est réservée : le pied de page ne saute pas à l'arrivée des fiches.
    return (
      <div className="min-h-svh">
        <Loader label="Chargement des examens…" />
      </div>
    );
  }
  if (data.status === 'error') {
    return (
      <ErrorMessage
        message={`Impossible de charger les examens. ${data.message} Vérifie ta connexion, puis réessaie.`}
        actionLabel="Réessayer"
        onAction={load}
      />
    );
  }

  if (running) {
    return (
      <>
        <ExamSession exam={exam} onQuit={askQuit} />
        {quitting && (
          <ConfirmModal
            title="Quitter l'examen blanc ?"
            message="Tes réponses ne seront pas enregistrées et la session ne comptera pas dans ton historique."
            confirmLabel="Quitter"
            cancelLabel="Continuer"
            onConfirm={() => {
              setQuitting(false);
              exam.abandon();
            }}
            onCancel={() => setQuitting(false)}
          />
        )}
      </>
    );
  }

  if (exam.result) {
    return (
      <ExamResults
        result={exam.result}
        onBack={exam.closeResult}
        onRetry={(questions) =>
          exam.startTraining({
            questions,
            count: 'all',
            title: 'Révision des erreurs et incertitudes',
          })
        }
      />
    );
  }

  return (
    <ExamOverview
      taxonomy={data.taxonomy}
      history={exam.history}
      launch={launch}
      onStartSimu={startSimu}
      onStartTraining={startTraining}
      onClearHistory={exam.clearHistory}
    />
  );
}
