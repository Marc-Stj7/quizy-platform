import { useState } from 'react';
import { coverage, effectiveSimuSettings, paceSeconds, proratedMinutes } from '../domain/exams.js';

const name = (o) => o?.name_fr ?? o?.name_en ?? o?.code;
const COUNTS = ['10', '20', '40', 'all'];

/** Fiche d'examen (RG-68). */
function ExamCard({ exam, bank }) {
  const cov = coverage(exam, bank);
  const pace = paceSeconds(exam);
  const short = cov.rows.filter((r) => r.available < r.required);
  return (
    <section className="examcard" aria-labelledby={`ex-${exam.code}`}>
      <span className="tag">{exam.provider} · {exam.official_code} · {exam.version}</span>
      <h2 id={`ex-${exam.code}`}>{name(exam)}</h2>
      <dl className="facts" style={{ margin: '12px 0 0' }}>
        <div><dt>Examen réel</dt><dd>{exam.question_count} questions</dd></div>
        <div><dt>Durée</dt><dd>{exam.duration_minutes} min</dd></div>
        <div><dt>Seuil</dt><dd>{exam.pass_threshold_percent} %</dd></div>
        <div><dt>Allure</dt><dd>≈ {Math.floor(pace / 60)} min {String(pace % 60).padStart(2, '0')} / question</dd></div>
        <div><dt>Banque</dt><dd>{cov.available} questions</dd></div>
      </dl>
      <p className="note">
        Langue : {exam.languages.join(', ').toUpperCase()} · retour arrière {exam.allow_back_navigation ? 'autorisé' : 'interdit'} ·
        « À revoir » {exam.allow_flagging ? 'autorisé' : 'interdit'} · pauses {exam.breaks_allowed ? 'autorisées' : 'interdites'}.
        {short.length > 0 && ` La banque ne couvre pas entièrement ${short.length} groupe(s) du blueprint : un examen blanc complet sera réduit (RG-63).`}
      </p>
      {exam.note_fr && <p className="note">{exam.note_fr}</p>}
    </section>
  );
}

export default function Home({ work, bank, exams, simus, onStartSimu, onStartTraining }) {
  const sections = work.sections ?? [];
  const questions = bank[work.code] ?? [];
  const countBySection = questions.reduce((c, q) => ((c[q.section_code] = (c[q.section_code] ?? 0) + 1), c), {});
  const [picked, setPicked] = useState(sections.map((s) => s.code));
  const [count, setCount] = useState('20');
  const pool = questions.filter((q) => picked.includes(q.section_code)).length;
  const toggle = (code) => setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]));

  return (
    <>
      <h1>Préparez l'examen, groupe par groupe</h1>
      <p className="lede">
        {questions.length} questions à choix unique sur {sections.length} sections de l'œuvre « {name(work)} ». Les examens blancs
        respectent le blueprint de l'examen réel ; l'entraînement libre corrige chaque réponse.
      </p>

      {exams.map((exam) => (
        <div key={exam.code}>
          <ExamCard exam={exam} bank={bank} />
          <h2>Examens blancs</h2>
          <div className="simus">
            {simus.filter((s) => s.exam_code === exam.code).map((s) => {
              const st = effectiveSimuSettings(exam, s);
              const n = Math.min(s.question_count ?? exam.question_count, coverage(exam, bank).available);
              return (
                <div className="simu" key={s.code}>
                  <div>
                    <strong>{name(s)}</strong>
                    <span>
                      {s.mode === 'strict' ? 'Strict' : 'Entraînement'} · {n} questions · {s.duration_minutes ?? proratedMinutes(exam, n)} min ·
                      correction {st.feedbackMode === 'end' ? 'à la fin' : 'immédiate'}
                    </span>
                  </div>
                  <button className="btn primary" onClick={() => onStartSimu(exam, s)}>Lancer</button>
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <h2>Entraînement libre</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (pool) onStartTraining({ sections: picked, count }); }}>
        <fieldset>
          <div className="legendrow">
            <legend>Sections ({picked.length}/{sections.length} · {pool} questions)</legend>
            <span className="grp">
              <button type="button" className="linkbtn" onClick={() => setPicked(sections.map((s) => s.code))}>Tout sélectionner</button>
              <button type="button" className="linkbtn" onClick={() => setPicked([])}>Aucune</button>
            </span>
          </div>
          <div className="modpick">
            {sections.map((s) => (
              <button type="button" key={s.code} className="mp" aria-pressed={picked.includes(s.code)} onClick={() => toggle(s.code)}>
                <span className="id">{s.code}</span><span>{name(s)}</span><span className="n">{countBySection[s.code] ?? 0}</span>
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Nombre de questions</legend>
          <div className="seg">
            {COUNTS.map((v) => (
              <label key={v} className={count === v ? 'on' : ''}>
                <input type="radio" name="count" id={`count-${v}`} checked={count === v} onChange={() => setCount(v)} />
                {v === 'all' ? 'Toutes' : v}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="startrow">
          <button className="btn primary" type="submit" disabled={!pool}>Commencer l'entraînement</button>
          <span className="hint">{pool ? 'Correction et explication après chaque réponse, sans chrono.' : 'Sélectionnez au moins une section.'}</span>
        </div>
      </form>
    </>
  );
}
