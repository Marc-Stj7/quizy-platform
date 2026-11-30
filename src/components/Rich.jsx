// Affiche un texte où seuls les passages entre `accents graves` deviennent du <code>.
// Découpage de chaîne : React échappe chaque morceau, aucun HTML n'est interprété (PB-02).
export default function Rich({ t }) {
  const parts = String(t ?? '').split(/`([^`]+)`/);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <code key={i} className="rounded bg-wash px-1 font-mono text-[0.9em]">
            {p}
          </code>
        ) : (
          p
        ),
      )}
    </>
  );
}
