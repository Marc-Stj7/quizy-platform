import { useEffect, useRef } from 'react';
import { PAUSE_MAX_SECONDS } from '../domain/constants.js';
import { formatClock, formatTime } from '../domain/time.js';
import { button } from '../styles/ui.js';
import ProgressBar from './ProgressBar.jsx';

/** Écran de pause (écran 5) : compte à rebours de 10 minutes, reprise automatique à 0. */
export default function PauseScreen({
  remainingSeconds,
  resumeAt,
  nextSegment,
  segmentTotal,
  onResume,
}) {
  const buttonRef = useRef(null);
  useEffect(() => buttonRef.current?.focus(), []);

  return (
    <section
      aria-labelledby="titre-pause"
      className="relative flex flex-col items-center gap-5 overflow-hidden rounded-3xl bg-gradient-band px-4 py-12 text-center text-white shadow-lg ring-1 ring-line"
    >
      <h2 id="titre-pause" className="text-3xl font-bold tracking-tight">
        ☕ Pause
      </h2>
      <p
        role="timer"
        aria-label="Temps de pause restant"
        className="font-mono text-6xl font-bold tracking-tighter tabular-nums"
      >
        {formatClock(remainingSeconds).replace(':', ' : ')}
      </p>
      <ProgressBar
        value={remainingSeconds}
        max={PAUSE_MAX_SECONDS}
        label="Temps de pause restant"
        tone="inverse"
        className="max-w-md"
      />
      <p className="text-white/85">
        Reprise automatique à {formatTime(resumeAt)} · Prochaine : tranche {nextSegment} /{' '}
        {segmentTotal}
      </p>
      <button ref={buttonRef} type="button" className={button('inverse')} onClick={onResume}>
        Reprendre
      </button>
    </section>
  );
}
