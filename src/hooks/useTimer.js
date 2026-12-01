import { useEffect } from 'react';
import { ACTIONS } from '../context/quizReducer.js';

/**
 * Minuteur de question (DAT §4.8) : envoie TICK chaque seconde, seulement pendant l'étape
 * Réponse d'une partie chronométrée. Le reducer calcule le temps restant depuis l'heure réelle.
 */
export function useTimer(state, dispatch) {
  const running =
    state.status === 'active' && state.phase === 'answering' && state.settings.timerEnabled;

  useEffect(() => {
    if (!running) return undefined;
    const id = setInterval(() => dispatch({ type: ACTIONS.TICK, now: Date.now() }), 1000);
    return () => clearInterval(id);
  }, [running, state.index, dispatch]);
}
