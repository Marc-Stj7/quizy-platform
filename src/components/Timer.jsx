import { formatClock } from '../domain/time.js';

/**
 * Minuteur de question (GUIDE A4) : orange à 10 s, rouge à 5 s.
 * `seconds === null` : chronométrage désactivé, aucun compte à rebours.
 */
export default function Timer({ seconds }) {
  if (seconds === null) {
    return <span className="text-sm whitespace-nowrap text-muted">⏱ sans limite</span>;
  }
  let tone = 'border-line text-ink';
  if (seconds <= 5) tone = 'border-error text-error';
  else if (seconds <= 10) tone = 'border-warning text-warning';
  return (
    <span
      role="timer"
      aria-label={`Temps restant : ${seconds} seconde${seconds > 1 ? 's' : ''}`}
      className={`rounded-full border-2 bg-raised px-3 py-1 font-mono text-base font-bold whitespace-nowrap tabular-nums transition-colors duration-200 ${tone}`}
    >
      <span aria-hidden="true">⏱ {formatClock(seconds)}</span>
    </span>
  );
}
