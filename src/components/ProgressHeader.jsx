import ProgressBar from './ProgressBar.jsx';

const STAGES = { reading: 'Étape 1/2 · Lecture', answering: 'Étape 2/2 · Réponse' };

/**
 * Progression en haut d'une question (US-05) : « Question 3 / 20 · Tranche 1 / 1 »,
 * l'étape en présentation Lecture, le minuteur (`timer`) et le score en correction immédiate.
 */
export default function ProgressHeader({
  position,
  total,
  segment,
  segmentTotal,
  stage,
  timer,
  score,
}) {
  return (
    <div className="flex flex-col gap-2 text-sm">
      <div className="flex flex-wrap items-center gap-3">
        <p className="mr-auto text-ink-soft tabular-nums">
          Question {position} / {total} · Tranche {segment} / {segmentTotal}
        </p>
        {stage && (
          <span className="rounded-full bg-accent-soft/50 px-3 py-1 text-xs font-semibold tracking-wider text-accent-strong uppercase">
            {STAGES[stage]}
          </span>
        )}
        {timer}
      </div>
      <div className="flex items-center gap-3">
        <ProgressBar value={position} max={total} label="Progression du quiz" className="flex-1" />
        {score !== null && (
          <p className="font-semibold whitespace-nowrap text-ink tabular-nums">Score : {score}</p>
        )}
      </div>
    </div>
  );
}
