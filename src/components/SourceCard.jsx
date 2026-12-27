import { sourceCard } from '../styles/ui.js';

/** Carte cliquable d'une source de questions (écran 1). `wide` : occupe deux colonnes. */
export default function SourceCard({ icon, label, count, selected, onSelect, wide = false }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group cursor-pointer transition-[border-color,box-shadow] duration-200 hover:border-accent hover:shadow-md aria-pressed:border-accent aria-pressed:ring-2 aria-pressed:ring-accent ${sourceCard(wide)}`}
    >
      <span aria-hidden="true" className="text-2xl sm:text-3xl">
        {icon}
      </span>
      <span className="min-w-0 font-bold break-words text-ink">{label}</span>
      <span className="ml-auto text-sm text-muted tabular-nums sm:ml-0">
        {count} question{count > 1 ? 's' : ''}
      </span>
      {selected && (
        <span
          aria-hidden="true"
          className="grid size-6 flex-none place-items-center rounded-full bg-accent-strong text-xs font-bold text-on-accent sm:absolute sm:top-2 sm:right-3"
        >
          ✓
        </span>
      )}
    </button>
  );
}
