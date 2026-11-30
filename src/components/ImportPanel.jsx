import { useRef, useState } from 'react';
import { importQuestionsFile } from '../services/importService.js';
import { button } from '../styles/ui.js';

const plural = (n, word) => `${n} ${word}${n > 1 ? 's' : ''}`;

/**
 * Import d'un fichier de questions par bouton ou par glisser-déposer (UC-12).
 * Affiche le quiz importé, ou la liste des erreurs si le fichier est refusé.
 */
export default function ImportPanel({ imported, selected, onImported, onSelect, onRemove }) {
  const inputRef = useRef(null);
  const [failure, setFailure] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleFile = async (file) => {
    if (!file) return;
    setBusy(true);
    const outcome = await importQuestionsFile(file);
    setBusy(false);
    if (outcome.ok) {
      setFailure(null);
      onImported(outcome.quiz, file.name);
    } else {
      setFailure({ fileName: file.name, errors: outcome.errors, count: outcome.errorCount });
    }
  };

  const onDrop = (event) => {
    event.preventDefault();
    setDragging(false);
    handleFile(event.dataTransfer.files[0]);
  };

  const openPicker = () => inputRef.current?.click();

  let border = 'border-2 border-dashed border-line';
  if (selected) border = 'border-2 border-accent ring-2 ring-accent';
  else if (dragging) border = 'border-2 border-dashed border-accent bg-accent-soft/30';

  return (
    <div
      data-testid="import-zone"
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={onDrop}
      className={`flex min-w-0 flex-col justify-center gap-3 rounded-2xl bg-raised p-4 transition-colors duration-200 sm:col-span-2 ${border}`}
    >
      <input
        ref={inputRef}
        type="file"
        accept=".json,.csv,application/json,text/csv"
        className="sr-only"
        tabIndex={-1}
        aria-label="Fichier de questions"
        onChange={(event) => {
          handleFile(event.target.files[0]);
          event.target.value = '';
        }}
      />

      {imported && !failure ? (
        <div className="flex flex-col items-start gap-2">
          <button
            type="button"
            aria-pressed={selected}
            onClick={onSelect}
            className="min-h-12 cursor-pointer rounded-lg text-left text-lg font-bold break-words text-ink hover:text-accent-strong"
          >
            <span aria-hidden="true">📥 </span>
            {imported.title}
            {selected && <span aria-hidden="true"> ✓</span>}
          </button>
          <p className="text-success">
            ✅ {plural(imported.questions.length, 'question')} valide
            {imported.questions.length > 1 ? 's' : ''} · Seuil de réussite :{' '}
            {imported.passThreshold}&nbsp;%
          </p>
          <button type="button" className={button('ghost')} onClick={onRemove}>
            retirer ✕
          </button>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-2 text-center">
          <button
            type="button"
            className={button('secondary')}
            onClick={openPicker}
            disabled={busy}
          >
            <span aria-hidden="true">📥</span> Importer un fichier (.json .csv)
          </button>
          <p className="text-sm text-muted">{busy ? 'Lecture du fichier…' : 'ou dépose-le ici'}</p>
        </div>
      )}

      {failure && (
        <div
          role="alert"
          className="flex flex-col gap-2 rounded-xl border-2 border-error/60 bg-error/5 p-3 text-ink"
        >
          <p className="font-semibold break-words">
            <span aria-hidden="true">⚠️ </span>
            Import refusé : {plural(failure.count, 'erreur')} dans « {failure.fileName} »
            {failure.count > failure.errors.length &&
              ` (les ${failure.errors.length} premières sont affichées)`}
          </p>
          <ul className="list-disc pl-6 text-sm">
            {failure.errors.map((message) => (
              <li key={message} className="break-words">
                {message}
              </li>
            ))}
          </ul>
          <button type="button" className={button('secondary', 'self-start')} onClick={openPicker}>
            choisir un autre fichier
          </button>
        </div>
      )}
    </div>
  );
}
