import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CategoryTabs from '../components/CategoryTabs.jsx';
import ConfirmModal from '../components/ConfirmModal.jsx';
import EmptyState from '../components/EmptyState.jsx';
import ResultImport from '../components/ResultImport.jsx';
import ScoreTable from '../components/ScoreTable.jsx';
import { useQuiz } from '../context/QuizContext.jsx';
import { ACTIONS } from '../context/quizReducer.js';
import {
  ALL_CATEGORIES,
  CATEGORIES,
  IMPORTED_CATEGORY,
  categoryLabel,
} from '../domain/constants.js';
import { clearHighScores, topScores } from '../services/storageService.js';
import { button } from '../styles/ui.js';

const TABS = [
  ...Object.entries(CATEGORIES).map(([value, { label }]) => ({ value, label })),
  { value: ALL_CATEGORIES, label: 'Toutes' },
  { value: IMPORTED_CATEGORY, label: 'Importé' },
];

/** Meilleurs scores par catégorie et consultation d'un résultat exporté (écran 8). */
export default function HighScoresPage() {
  const { dispatch } = useQuiz();
  const navigate = useNavigate();
  const [category, setCategory] = useState(TABS[0].value);
  const [confirming, setConfirming] = useState(false);
  const [, setVersion] = useState(0);
  const entries = topScores(category);

  const onResultLoaded = (result) => {
    dispatch({ type: ACTIONS.LOAD_RESULT, result });
    navigate('/resultats');
  };

  return (
    <div className="flex flex-col gap-6">
      <h1 className="pt-2 text-4xl font-bold tracking-tight">
        <span aria-hidden="true">🏆 </span>
        <span className="text-gradient-brand">Meilleurs scores</span>
      </h1>

      <CategoryTabs tabs={TABS} selected={category} onSelect={setCategory} panelId="classement" />
      <div id="classement" role="tabpanel" aria-labelledby={`onglet-${category}`}>
        {entries.length > 0 ? (
          <ScoreTable entries={entries} caption={`Classement : ${categoryLabel(category)}`} />
        ) : (
          <EmptyState message="Aucun score pour cette catégorie.">
            <Link to="/" className={button('primary')}>
              Jouer maintenant
            </Link>
          </EmptyState>
        )}
      </div>

      <div className="flex flex-wrap items-start justify-between gap-3 pb-4">
        <ResultImport onLoaded={onResultLoaded} />
        <button type="button" className={button('ghost')} onClick={() => setConfirming(true)}>
          Effacer les scores
        </button>
      </div>

      {confirming && (
        <ConfirmModal
          title="Effacer les meilleurs scores ?"
          message="Tous les classements de ce navigateur seront supprimés."
          confirmLabel="Effacer"
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            clearHighScores();
            setConfirming(false);
            setVersion((v) => v + 1);
          }}
        />
      )}
    </div>
  );
}
