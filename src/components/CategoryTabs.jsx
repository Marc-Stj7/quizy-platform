import { useRef } from 'react';

/**
 * Onglets des catégories de la page Scores (UC-08).
 * Flèches gauche / droite, Début et Fin pour passer d'un onglet à l'autre au clavier.
 */
export default function CategoryTabs({ tabs, selected, onSelect, panelId }) {
  const refs = useRef([]);

  const onKeyDown = (event, index) => {
    const last = tabs.length - 1;
    const moves = {
      ArrowRight: index === last ? 0 : index + 1,
      ArrowLeft: index === 0 ? last : index - 1,
      Home: 0,
      End: last,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = moves[event.key];
    onSelect(tabs[next].value);
    refs.current[next]?.focus();
  };

  return (
    <div
      role="tablist"
      aria-label="Catégories"
      className="flex gap-1 overflow-x-auto rounded-2xl border border-line bg-wash p-1"
    >
      {tabs.map((tab, index) => {
        const active = tab.value === selected;
        return (
          <button
            key={tab.value}
            ref={(el) => {
              refs.current[index] = el;
            }}
            type="button"
            role="tab"
            id={`onglet-${tab.value}`}
            aria-selected={active}
            aria-controls={panelId}
            tabIndex={active ? 0 : -1}
            onClick={() => onSelect(tab.value)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className="min-h-11 flex-none cursor-pointer rounded-xl px-4 text-sm font-medium whitespace-nowrap text-ink-soft transition-colors duration-200 hover:text-ink aria-selected:bg-raised aria-selected:font-bold aria-selected:text-accent-strong aria-selected:shadow-sm"
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
