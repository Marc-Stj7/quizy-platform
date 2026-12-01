import { formatDateTime, formatDuration } from '../domain/time.js';

/** Horodatage de la partie (RG-30) : début, fin, temps de jeu (pauses exclues), pauses. */
export default function Timeline({ result }) {
  const pauses = result.pauses.length;
  const items = [
    ['🕒 Début', formatDateTime(result.startedAt)],
    ['Fin', formatDateTime(result.finishedAt)],
    ['Temps de jeu', formatDuration(result.playSeconds)],
    ['Pauses', pauses > 0 ? `${pauses} (${formatDuration(result.pauseSeconds)})` : '0'],
  ];
  return (
    <dl className="grid gap-x-6 gap-y-2 rounded-2xl bg-wash p-4 sm:grid-cols-2">
      {items.map(([term, value]) => (
        <div key={term} className="flex gap-2">
          <dt className="text-ink-soft after:content-['_:']">{term}</dt>
          <dd className="font-medium text-ink tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
