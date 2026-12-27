import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { loadCategory, loadSources as loadBankSources } from '../services/questionService.js';
import { ACTIONS, initialState, quizReducer } from './quizReducer.js';

const QuizContext = createContext(null);

/**
 * Fournit l'état du quiz à toute l'application. Les catégories sont lues au démarrage, et les
 * questions quand une catégorie est choisie. `loadSources` et `loadQuestions` sont remplaçables
 * dans les tests.
 */
export function QuizProvider({
  children,
  loadSources = loadBankSources,
  loadQuestions = loadCategory,
  initial = initialState,
}) {
  const [state, dispatch] = useReducer(quizReducer, initial);

  const reloadSources = useCallback(async () => {
    dispatch({ type: ACTIONS.START_LOADING });
    try {
      dispatch({ type: ACTIONS.DATA_RECEIVED, sources: await loadSources() });
    } catch {
      dispatch({ type: ACTIONS.DATA_FAILED });
    }
  }, [loadSources]);

  /** Choisit une source et charge ses questions si elle vient de la banque. */
  const selectSource = useCallback(
    async (source) => {
      dispatch({ type: ACTIONS.SELECT_SOURCE, source });
      if (source?.type !== 'banque') return;
      const { category } = source;
      try {
        const questions = await loadQuestions(category);
        dispatch({ type: ACTIONS.BANK_RECEIVED, category, questions });
      } catch {
        dispatch({ type: ACTIONS.BANK_FAILED, category });
      }
    },
    [loadQuestions],
  );

  useEffect(() => {
    if (initial.status === 'idle') reloadSources();
  }, [initial, reloadSources]);

  const value = useMemo(
    () => ({ state, dispatch, reloadSources, selectSource }),
    [state, reloadSources, selectSource],
  );
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

/** Donne accès à `{ state, dispatch, reloadSources, selectSource }` depuis n'importe quel composant. */
export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz doit être utilisé dans un QuizProvider.');
  return context;
}
