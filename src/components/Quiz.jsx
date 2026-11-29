import { useEffect, useRef } from 'react';
import { pick, pickOptions } from '../domain/i18n.js';
import Rich from './Rich.jsx';

const LETTERS = 'ABCD';

export default function Quiz({ sess, choose, validate, toggleDontKnow, toggleFlag, go, next, confirm, setConfirm, finish }) {
  const k = sess.cur;
  const item = sess.items[k];
  const a = sess.answers[k];
  const st = sess.settings;
  const immediate = st.feedbackMode === 'immediate';
  const locked = immediate && a.locked;
  const isLast = k === sess.items.length - 1;
  const q = pick(item.q, 'question', st.language);
  const options = pickOptions(item.q, st.language);
  const explanation = pick(item.q, 'explanation', st.language).text;
  const selected = immediate ? (a.locked ? a.pos : sess.sel) : a.pos;
  const good = locked && item.order[a.pos] === item.q.correct_answer_index;
  const unanswered = sess.answers.filter((x) => x.pos == null).length;

  const nextRef = useRef(null);
  useEffect(() => { if (locked && nextRef.current) nextRef.current.focus(); }, [locked, k]);

  return (
    <>
      <div className="progress"><i style={{ width: `${((k + 1) / sess.items.length) * 100}%` }} /></div>
      <div className="qmeta">
        <span className="tag"><b>{item.group}</b> · {sess.title}</span>
        <span className="tag">Question {k + 1} / {sess.items.length} · {q.lang.toUpperCase()}{q.fallback ? ' (traduction indisponible)' : ''}</span>
      </div>
      <p className="qtext"><Rich t={q.text} /></p>

      <ul className="opts" role="radiogroup" aria-label="Propositions">
        {item.order.map((orig, p) => {
          let c = '';
          let mark = '';
          if (locked) {
            if (orig === item.q.correct_answer_index) { c = 'right'; mark = 'Bonne réponse'; }
            else if (p === a.pos) { c = 'wrong'; mark = 'Votre choix'; }
          } else if (p === selected) c = 'sel';
          return (
            <li key={`${k}-${p}`}>
              <button className={`opt ${c}`} role="radio" aria-checked={p === selected} disabled={locked} onClick={() => choose(p)}>
                <span className="l">{LETTERS[p]}</span><span><Rich t={options[orig]} /></span><span className="mark">{mark}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <label className="dk">
        <input type="checkbox" id="dont-know" checked={a.dk} disabled={locked} onChange={toggleDontKnow} />
        Je n'en savais rien <span className="kbd">(U)</span>
      </label>

      {locked && (
        <div className={`explain ${good ? 'ok' : 'bad'}`} aria-live="polite">
          <strong>{good ? 'Correct.' : <>Incorrect. Réponse : <Rich t={options[item.q.correct_answer_index]} /></>}</strong>
          {explanation && <p><Rich t={explanation} /></p>}
        </div>
      )}

      <div className="navrow">
        <div className="grp">
          {st.allowBackNavigation && <button className="btn" disabled={k === 0} onClick={() => go(k - 1)}>← Précédente</button>}
          {st.allowFlagging && !immediate && (
            <button className="flag" aria-pressed={a.flag} onClick={toggleFlag}>{a.flag ? 'Marquée' : 'Marquer pour revoir'}</button>
          )}
        </div>
        {confirm ? (
          <div className="grp">
            <span className="tag">{unanswered ? `${unanswered} sans réponse. ` : ''}Terminer ?</span>
            <button className="btn" onClick={() => setConfirm(false)}>Continuer</button>
            <button className="btn primary" onClick={() => finish('submit')}>Terminer</button>
          </div>
        ) : (
          <div className="grp">
            {!immediate && !isLast && <button className="btn" onClick={() => setConfirm(true)}>Terminer</button>}
            {immediate && !locked ? (
              <button className="btn primary" disabled={sess.sel == null} onClick={validate}>Valider</button>
            ) : (
              <button className="btn primary" ref={nextRef} onClick={next}>{isLast ? 'Voir le résultat' : 'Suivante →'}</button>
            )}
          </div>
        )}
      </div>
      <p className="tag keys">Clavier : A–D ou 1–4 pour choisir · U « Je n'en savais rien »{st.allowFlagging && !immediate ? ' · F à revoir' : ''} · Entrée pour valider ou avancer{st.allowBackNavigation ? ' · ← → pour naviguer' : ''}</p>
    </>
  );
}
