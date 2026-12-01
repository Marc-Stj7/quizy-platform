/**
 * Groupe de boutons radio (choix unique), utilisé pour les réglages.
 * Le libellé et la case forment une seule zone cliquable ; `isDisabled(value)` désactive une option.
 * `layout` : 'form' (légende dans une colonne de 9 rem, pour les réglages) ou 'inline'.
 */
const LAYOUTS = { form: 'sm:grid-cols-[9rem_1fr]', inline: 'grid-cols-[auto_1fr]' };

export default function ChoiceGroup({
  name,
  legend,
  options,
  value,
  onChange,
  isDisabled,
  layout = 'form',
}) {
  return (
    <fieldset className={`grid items-center gap-x-4 gap-y-2 ${LAYOUTS[layout]}`}>
      <legend className="float-left mb-1 text-sm font-semibold text-ink sm:mb-0">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const id = `${name}-${String(option.value)}`;
          return (
            <span key={id}>
              <input
                type="radio"
                id={id}
                name={name}
                className="peer sr-only"
                checked={option.value === value}
                disabled={isDisabled?.(option.value) ?? false}
                onChange={() => onChange(option.value)}
              />
              <label
                htmlFor={id}
                className="inline-flex min-h-12 cursor-pointer items-center rounded-lg border border-line bg-raised px-4 text-ink-soft transition-colors duration-200 select-none hover:border-accent hover:text-ink peer-checked:border-accent peer-checked:bg-accent-soft/40 peer-checked:font-semibold peer-checked:text-ink peer-checked:before:mr-1.5 peer-checked:before:content-['✓'] peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent peer-disabled:cursor-not-allowed peer-disabled:opacity-45 peer-disabled:hover:border-line"
              >
                {option.label}
              </label>
            </span>
          );
        })}
      </div>
    </fieldset>
  );
}
