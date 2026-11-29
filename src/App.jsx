import { useCallback, useEffect, useRef, useState } from 'react';
import { loadBank, loadTaxonomy } from './services/bankService.js';
import { loadHistory, saveHistory } from './services/storageService.js';
import { drawSimuExam } from './domain/exams.js';
import { mulberry32, newSeed, shuffle } from './domain/random.js';
import { groupStats, mastery, scoreSession } from './domain/scoring.js';
import { pick } from './domain/i18n.js';
import { PASS_THRESHOLD_DEFAULT } from './domain/constants.js';
import Home from './components/Home.jsx';
import Quiz from './components/Quiz.jsx';
import Results from './components/Results.jsx';
import Rail from './components/Rail.jsx';

const mmss = (s) => {
  s = Math.max(0, Math.round(s));
  const p = (n) => String(n).padStart(2, '0');
  const h = Math.floor(s / 3600);
  return `${h ? `${h} h ` : ''}${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}`;
};

const TRAINING_SETTINGS = {
  mode: 'training', feedbackMode: 'immediate', allowBackNavigation: true, allowFlagging: false,
  allowLanguageSwitch: true, keywordHints: 'after-answer', segmentSize: 0,
};

const blankAnswers = (n) => Array.from({ length: n }, () => ({ pos: null, dk: false, flag: false, locked: false }));

export default function App() {
  const [data, setData] = useState({ status: 'loading' });
  const [screen, setScreen] = useState('home');
  const [sess, setSess] = useState(null);
  const [confirm, setConfirm] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(() => loadHistory());
  const [now, setNow] = useState(Date.now());
  const sessRef = useRef(sess);
  sessRef.current = sess;

  useEffect(() => {
    (async () => {
      try {
        const taxonomy = await loadTaxonomy();
        const work = taxonomy.works[0];
        const questions = await loadBank(taxonomy, work.code);
        const exams = (taxonomy.exams ?? []).filter((e) => e.source_works.includes(work.code));
        setData({ status: 'ready', taxonomy, work, bank: { [work.code]: questions }, exams, simus: taxonomy.simu_exams ?? [] });
      } catch (e) {
        setData({ status: 'error', message: e.message });
      }
    })();
  }, []);

  const begin = (s) => { setSess(s); setConfirm(false); setScreen('quiz'); window.scrollTo(0, 0); };

  const startSimu = (exam, simu) => {
    const draw = drawSimuExam({ exam, simu, banks: data.bank, seed: newSeed() });
    begin({
      kind: 'simu', title: simu.name_fr ?? simu.code, examCode: exam.code, simuCode: simu.code, seed: draw.seed,
      settings: draw.settings, warnings: draw.coverageWarnings, startedAt: Date.now(),
      deadline: Date.now() + draw.durationMinutes * 60_000,
      items: draw.items.map((it) => ({ q: it.question, order: it.displayedOrder, group: it.groupCode })),
      answers: blankAnswers(draw.items.length), cur: 0, sel: null,
    });
  };

  const startTraining = ({ sections, count, questions }) => {
    const rng = mulberry32(newSeed());
    const pool = questions ?? data.bank[data.work.code].filter((q) => sections.includes(q.section_code));
    const n = count === 'all' || !count ? pool.length : Math.min(Number(count), pool.length);
    const picked = shuffle(pool, rng).slice(0, n);
    begin({
      kind: 'training', title: 'Entraînement libre', startedAt: Date.now(), deadline: null,
      settings: { ...TRAINING_SETTINGS, language: data.work.language_primary ?? 'fr', passThreshold: data.work.pass_threshold_percent ?? PASS_THRESHOLD_DEFAULT },
      items: picked.map((q) => ({ q, order: shuffle([0, 1, 2, 3], rng), group: q.section_code ?? '—' })),
      answers: blankAnswers(n), cur: 0, sel: null,
    });
  };

  const finish = useCallback((endedBy = 'submit') => {
    const s = sessRef.current;
    if (!s) return;
    const rows = s.items.map((it, k) => {
      const a = s.answers[k];
      const answered = a.pos != null;
      const userIndex = answered ? it.order[a.pos] : null;
      const correct = answered && userIndex === it.q.correct_answer_index;
      return { q: it.q, userIndex, answered, correct, dk: a.dk, group: it.group, mastery: mastery({ answered, correct, dontKnow: a.dk }), lang: pick(it.q, 'question', s.settings.language).lang };
    });
    const score = scoreSession(rows.map((r) => ({ answered: r.answered, correct: r.correct, dontKnow: r.dk })), s.settings.passThreshold);
    const groups = groupStats(rows, (r) => r.group);
    setResult({ kind: s.kind, title: s.title, score, rows, groups, endedBy, warnings: s.warnings });
    setHistory((h) => {
      const entry = {
        id: globalThis.crypto?.randomUUID?.() ?? String(Date.now()), date: new Date().toISOString(), kind: s.kind,
        title: s.title, examCode: s.examCode ?? null, delivered: score.total, percent: score.percent, passed: score.passed,
        groups: Object.fromEntries(Object.entries(groups).map(([k, g]) => [k, { questions: g.questions, correct: g.correct }])),
      };
      const nh = [entry, ...h].slice(0, 50);
      saveHistory(nh);
      return nh;
    });
    setSess(null); setConfirm(false); setScreen('results'); window.scrollTo(0, 0);
  }, []);

  // Chrono global des examens blancs (RG-41) : recalculé depuis l'heure réelle.
  const timed = screen === 'quiz' && sess?.deadline;
  useEffect(() => {
    if (!timed) return undefined;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [timed]);
  useEffect(() => { if (timed && now >= sess.deadline) finish('timeout'); }, [timed, now, sess, finish]);

  const update = (fn) => setSess((s) => (s ? fn(s) : s));
  const setAnswer = (s, patch) => ({ ...s, answers: s.answers.map((a, k) => (k === s.cur ? { ...a, ...patch } : a)) });

  // RG-39 : en correction immédiate, choisir ne valide pas ; en correction à la fin, le choix est enregistré.
  const choose = useCallback((p) => update((s) => {
    const a = s.answers[s.cur];
    if (s.settings.feedbackMode === 'immediate') return a.locked ? s : { ...s, sel: p };
    return setAnswer(s, { pos: p });
  }), []);
  const validate = useCallback(() => update((s) => (s.sel == null ? s : { ...setAnswer(s, { pos: s.sel, locked: true }), sel: null })), []);
  const toggleDontKnow = useCallback(() => update((s) => (s.answers[s.cur].locked ? s : setAnswer(s, { dk: !s.answers[s.cur].dk }))), []);
  const toggleFlag = useCallback(() => update((s) => (s.settings.allowFlagging ? setAnswer(s, { flag: !s.answers[s.cur].flag }) : s)), []);
  const go = useCallback((k) => {
    setConfirm(false);
    update((s) => (k < 0 || k >= s.items.length || (k < s.cur && !s.settings.allowBackNavigation) ? s : { ...s, cur: k, sel: null }));
  }, []);
  const next = useCallback(() => {
    const s = sessRef.current;
    if (!s) return;
    const immediate = s.settings.feedbackMode === 'immediate';
    if (immediate && !s.answers[s.cur].locked) { if (s.sel != null) validate(); return; }
    if (s.cur === s.items.length - 1) { if (immediate) finish('submit'); else setConfirm(true); return; }
    go(s.cur + 1);
  }, [finish, go, validate]);

  useEffect(() => {
    if (screen !== 'quiz') return undefined;
    const onKey = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const t = e.target;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA')) return;
      const key = e.key.toLowerCase();
      let p = 'abcd'.indexOf(key);
      if (p < 0) p = '1234'.indexOf(key);
      if (p >= 0) { e.preventDefault(); choose(p); return; }
      if (key === 'u') { e.preventDefault(); toggleDontKnow(); return; }
      if (key === 'f') { e.preventDefault(); toggleFlag(); return; }
      if (e.key === 'ArrowRight' || (e.key === 'Enter' && t?.tagName !== 'BUTTON')) { e.preventDefault(); next(); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); go((sessRef.current?.cur ?? 0) - 1); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [screen, choose, toggleDontKnow, toggleFlag, next, go]);

  const goHome = () => { setSess(null); setConfirm(false); setScreen('home'); window.scrollTo(0, 0); };

  if (data.status === 'loading') return <p className="boot">Chargement des banques…</p>;
  if (data.status === 'error') return <p className="boot err">Erreur : {data.message}</p>;

  const answered = sess ? sess.answers.filter((a) => a.pos != null).length : 0;
  return (
    <>
      <header className="top">
        <button className="brand" onClick={goHome} title="Retour à l'accueil"><b>Quizy</b><span className="tag">React Quiz · socle v2</span></button>
        <div className="hud">
          {screen === 'quiz' && sess ? (
            <>
              <span className="chip">{sess.kind === 'simu' ? `Examen blanc · ${sess.settings.mode === 'strict' ? 'strict' : 'entraînement'}` : 'Entraînement'}</span>
              <span className="chip">{answered}/{sess.items.length} répondues</span>
              {sess.deadline && <span className={`chip${sess.deadline - now < 300_000 ? ' warn' : ''}`} aria-label="Temps restant">⏱ {mmss((sess.deadline - now) / 1000)}</span>}
            </>
          ) : <span className="chip">{data.bank[data.work.code].length} questions</span>}
        </div>
      </header>
      <main>
        <section className="view" aria-live="polite">
          {screen === 'home' && <Home work={data.work} bank={data.bank} exams={data.exams} simus={data.simus} onStartSimu={startSimu} onStartTraining={startTraining} />}
          {screen === 'quiz' && sess && (
            <Quiz sess={sess} choose={choose} validate={validate} toggleDontKnow={toggleDontKnow} toggleFlag={toggleFlag}
              go={go} next={next} confirm={confirm} setConfirm={setConfirm} finish={finish} />
          )}
          {screen === 'results' && result && (
            <Results result={result} onHome={goHome} onRetry={(questions) => startTraining({ questions, count: 'all' })} />
          )}
        </section>
        <Rail screen={screen} sess={sess} result={result} history={history} exams={data.exams} go={go}
          clearHistory={() => { saveHistory([]); setHistory([]); }} />
      </main>
    </>
  );
}
