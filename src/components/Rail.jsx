import { readiness, READINESS_LABELS } from '../domain/exams.js';

export default function Rail({ screen, sess, result, history, exams, go, clearHistory }) {
  if (screen === 'quiz' && sess) {
    const immediate = sess.settings.feedbackMode === 'immediate';
    return (
      <aside className="rail">
        <h3>Questions</h3>
        <div className="grid">
          {sess.items.map((it, k) => {
            const a = sess.answers[k];
            let c = '';
            if (a.pos != null) c = immediate ? (a.locked ? (it.order[a.pos] === it.q.correct_answer_index ? 'ok' : 'bad') : '') : 'done';
            if (a.flag) c += ' flagged';
            if (k === sess.cur) c += ' cur';
            const can = sess.settings.allowBackNavigation || k >= sess.cur;
            return <button key={k} className={c} disabled={!can} onClick={() => go(k)} aria-label={`Question ${k + 1}`}>{k + 1}</button>;
          })}
        </div>
        <div className="legend"><span>À faire</span><span className="d">{immediate ? 'Juste / fausse' : 'Répondue'}</span>{sess.settings.allowFlagging && !immediate && <span className="f">Marquée</span>}</div>
      </aside>
    );
  }
  if (screen === 'results' && result) {
    return (
      <aside className="rail">
        <h3>{result.kind === 'simu' ? 'Par groupe du blueprint' : 'Par section'}</h3>
        <ul className="mods">
          {Object.entries(result.groups).map(([code, g]) => (
            <li key={code}>
              <span className="id">{code}</span><span>{g.correct}/{g.questions}</span><span className="n">{g.percent} %</span>
              <span className="bar"><i className={g.percent >= result.score.threshold ? 'ok' : 'bad'} style={{ width: `${Math.max(g.percent, 3)}%` }} /></span>
            </li>
          ))}
        </ul>
      </aside>
    );
  }
  return (
    <aside className="rail">
      <h3>Vos dernières sessions</h3>
      {history.length ? (
        <>
          <ul className="hist">
            {history.slice(0, 8).map((h) => (
              <li key={h.id}>
                <span>{h.kind === 'simu' ? h.title : 'Entraînement'} · {h.delivered} q</span>
                <span className={`s ${h.passed ? 'ok' : 'bad'}`}>{h.percent} %</span>
                <span className="meta">{new Date(h.date).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
              </li>
            ))}
          </ul>
          {exams.map((e) => {
            const r = readiness(e, history.filter((h) => h.kind === 'simu' && h.examCode === e.code));
            return (
              <p className="readiness" key={e.code}>
                <strong>{e.code} — {READINESS_LABELS[r.status]}</strong>
                {r.mean != null && <> · moyenne {r.mean} %</>}
                <br /><span className="hint">Indication d'entraînement, sans valeur de prédiction officielle (RG-67).</span>
              </p>
            );
          })}
          <button className="linkbtn" onClick={clearHistory}>Effacer l'historique</button>
        </>
      ) : <p>Aucune session pour l'instant. Vos résultats s'afficheront ici, enregistrés sur ce navigateur uniquement.</p>}
    </aside>
  );
}
