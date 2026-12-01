import { button } from '../styles/ui.js';

/** Boutons d'export JSON et CSV (UC-10, UC-13). */
export default function ExportButtons({ label, onExport, disabled = false }) {
  return (
    <div role="group" aria-label={label} className="flex flex-wrap gap-2 max-sm:[&>*]:flex-1">
      <button
        type="button"
        className={button('secondary')}
        disabled={disabled}
        onClick={() => onExport('json')}
      >
        {label} (JSON)
      </button>
      <button
        type="button"
        className={button('secondary')}
        disabled={disabled}
        onClick={() => onExport('csv')}
      >
        {label} (CSV)
      </button>
    </div>
  );
}
