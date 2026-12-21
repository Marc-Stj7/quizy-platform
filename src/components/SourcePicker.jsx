import { CATEGORIES, DEFAULT_PASS_THRESHOLD, categoryLabel } from '../domain/constants.js';
import { sectionTitle, stack } from '../styles/ui.js';
import ErrorMessage from './ErrorMessage.jsx';
import SourceCard from './SourceCard.jsx';
import SourceCardPlaceholder from './SourceCardPlaceholder.jsx';

/** Sources dans l'ordre de CATEGORIES, puis les catégories inconnues. */
function sortSources(sources) {
  const order = Object.keys(CATEGORIES);
  const rank = ({ category }) => {
    const i = order.indexOf(category);
    return i < 0 ? order.length : i;
  };
  return [...sources].sort((a, b) => rank(a) - rank(b));
}

/**
 * Étape 1 « Source » (UC-01) : une carte par catégorie, « Toutes les catégories »,
 * puis la zone d'import, passée en `children`. Les nombres viennent de la taxonomie.
 */
export default function SourcePicker({ sources, loading, source, onSelect, onReload, children }) {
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
      {!loading && sources.length === 0 && (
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
        {sortSources(sources).map(({ category, count }) => (
          <SourceCard
            key={category}
            icon={CATEGORIES[category]?.icon ?? '📁'}
            label={categoryLabel(category)}
            count={count}
            selected={isSelected(category)}
            onSelect={() => select(category)}
          />
        ))}
        {sources.length > 0 && (
          <SourceCard
            wide
            icon="📚"
            label="Toutes les catégories"
            count={sources.reduce((sum, s) => sum + s.count, 0)}
            selected={isSelected(null)}
            onSelect={() => select(null)}
          />
        )}
        {children}
      </div>
    </section>
  );
}
