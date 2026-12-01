/** Interrupteur activé / désactivé (réglage « Chronométrage »). */
export default function Toggle({ id, label, checked, onChange, onText, offText }) {
  return (
    <div className="grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1 sm:grid-cols-[9rem_auto_1fr]">
      <span id={`${id}-label`} className="text-sm font-semibold text-ink">
        {label}
      </span>
      <button
        type="button"
        id={id}
        role="switch"
        aria-checked={checked}
        aria-labelledby={`${id}-label ${id}-state`}
        onClick={() => onChange(!checked)}
        className="group relative my-2 h-8 w-14 cursor-pointer rounded-full border border-line bg-wash transition-colors duration-200 aria-checked:border-accent-strong aria-checked:bg-accent-strong"
      >
        <span
          aria-hidden="true"
          className="absolute top-1 left-1 size-6 rounded-full bg-raised shadow transition-transform duration-200 group-aria-checked:translate-x-6"
        />
      </button>
      <span id={`${id}-state`} className="col-span-2 text-sm text-ink-soft sm:col-span-1">
        {checked ? onText : offText}
      </span>
    </div>
  );
}
