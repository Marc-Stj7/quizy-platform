import { useEffect, useState } from 'react';
import { ACTIONS } from '../context/quizReducer.js';
import { PAUSE_MAX_SECONDS } from '../domain/constants.js';

/**
 * Compte à rebours de la pause (RG-25, DAT §4.8).
 * Le temps restant est calculé depuis l'heure réelle : un onglet en arrière-plan ne le fausse pas.
 * À 0, la partie reprend automatiquement (END_PAUSE).
 * @returns {{ remainingSeconds: number, resumeAt: number | null }}
 */
export function usePause(state, dispatch) {
  const paused = state.status === 'paused';
  const startedAt = state.pauseStartedAt;
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (!paused) return undefined;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [paused]);

  const resumeAt = paused ? startedAt + PAUSE_MAX_SECONDS * 1000 : null;
  const remainingSeconds = paused
    ? Math.min(PAUSE_MAX_SECONDS, Math.max(0, Math.ceil((resumeAt - now) / 1000)))
    : 0;

  useEffect(() => {
    if (paused && remainingSeconds === 0) dispatch({ type: ACTIONS.END_PAUSE, now: Date.now() });
  }, [paused, remainingSeconds, dispatch]);

  return { remainingSeconds, resumeAt };
}
