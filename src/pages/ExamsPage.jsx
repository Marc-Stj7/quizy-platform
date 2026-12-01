import { useCallback, useEffect, useState } from 'react';
import ConfirmModal from '../components/ConfirmModal.jsx';
import ErrorMessage from '../components/ErrorMessage.jsx';
import Loader from '../components/Loader.jsx';
import ExamOverview from '../components/exams/ExamOverview.jsx';
import ExamResults from '../components/exams/ExamResults.jsx';
import ExamSession from '../components/exams/ExamSession.jsx';
import { useExamSession } from '../hooks/useExamSession.js';
import { clearBankCache } from '../services/bankService.js';
import { loadExamData } from '../services/examService.js';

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
 * entraînement libre par sections, historique et indice de préparation.
 * `onSessionChange(running)` prévient l'application pour masquer le menu pendant une session (B1).
 */
export default function ExamsPage({ loadData = loadExamData, onSessionChange }) {
  const [data, setData] = useState({ status: 'loading' });
  const [quitting, setQuitting] = useState(false);
  const exam = useExamSession();
  const running = Boolean(exam.session);

  const load = useCallback(async () => {
    setData({ status: 'loading' });
    try {
      setData({ status: 'ready', ...(await loadData()) });
    } catch (error) {
      clearBankCache();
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

  const askQuit = useCallback(() => setQuitting(true), []);
  useExamKeyboard(exam, askQuit, running && !quitting);

  if (data.status === 'loading') return <Loader label="Chargement des examens…" />;
  if (data.status === 'error') {
    return (
      <ErrorMessage
        message={`Impossible de charger les examens. ${data.message} Vérifie ta connexion, puis réessaie.`}
        actionLabel="Réessayer"
        onAction={load}
      />
    );
  }

  const { taxonomy, banks } = data;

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
      taxonomy={taxonomy}
      banks={banks}
      history={exam.history}
      onStartSimu={(e, simu) => exam.startSimu(e, simu, banks)}
      onStartTraining={exam.startTraining}
      onClearHistory={exam.clearHistory}
    />
  );
}
