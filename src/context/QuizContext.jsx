import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react';
import { loadBank } from '../services/questionService.js';
import { ACTIONS, initialState, quizReducer } from './quizReducer.js';

const QuizContext = createContext(null);

/**
 * Fournit l'état du quiz à toute l'application et charge la banque intégrée au démarrage.
 * `loadQuestions` est la fonction de chargement (remplaçable dans les tests).
 */
export function QuizProvider({ children, loadQuestions = loadBank, initial = initialState }) {
  const [state, dispatch] = useReducer(quizReducer, initial);

  const reloadBank = useCallback(async () => {
    dispatch({ type: ACTIONS.START_LOADING });
    try {
      dispatch({ type: ACTIONS.DATA_RECEIVED, questions: await loadQuestions() });
    } catch {
      dispatch({ type: ACTIONS.DATA_FAILED });
    }
  }, [loadQuestions]);

  useEffect(() => {
    if (initial.bank.length === 0) reloadBank();
  }, [initial, reloadBank]);

  const value = useMemo(() => ({ state, dispatch, reloadBank }), [state, reloadBank]);
  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

/** Donne accès à `{ state, dispatch, reloadBank }` depuis n'importe quel composant. */
export function useQuiz() {
  const context = useContext(QuizContext);
  if (!context) throw new Error('useQuiz doit être utilisé dans un QuizProvider.');
  return context;
}
