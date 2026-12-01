import { useMemo } from 'react';
import { Navigate } from 'react-router-dom';
import AnswerReview from '../components/AnswerReview.jsx';
import ExportButtons from '../components/ExportButtons.jsx';
import HighScoreForm from '../components/HighScoreForm.jsx';
import ScoreSummary from '../components/ScoreSummary.jsx';
import SegmentStats from '../components/SegmentStats.jsx';
import Timeline from '../components/Timeline.jsx';
import Verdict from '../components/Verdict.jsx';
import { useQuiz } from '../context/QuizContext.jsx';
import { ACTIONS } from '../context/quizReducer.js';
import { availableQuestions, buildQuiz } from '../domain/quizEngine.js';
import { formatDateTime } from '../domain/time.js';
import { exportResult } from '../services/exportService.js';
import {
  highScoreCategory,
  qualifiesForHighScore,
  saveHighScore,
} from '../services/storageService.js';
import { button } from '../styles/ui.js';

/** Résultats (écran 7) : verdict, score, horodatage, tranches, export, meilleur score, correction. */
export default function ResultPage() {
  const { state, dispatch } = useQuiz();
  const { result } = state;

  // Calculé une seule fois par résultat : le formulaire reste affiché après l'enregistrement.
  const canSaveHighScore = useMemo(
    () =>
      Boolean(result) &&
      !result.imported &&
      qualifiesForHighScore(highScoreCategory(result.quiz), result.score),
    [result],
  );

  // La page suit l'état : « Rejouer » relance une partie, « Nouveau quiz » efface le résultat.
  if (state.status === 'active') return <Navigate to="/quiz" replace />;
  if (!result) return <Navigate to="/" replace />;

  const saveScore = (pseudo) =>
    saveHighScore({
      pseudo,
      score: result.score,
      percentage: result.percentage,
      difficulty: result.settings.difficulty,
      category: highScoreCategory(result.quiz),
      date: result.finishedAt,
    });

  const replay = () => {
    const pool = availableQuestions(state.source, state.bank, state.settings.difficulty);
    dispatch({
      type: ACTIONS.RESTART,
      questions: buildQuiz(pool, state.settings),
      now: Date.now(),
    });
  };

  const newQuiz = () => dispatch({ type: ACTIONS.ABANDON });

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-center text-2xl font-bold tracking-tight break-words text-ink">
        Résultats — {result.quiz.title}
      </h1>

      {result.imported && (
        <p
          role="status"
          className="rounded-xl border-2 border-info/50 bg-info/10 px-4 py-3 text-ink"
        >
          <span aria-hidden="true">📥 </span>Résultat importé
          {result.exportedAt && ` — exporté le ${formatDateTime(result.exportedAt)}`}
        </p>
      )}

      <Verdict passed={result.passed} passThreshold={result.passThreshold} />
      <ScoreSummary result={result} />
      <Timeline result={result} />
      <SegmentStats segments={result.segments} />

      <ExportButtons label="Exporter" onExport={(format) => exportResult(result, format)} />

      {canSaveHighScore && <HighScoreForm onSave={saveScore} />}

      <AnswerReview answers={result.answers} />

      <div className="flex flex-wrap justify-center gap-3 pt-2 pb-4 max-sm:flex-col">
        {!result.imported && state.source && (
          <button type="button" className={button('primary')} onClick={replay}>
            ↻ Rejouer
          </button>
        )}
        <button type="button" className={button('secondary')} onClick={newQuiz}>
          Nouveau quiz
        </button>
      </div>
    </div>
  );
}
