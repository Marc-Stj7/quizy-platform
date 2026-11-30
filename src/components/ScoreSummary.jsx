/** Score final (UC-05) : points, bonnes réponses, pourcentage et message (RG-09). */
export default function ScoreSummary({ result }) {
  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-1 rounded-3xl border border-line bg-raised p-6 text-center shadow-sm tabular-nums">
      <p className="text-gradient-brand text-hero font-bold">
        {result.score} / {result.maxScore} points
      </p>
      <p className="text-ink-soft">
        {result.correctCount} / {result.total} bonnes réponses · {result.percentage}&nbsp;%
      </p>
      <p className="mt-1 rounded-full bg-accent-soft/50 px-4 py-1 font-semibold text-accent-strong">
        {result.message}
      </p>
    </div>
  );
}
