import { CATEGORIES, DEFAULT_PASS_THRESHOLD, categoryLabel } from '../domain/constants.js';
import { sectionTitle, stack } from '../styles/ui.js';
import ErrorMessage from './ErrorMessage.jsx';
import SourceCard from './SourceCard.jsx';
import SourceCardPlaceholder from './SourceCardPlaceholder.jsx';

/** Catégories présentes dans la banque, dans l'ordre de CATEGORIES puis les autres. */
function bankCategories(bank) {
  const present = [...new Set(bank.map((q) => q.category))];
  const known = Object.keys(CATEGORIES).filter((key) => present.includes(key));
  return [...known, ...present.filter((key) => !known.includes(key))];
}

/**
 * Étape 1 « Source » (UC-01) : une carte par catégorie, « Toutes les catégories »,
 * puis la zone d'import, passée en `children`.
 */
export default function SourcePicker({ bank, loading, source, onSelect, onReload, children }) {
  const isSelected = (category) => source?.type === 'banque' && source.category === category;
  const select = (category) =>
    onSelect({
      type: 'banque',
      category,
      title: categoryLabel(category),
      passThreshold: DEFAULT_PASS_THRESHOLD,
    });

  return (
    <section className={stack} aria-labelledby="etape-source">
      <h2 id="etape-source" className={sectionTitle}>
        <span className="text-accent-strong">①</span> Source
      </h2>
      {loading && (
        <p role="status" className="sr-only">
          Chargement des questions…
        </p>
      )}
      {!loading && bank.length === 0 && (
        <ErrorMessage
          message="Impossible de charger les questions. Tu peux réessayer ou importer ton propre fichier."
          actionLabel="Réessayer"
          onAction={onReload}
        />
      )}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {loading &&
          Object.entries(CATEGORIES).map(([key, { icon, label }]) => (
            <SourceCardPlaceholder key={key} icon={icon} label={label} />
          ))}
        {loading && <SourceCardPlaceholder wide icon="📚" label={categoryLabel(null)} />}
        {bankCategories(bank).map((category) => (
          <SourceCard
            key={category}
            icon={CATEGORIES[category]?.icon ?? '📁'}
            label={categoryLabel(category)}
            count={bank.filter((q) => q.category === category).length}
            selected={isSelected(category)}
            onSelect={() => select(category)}
          />
        ))}
        {bank.length > 0 && (
          <SourceCard
            wide
            icon="📚"
            label="Toutes les catégories"
            count={bank.length}
            selected={isSelected(null)}
            onSelect={() => select(null)}
          />
        )}
        {children}
      </div>
    </section>
  );
}
