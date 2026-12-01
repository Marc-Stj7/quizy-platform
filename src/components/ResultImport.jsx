import { useRef, useState } from 'react';
import { importResultFile } from '../services/importService.js';
import { button } from '../styles/ui.js';

/** Bouton « Consulter un résultat exporté » (UC-14) : seuls les fichiers .json sont acceptés. */
export default function ResultImport({ onLoaded }) {
  const inputRef = useRef(null);
  const [errors, setErrors] = useState([]);

  const onChange = async (event) => {
    const file = event.target.files[0];
    event.target.value = '';
    if (!file) return;
    const outcome = await importResultFile(file);
    if (outcome.ok) {
      setErrors([]);
      onLoaded(outcome.result);
    } else {
      setErrors(outcome.errors);
    }
  };

  return (
    <div className="flex flex-col items-start gap-2">
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        className="sr-only"
        tabIndex={-1}
        aria-label="Fichier de résultats"
        onChange={onChange}
      />
      <button
        type="button"
        className={button('secondary')}
        onClick={() => inputRef.current?.click()}
      >
        <span aria-hidden="true">📥</span> Consulter un résultat exporté (.json)
      </button>
      {errors.length > 0 && (
        <div
          role="alert"
          className="rounded-xl border-2 border-error/60 bg-error/5 p-3 text-sm text-ink"
        >
          <p className="font-semibold">Impossible d&apos;ouvrir ce fichier de résultats :</p>
          <ul className="mt-2 list-disc pl-6">
            {errors.map((message) => (
              <li key={message} className="break-words">
                {message}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
