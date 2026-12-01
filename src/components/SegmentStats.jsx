import ProgressBar from './ProgressBar.jsx';

/** Bilan par tranche sur la page de résultats (affiché s'il y a plusieurs tranches). */
export default function SegmentStats({ segments }) {
  if (segments.length < 2) return null;
  return (
    <ul aria-label="Bilan par tranche" className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {segments.map((s) => (
        <li key={s.segment} className="grid grid-cols-[9rem_1fr] items-center gap-3 tabular-nums">
          <span className="text-sm text-ink-soft">
            Tranche {s.segment} : {s.correct} / {s.total}
          </span>
          <ProgressBar
            value={s.correct}
            max={s.total}
            tone="success"
            label={`Tranche ${s.segment} : ${s.correct} bonnes réponses sur ${s.total}`}
          />
        </li>
      ))}
    </ul>
  );
}
