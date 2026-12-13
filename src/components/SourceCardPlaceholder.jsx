import { sourceCard } from '../styles/ui.js';

/**
 * Place d'une carte de source pendant le chargement de la banque : mêmes dimensions que SourceCard,
 * pour que la page ne bouge pas à l'arrivée des questions. Le chargement est annoncé par SourcePicker.
 */
export default function SourceCardPlaceholder({ icon, label, wide = false }) {
  return (
    <div data-testid="carte-en-attente" aria-hidden="true" className={sourceCard(wide)}>
      <span className="animate-pulse text-2xl motion-reduce:animate-none sm:text-3xl">{icon}</span>
      <span className="min-w-0 font-bold break-words text-ink">{label}</span>
      <span className="ml-auto text-sm text-muted sm:ml-0">Chargement…</span>
    </div>
  );
}
