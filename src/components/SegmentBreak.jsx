import { useEffect, useRef } from 'react';
import { button, card } from '../styles/ui.js';
import ProgressBar from './ProgressBar.jsx';

/**
 * Bilan de fin de tranche (écran 5, UC-04) : pause facultative ou reprise immédiate.
 * `stat` (bonnes réponses de la tranche) n'est affiché qu'en correction immédiate.
 */
export default function SegmentBreak({
  segment,
  segmentTotal,
  answered,
  total,
  stat,
  onPause,
  onContinue,
}) {
  const titleRef = useRef(null);
  useEffect(() => titleRef.current?.focus(), []);

  return (
    <section
      aria-labelledby="bilan-tranche"
      className={`${card} flex flex-col items-center gap-5 px-4 py-10 text-center`}
    >
      <h2
        id="bilan-tranche"
        ref={titleRef}
        tabIndex={-1}
        className="text-3xl font-bold tracking-tight text-ink focus:outline-none"
      >
        ✅ Tranche {segment} / {segmentTotal} terminée
      </h2>
      <div className="flex w-full max-w-md items-center gap-3 tabular-nums">
        <ProgressBar value={answered} max={total} label="Questions répondues" className="flex-1" />
        <span className="text-sm text-ink-soft">
          {answered} / {total}
        </span>
      </div>
      {stat && (
        <p className="text-lg text-ink">
          Cette tranche : {stat.correct} / {stat.total} bonnes réponses
        </p>
      )}
      <p className="text-ink-soft">Tu peux faire une pause de 10 minutes maximum.</p>
      <div className="flex w-full flex-wrap justify-center gap-3 max-sm:flex-col">
        <button type="button" className={button('secondary')} onClick={onPause}>
          Prendre une pause
        </button>
        <button type="button" className={button('primary')} onClick={onContinue}>
          Continuer
        </button>
      </div>
    </section>
  );
}
