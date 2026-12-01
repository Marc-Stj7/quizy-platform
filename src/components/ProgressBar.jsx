/** Couleurs du rail et du remplissage ; `inverse` sert sur un fond dégradé de marque. */
const TONES = {
  primary: { track: 'bg-wash', fill: 'bg-accent' },
  success: { track: 'bg-wash', fill: 'bg-success' },
  inverse: { track: 'bg-white/20', fill: 'bg-brand-teal-bright' },
};

/** Barre de progression fine (`value` sur `max`). */
export default function ProgressBar({ value, max, label, tone = 'primary', className = '' }) {
  const percent = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  const { track, fill } = TONES[tone];
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      className={`h-2 w-full overflow-hidden rounded-full ${track} ${className}`}
    >
      <div
        className={`h-full rounded-full transition-[width] duration-200 ${fill}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}
