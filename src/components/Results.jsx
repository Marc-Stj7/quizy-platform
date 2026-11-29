import { useState } from 'react';
import { pick, pickOptions } from '../domain/i18n.js';
import Rich from './Rich.jsx';

const LABELS = { mastered: 'Maîtrisé', lucky: 'Réussi par chance', confused: 'Confusion', gap: 'Lacune' };

export default function Results({ result, onHome, onRetry }) {
  const [filter, setFilter] = useState('weak');
  const { score, rows, groups, title, endedBy, warnings } = result;
  const weak = rows.filter((r) => !r.correct || r.dk);
  const shown = filter === 'weak' ? weak : rows;
  const lowGroups = Object.entries(groups).filter(([, g]) => g.percent < score.threshold).map(([k]) => k);

  return (
    <>
      <div className="verdict">
        <div className="score">{score.percent}<small> %</small></div>
        <div>
          <span className={`pill ${score.passed ? 'ok' : 'bad'}`}>{score.passed ? 'Réussi' : 'Non réussi'}</span>
          <p>
            {score.correct} bonnes réponses sur {score.total} · {title} · seuil {score.threshold} %{endedBy === 'timeout' ? ' · temps écoulé' : ''}.{' '}
            {lowGroups.length ? `À retravailler : ${lowGroups.join(', ')}.` : 'Aucun groupe sous le seuil.'}
          </p>
        </div>
      </div>
      {warnings?.length > 0 && <p className="warnbox">Banque incomplète pour ce blueprint : examen réduit à {score.total} questions.</p>}

      <div className="mastery" aria-label="Matrice de maîtrise">
        {Object.entries(LABELS).map(([k, l]) => <div key={k}><b>{score.mastery[k]}</b><span>{l}</span></div>)}
      </div>

      <div className="toolbar">
        <div className="grp">
          <button className="btn primary" onClick={onHome}>Accueil</button>
          {weak.length > 0 && <button className="btn" onClick={() => onRetry(weak.map((r) => r.q))}>Réviser mes erreurs et incertitudes ({weak.length})</button>}
        </div>
        <label className="switch">
          <input type="checkbox" id="only-weak" checked={filter === 'weak'} onChange={(e) => setFilter(e.target.checked ? 'weak' : 'all')} />
          Erreurs et « Je n'en savais rien » seulement
        </label>
      </div>

      <h2 style={{ marginTop: '28px' }}>Correction</h2>
      <div className="review">
        {shown.length ? shown.map((r) => {
          const lang = r.lang;
          const opts = pickOptions(r.q, lang);
          return (
            <article key={r.q.id} className={`rv${r.correct ? ' ok' : ''}`}>
              <span className="tag">{r.group} · {LABELS[r.mastery]}</span>
              <p className="q"><Rich t={pick(r.q, 'question', lang).text} /></p>
              <dl>
                <dt>Votre réponse</dt>
                <dd>{r.userIndex == null ? <em>Sans réponse</em> : <Rich t={opts[r.userIndex]} />}{r.dk ? ' · Je n\'en savais rien' : ''}</dd>
                {!r.correct && <><dt>Bonne réponse</dt><dd><Rich t={opts[r.q.correct_answer_index]} /></dd></>}
              </dl>
              {pick(r.q, 'explanation', lang).text && <p className="e"><Rich t={pick(r.q, 'explanation', lang).text} /></p>}
            </article>
          );
        }) : <p className="empty">Rien à revoir : toutes les réponses sont justes et sûres.</p>}
      </div>
    </>
  );
}
