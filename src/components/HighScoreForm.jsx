import { useState } from 'react';
import { Link } from 'react-router-dom';
import { button, card } from '../styles/ui.js';

/**
 * Formulaire de meilleur score (UC-07). `onSave(pseudo)` renvoie `{ ok, error }`
 * (voir storageService.saveHighScore).
 */
export default function HighScoreForm({ onSave }) {
  const [pseudo, setPseudo] = useState('');
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  if (saved) {
    return (
      <p role="status" className={`${card} font-semibold text-success`}>
        ✅ Score enregistré.{' '}
        <Link to="/scores" className="text-accent-strong underline underline-offset-4">
          Voir les meilleurs scores
        </Link>
      </p>
    );
  }

  const submit = (event) => {
    event.preventDefault();
    const outcome = onSave(pseudo);
    if (outcome.ok) setSaved(true);
    else setError(outcome.error);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      className={`${card} flex flex-wrap items-center gap-3 border-accent/40 bg-accent-soft/20`}
    >
      <p className="font-bold text-ink">🏆 Nouveau meilleur score !</p>
      <label htmlFor="pseudo" className="text-sm font-semibold text-ink">
        Pseudo
      </label>
      <input
        id="pseudo"
        name="pseudo"
        value={pseudo}
        maxLength={20}
        autoComplete="nickname"
        spellCheck={false}
        placeholder="Ex. : Léa-2…"
        aria-invalid={Boolean(error)}
        aria-describedby="pseudo-aide"
        onChange={(event) => {
          setPseudo(event.target.value);
          setError('');
        }}
        className="min-h-12 min-w-40 flex-1 rounded-lg border border-line bg-surface px-3 text-ink placeholder:text-muted aria-invalid:border-error"
      />
      <button type="submit" className={button('secondary')}>
        Enregistrer
      </button>
      <p
        id="pseudo-aide"
        role={error ? 'alert' : undefined}
        className={`basis-full text-sm ${error ? 'font-semibold text-error' : 'text-muted'}`}
      >
        {error || '3 à 20 caractères : lettres, chiffres, tirets ou espaces.'}
      </p>
    </form>
  );
}
