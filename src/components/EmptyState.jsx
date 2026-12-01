/** État vide, par exemple « Aucun score pour cette catégorie. » (écran 9). */
export default function EmptyState({ message, children }) {
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-line bg-wash px-4 py-10 text-center text-ink-soft">
      <p>{message}</p>
      {children}
    </div>
  );
}
