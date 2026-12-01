/** État de chargement (écran 9). */
export default function Loader({ label = 'Chargement…' }) {
  return (
    <p role="status" className="flex items-center justify-center gap-3 p-6 text-muted">
      <span
        aria-hidden="true"
        className="size-5 animate-spin rounded-full border-3 border-wash border-t-accent motion-reduce:animate-none"
      />
      {label}
    </p>
  );
}
