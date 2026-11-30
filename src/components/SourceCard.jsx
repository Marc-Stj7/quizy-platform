/** Carte cliquable d'une source de questions (écran 1). `wide` : occupe deux colonnes. */
export default function SourceCard({ icon, label, count, selected, onSelect, wide = false }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`group relative flex min-h-12 min-w-0 cursor-pointer items-center gap-3 rounded-2xl border border-line bg-raised p-4 text-left shadow-sm transition-[border-color,box-shadow] duration-200 hover:border-accent hover:shadow-md aria-pressed:border-accent aria-pressed:ring-2 aria-pressed:ring-accent sm:min-h-32 sm:flex-col sm:justify-center sm:text-center ${wide ? 'sm:col-span-2' : ''}`}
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
          className="absolute top-2 right-3 grid size-6 place-items-center rounded-full bg-accent-strong text-xs font-bold text-on-accent"
        >
          ✓
        </span>
      )}
    </button>
  );
}
