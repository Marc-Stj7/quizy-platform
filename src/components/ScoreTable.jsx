import { settingLabel } from '../domain/constants.js';
import { formatDate } from '../domain/time.js';

const MEDALS = ['🥇', '🥈', '🥉'];

/** Classement d'une catégorie (écran 8) : rang, pseudo, score, %, difficulté, date. */
export default function ScoreTable({ entries, caption }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-line bg-raised shadow-sm">
      <table className="w-full border-collapse text-left tabular-nums">
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-wash text-xs tracking-wider text-muted uppercase">
          <tr>
            {['Rang', 'Pseudo', 'Score', '%', 'Difficulté', 'Date'].map((heading) => (
              <th key={heading} scope="col" className="px-4 py-3 font-semibold whitespace-nowrap">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, i) => (
            <tr
              key={`${entry.pseudo}-${entry.date}`}
              className="border-t border-line transition-colors duration-200 hover:bg-wash"
            >
              <td className="px-4 py-3 whitespace-nowrap text-ink">
                <span aria-hidden="true">{MEDALS[i] ?? ''} </span>
                {i + 1}
              </td>
              <td className="max-w-48 truncate px-4 py-3 font-semibold text-ink">{entry.pseudo}</td>
              <td className="px-4 py-3 text-ink">{entry.score}</td>
              <td className="px-4 py-3 text-ink-soft">{entry.percentage}&nbsp;%</td>
              <td className="px-4 py-3 text-ink-soft">
                {settingLabel('difficulty', entry.difficulty)}
              </td>
              <td className="px-4 py-3 whitespace-nowrap text-ink-soft">
                {formatDate(entry.date)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
