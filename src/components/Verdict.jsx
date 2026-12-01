/** Verdict de la partie (RG-13) : « 🎉 Réussi » ou « Non réussi », avec le seuil appliqué. */
export default function Verdict({ passed, passThreshold }) {
  return (
    <p className="flex flex-wrap items-baseline justify-center gap-x-2 text-center text-ink-soft">
      <strong
        className={`text-4xl font-bold tracking-tight uppercase ${passed ? 'text-success' : 'text-error'}`}
      >
        {passed ? '🎉 Réussi' : 'Non réussi'}
      </strong>
      <span>· seuil de réussite : {passThreshold}&nbsp;%</span>
    </p>
  );
}
