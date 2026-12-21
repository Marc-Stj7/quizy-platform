import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ExportButtons from '../components/ExportButtons.jsx';
import ImportPanel from '../components/ImportPanel.jsx';
import QuizSettings from '../components/QuizSettings.jsx';
import QuizSummary from '../components/QuizSummary.jsx';
import SourcePicker from '../components/SourcePicker.jsx';
import { useQuiz } from '../context/QuizContext.jsx';
import { ACTIONS } from '../context/quizReducer.js';
import { IMPORTED_CATEGORY, MIXED } from '../domain/constants.js';
import { availableQuestions, buildQuiz } from '../domain/quizEngine.js';
import { exportQuestions } from '../services/exportService.js';
import { button } from '../styles/ui.js';

/** Accueil (écran 1) : ① Source → ② Réglages → ③ Résumé, puis « Commencer le quiz ». */
export default function HomePage() {
  const { state, dispatch, reloadSources, selectSource } = useQuiz();
  const navigate = useNavigate();
  const { sources, source, bank, bankStatus, settings, status } = state;
  // Le quiz importé reste proposé même si le joueur choisit ensuite une catégorie.
  const [importedQuiz, setImportedQuiz] = useState(source?.type === 'import' ? source : null);

  const pool = useMemo(
    () => availableQuestions(source, bank, settings.difficulty),
    [source, bank, settings.difficulty],
  );
  const loading = sources.length === 0 && (status === 'idle' || status === 'loading');
  const poolReady = source?.type === 'import' || bankStatus === 'ready';
  const updateSettings = (changes) =>
    dispatch({ type: ACTIONS.UPDATE_SETTINGS, settings: changes });

  const onImported = (quiz, fileName) => {
    const imported = {
      type: 'import',
      category: IMPORTED_CATEGORY,
      title: quiz.title,
      passThreshold: quiz.passThreshold,
      questions: quiz.questions,
      fileName,
    };
    setImportedQuiz(imported);
    selectSource(imported);
    // Un fichier de formateur se joue en général en entier, toutes difficultés (GUIDE A3).
    updateSettings({ difficulty: MIXED, questionCount: 0 });
  };

  const onRemoveImport = () => {
    setImportedQuiz(null);
    if (source?.type === 'import') selectSource(null);
  };

  const start = () => {
    dispatch({ type: ACTIONS.START_QUIZ, questions: buildQuiz(pool, settings), now: Date.now() });
    navigate('/quiz');
  };

  const onExport = (format) =>
    exportQuestions(pool, format, { title: source.title, passThreshold: source.passThreshold });

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-center gap-3 pt-4 text-center">
        <p className="rounded-full border border-line bg-wash px-3 py-1 text-xs font-semibold tracking-wider text-accent-strong uppercase">
          Sans inscription · à ton rythme
        </p>
        <h1 className="text-gradient-brand text-4xl font-bold tracking-tight sm:text-hero">
          Teste tes connaissances !
        </h1>
        <p className="max-w-xl text-lg text-ink-soft">
          Choisis une source, règle la partie, puis lance le quiz : tout se passe dans ton
          navigateur.
        </p>
      </div>

      <SourcePicker
        sources={sources}
        loading={loading}
        source={source}
        onSelect={selectSource}
        onReload={reloadSources}
      >
        <ImportPanel
          imported={importedQuiz}
          selected={source?.type === 'import'}
          onImported={onImported}
          onSelect={() => selectSource(importedQuiz)}
          onRemove={onRemoveImport}
        />
      </SourcePicker>

      <QuizSettings
        settings={settings}
        onChange={updateSettings}
        available={poolReady ? pool.length : Infinity}
      />

      <QuizSummary
        source={source}
        settings={settings}
        pool={pool}
        status={poolReady ? 'ready' : bankStatus}
        onRetry={() => selectSource(source)}
      />

      <div className="sticky bottom-0 z-10 -mx-4 flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface/85 px-4 py-4 backdrop-blur-md max-sm:flex-col-reverse max-sm:items-stretch sm:-mx-6 sm:px-6">
        <ExportButtons
          label="Exporter ces questions"
          onExport={onExport}
          disabled={!source || pool.length === 0}
        />
        <button
          type="button"
          className={button('primary', 'max-sm:w-full')}
          disabled={!source || pool.length === 0}
          onClick={start}
        >
          Commencer le quiz
        </button>
      </div>
    </div>
  );
}
