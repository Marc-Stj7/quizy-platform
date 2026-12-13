// qz simu-exam list|show|run|report (UC-32 à UC-34, RG-62 à RG-67).
import path from 'node:path';
import readline from 'node:readline';
import {
  drawSimuExam,
  effectiveSimuSettings,
  readiness,
  READINESS_LABELS,
} from '../../src/domain/exams.js';
import { newSeed } from '../../src/domain/random.js';
import { pick, pickOptions } from '../../src/domain/i18n.js';
import { MAX_BREAK_MINUTES } from '../../src/domain/constants.js';
import { CliError, writeNewFile } from '../workspace.js';
import { clean, mmss, pad } from '../terminal.js';
import {
  bankHash,
  buildResults,
  readResultsDir,
  resultsFileName,
  sessionSummary,
} from '../results.js';
import { findExam, loadValidWorkspace } from './exam.js';

const LETTERS = ['A', 'B', 'C', 'D'];
const name = (o) => o.name_fr ?? o.name_en ?? o.code;

function findSimu(ws, code) {
  const s = (ws.taxonomy.simu_exams ?? []).find((x) => x.code === code);
  if (!s) throw new CliError(`Examen blanc inconnu : « ${code} ». Liste : qz simu-exam list`, 3);
  return s;
}

export async function simuList({ values, out }) {
  const ws = await loadValidWorkspace(values);
  const list = (ws.taxonomy.simu_exams ?? []).filter(
    (s) => !values.exam || s.exam_code === values.exam,
  );
  if (values.json) {
    out.line(JSON.stringify(list, null, 2));
    return 0;
  }
  if (!list.length) {
    out.line('Aucun examen blanc.');
    return 0;
  }
  for (const s of list)
    out.text(`${pad(s.code, 20)} ${pad(s.mode, 9)} ${name(s)} (examen ${s.exam_code})`);
  return 0;
}

export async function simuShow({ values, out }) {
  if (!values.code)
    throw new CliError('Précisez --code. Exemple : qz simu-exam show --code CEH-BLANC-60', 1);
  const ws = await loadValidWorkspace(values);
  const simu = findSimu(ws, values.code);
  const exam = findExam(ws, simu.exam_code);
  const st = effectiveSimuSettings(exam, simu);
  if (values.json) {
    out.line(JSON.stringify({ simu, effective: st }, null, 2));
    return 0;
  }
  out.text(out.c.bold(`${simu.code} · ${name(simu)} · examen ${exam.code}`));
  out.text(
    `Mode ${simu.mode} · ${simu.question_count ?? exam.question_count} questions · tirage ${st.sampling}${st.preferUnseen ? " (jamais vues d'abord)" : ''}`,
  );
  out.text(
    `Correction ${st.feedbackMode === 'end' ? 'à la fin' : 'immédiate'} · tranches ${st.segmentSize || 'aucune'} · langue ${st.language}${st.allowLanguageSwitch ? ' (bascule libre)' : ' (imposée)'}`,
  );
  out.text(
    `Retour arrière ${st.allowBackNavigation ? 'oui' : 'non'} · « À revoir » ${st.allowFlagging ? 'oui' : 'non'} · seuil ${st.passThreshold} %`,
  );
  return 0;
}

/** Lecture de lignes compatible terminal et entrée redirigée (les lignes sont mises en file d'attente). */
function lineReader(input, output) {
  const rl = readline.createInterface({ input, terminal: false });
  const it = rl[Symbol.asyncIterator]();
  return {
    async ask(prompt) {
      output.write(prompt);
      const { value, done } = await it.next();
      return done ? null : value.trim();
    },
    close: () => rl.close(),
  };
}

function prepare(ws, values) {
  const simu = findSimu(ws, values.code);
  const exam = findExam(ws, simu.exam_code);
  const simuEff = { ...simu };
  if (values.questions != null) {
    if (simu.mode === 'strict')
      throw new CliError(
        "Option --questions interdite en mode strict : les réglages viennent de l'examen blanc (RG-64).",
        1,
      );
    const n = Number(values.questions);
    if (!Number.isInteger(n) || n < 1 || n > 1000)
      throw new CliError('--questions : entier de 1 à 1000 attendu.', 1);
    simuEff.question_count = n;
    simuEff.duration_minutes = null;
  }
  let seed;
  if (values.seed != null) {
    seed = Number(values.seed);
    if (!Number.isInteger(seed) || seed < 0 || seed > 0x7fffffff)
      throw new CliError('--seed : entier de 0 à 2147483647 attendu.', 1);
  } else seed = newSeed();
  return { simu: simuEff, exam, seed };
}

async function seenQuestionIds(dir, examCode) {
  const seen = new Set();
  for (const { data } of await readResultsDir(dir)) {
    if (data.session_metadata?.exam?.exam_code !== examCode) continue;
    for (const it of data.items) if (typeof it.question_id === 'string') seen.add(it.question_id);
  }
  return seen;
}

export async function simuRun({ values, out, io }) {
  if (!values.code)
    throw new CliError('Précisez --code. Exemple : qz simu-exam run --code CEH-BLANC-60', 1);
  const ws = await loadValidWorkspace(values);
  const { simu, exam, seed } = prepare(ws, values);
  const outDir = path.resolve(values.out ?? 'results');
  const seenIds = simu.prefer_unseen ? await seenQuestionIds(outDir, exam.code) : new Set();
  const draw = drawSimuExam({ exam, simu, banks: ws.questionsByWork, seed, seenIds });
  if (draw.delivered === 0)
    throw new CliError(
      'Aucune question disponible pour cet examen : vérifiez la banque et le blueprint.',
      5,
    );
  const hash = bankHash(ws.questionsByWork, exam.source_works);
  const st = draw.settings;

  if (values['dry-run']) {
    const summary = {
      exam: exam.code,
      simu_exam: simu.code,
      seed,
      bank_hash: hash,
      requested: draw.requested,
      delivered: draw.delivered,
      duration_minutes: draw.durationMinutes,
      coverage_warnings: draw.coverageWarnings,
      settings: st,
      groups: Object.fromEntries(
        exam.blueprint.map((g) => [
          g.group_code,
          draw.items.filter((i) => i.groupCode === g.group_code).length,
        ]),
      ),
      questions: draw.items.map((i) => i.question.id),
    };
    if (values.json) out.line(JSON.stringify(summary, null, 2));
    else {
      out.text(`${exam.code} · ${simu.code} · graine ${seed} · banque ${hash}`);
      out.text(
        `${draw.delivered}/${draw.requested} questions · ${draw.durationMinutes} min · répartition : ${Object.entries(
          summary.groups,
        )
          .map(([k, v]) => `${k}=${v}`)
          .join(' ')}`,
      );
      for (const w of draw.coverageWarnings)
        out.line(
          out.c.yellow(
            `⚠ ${w.group_code === '*' ? 'Banque' : `Groupe ${w.group_code}`} : ${w.available} questions disponibles pour ${w.required} requises.`,
          ),
        );
    }
    return 0;
  }

  // ---------------------------------------------------------------- session interactive
  const reader = lineReader(io.stdin, io.stdout);
  const n = draw.items.length;
  const answers = draw.items.map(() => ({
    choicePos: null,
    dontKnow: false,
    flagged: false,
    shownAt: null,
    answeredAt: null,
    language: st.language,
    locked: false,
  }));
  const pauses = [];
  let lang = st.language;
  let languageSwitches = 0;
  const startedAt = Date.now();
  let deadline = startedAt + draw.durationMinutes * 60_000;
  let endedBy = 'submit';

  out.text(
    out.c.bold(
      `${exam.code} · ${name(simu)} · ${n} questions · ${draw.durationMinutes} min · seuil ${st.passThreshold} % · graine ${seed}`,
    ),
  );
  for (const w of draw.coverageWarnings)
    out.line(
      out.c.yellow(
        `⚠ ${w.group_code === '*' ? 'Banque' : `Groupe ${w.group_code}`} : ${w.available} disponibles pour ${w.required} requises (RG-63).`,
      ),
    );
  out.line(
    out.c.dim(
      "Réponse : A-D (ajouter ? = « Je n'en savais rien », ! = « À revoir »), Entrée = passer, < = précédente, l = langue, t = terminer.",
    ),
  );

  let i = 0;
  let stop = false;
  while (!stop && i < n) {
    if (Date.now() >= deadline) {
      endedBy = 'timeout';
      break;
    }
    const it = draw.items[i];
    const a = answers[i];
    a.shownAt ??= Date.now();
    const q = pick(it.question, 'question', lang);
    const opts = pickOptions(it.question, lang);
    const flagged = answers.filter((x) => x.flagged).length;
    const unanswered = answers.filter((x) => x.choicePos == null).length;
    out.line('');
    out.line(
      out.c.dim(
        `Q ${i + 1}/${n} · ${it.groupCode} · ⚑ ${flagged} · ○ ${unanswered} sans réponse · ⏱ ${mmss((deadline - Date.now()) / 1000)} · ${q.lang.toUpperCase()}${q.fallback ? ' (traduction indisponible)' : ''}`,
      ),
    );
    out.text(q.text);
    it.displayedOrder.forEach((orig, pos) =>
      out.text(`  ${a.choicePos === pos ? '›' : ' '} [${LETTERS[pos]}] ${opts[orig]}`),
    );
    out.line(
      out.c.dim(
        `  [${a.dontKnow ? 'x' : ' '}] Je n'en savais rien   [${a.flagged ? 'x' : ' '}] À revoir`,
      ),
    );

    const raw = await reader.ask('> ');
    if (raw == null) {
      endedBy = 'submit';
      break;
    } // fin de l'entrée
    if (Date.now() >= deadline) {
      endedBy = 'timeout';
      break;
    }
    const input = raw.toLowerCase();

    if (input === 't') {
      const left = answers.filter((x) => x.choicePos == null).length;
      const ok = await reader.ask(`Terminer ? ${left} sans réponse. (o/N) `);
      if (ok?.toLowerCase() === 'o') stop = true;
      continue;
    }
    if (input === 'l') {
      if (!st.allowLanguageSwitch)
        out.line(out.c.yellow('Bascule de langue indisponible en mode strict (RG-64).'));
      else {
        lang = lang === 'en' ? 'fr' : 'en';
        languageSwitches++;
      }
      continue;
    }
    if (input === '<') {
      if (!st.allowBackNavigation)
        out.line(out.c.yellow('Retour arrière interdit par cet examen.'));
      else if (i > 0) i--;
      continue;
    }
    const m = /^([a-d])?([?!]*)$/.exec(input);
    if (!m) {
      out.line(out.c.yellow('Saisie non reconnue.'));
      continue;
    }
    if (a.locked) {
      out.line(out.c.yellow('Réponse déjà validée (correction immédiate).'));
      i++;
      continue;
    }
    if (m[2].includes('?')) a.dontKnow = !a.dontKnow;
    if (m[2].includes('!')) {
      if (st.allowFlagging) a.flagged = !a.flagged;
      else out.line(out.c.yellow('Marque « À revoir » interdite par cet examen.'));
    }
    if (m[1]) {
      a.choicePos = LETTERS.indexOf(m[1].toUpperCase());
      a.answeredAt = Date.now();
      a.language = lang;
    }
    if (!m[1] && m[2]) continue; // simple bascule d'une case : on reste sur la question

    if (st.feedbackMode === 'immediate' && a.choicePos != null) {
      a.locked = true;
      const good = it.displayedOrder[a.choicePos] === it.question.correct_answer_index;
      const correctPos = it.displayedOrder.indexOf(it.question.correct_answer_index);
      out.line(
        good
          ? out.c.green('Correct.')
          : out.c.red(`Incorrect. Bonne réponse : ${LETTERS[correctPos]}`),
      );
      const ex = pick(it.question, 'explanation', lang).text;
      if (ex) out.text(ex);
    }

    i++;
    const size = st.segmentSize;
    if (size && i % size === 0 && i < n) {
      const seg = answers.slice(i - size, i);
      out.line('');
      out.line(
        out.c.bold(
          `Tranche ${i / size} terminée · ${seg.filter((x) => x.choicePos == null).length} sans réponse · ${seg.filter((x) => x.flagged).length} à revoir`,
        ),
      );
      const p = await reader.ask(`Prendre une pause (${MAX_BREAK_MINUTES} min au plus) ? (o/N) `);
      if (p?.toLowerCase() === 'o') {
        const t0 = Date.now();
        await reader.ask('Pause en cours. Entrée pour reprendre. ');
        const secs = Math.min(Math.round((Date.now() - t0) / 1000), MAX_BREAK_MINUTES * 60);
        deadline += secs * 1000; // RG-26 : le chrono s'arrête pendant la pause
        pauses.push({
          after_segment: i / size,
          started_at: new Date(t0).toISOString(),
          ended_at: new Date(t0 + secs * 1000).toISOString(),
          seconds: secs,
        });
      }
    }
  }
  reader.close();

  const finishedAt = Date.now();
  const results = buildResults({
    exam,
    simu,
    draw,
    answers,
    startedAt,
    finishedAt,
    pauses,
    bankHashValue: hash,
    endedBy,
    languageSwitches,
  });
  const file = await writeNewFile(
    outDir,
    resultsFileName(new Date(finishedAt)),
    `${JSON.stringify(results, null, 2)}\n`,
  );
  const m = results.session_metadata;
  out.line('');
  out.line(
    out.c.bold(
      `${m.score_percent} % · ${m.correct_count}/${m.total_questions} · ${m.passed ? out.c.green('Réussi') : out.c.red('Non réussi')} (seuil ${m.pass_threshold_percent} %)${endedBy === 'timeout' ? ' · temps écoulé' : ''}`,
    ),
  );
  out.line(
    `Maîtrisé ${m.mastery.mastered} · par chance ${m.mastery.lucky} · confusion ${m.mastery.confused} · lacune ${m.mastery.gap}`,
  );
  for (const g of m.exam.blueprint.filter((x) => x.questions > 0)) {
    out.line(
      `  ${pad(g.group_code, 4)} ${pad(`${g.correct}/${g.questions}`, 7)} ${g.score_percent < m.pass_threshold_percent ? out.c.yellow(`${g.score_percent} % à retravailler`) : `${g.score_percent} %`}`,
    );
  }
  out.line(`Résultat enregistré : ${clean(file)}`);
  return 0;
}

/** Suivi de préparation (UC-34, RG-67). */
export async function simuReport({ values, out }) {
  if (!values.exam)
    throw new CliError('Précisez --exam. Exemple : qz simu-exam report --exam CEH-V13', 1);
  const ws = await loadValidWorkspace(values);
  const exam = findExam(ws, values.exam);
  const dir = path.resolve(values.dir ?? 'results');
  const sessions = (await readResultsDir(dir))
    .filter(({ data }) => data.session_metadata?.exam?.exam_code === exam.code)
    .map(({ data }) => ({
      ...sessionSummary(data),
      code: data.session_metadata.exam.simu_exam_code,
    }));
  const r = readiness(exam, sessions);
  if (values.json) {
    out.line(JSON.stringify({ exam: exam.code, sessions, readiness: r }, null, 2));
    return 0;
  }
  out.text(
    `${exam.code} · ${sessions.length} examen(s) blanc(s) · seuil ${exam.pass_threshold_percent} %`,
  );
  for (const s of [...sessions].sort((a, b) => String(a.date).localeCompare(String(b.date)))) {
    out.text(
      `  ${String(s.date).slice(0, 10)}  ${pad(s.code ?? '', 20)} ${pad(s.delivered, 4)} ${pad(`${s.percent} %`, 8)} ${s.passed ? 'Réussi' : 'Non réussi'}`,
    );
  }
  if (r.weakGroups.length)
    out.text(
      `Groupes sous le seuil (${r.sessions} derniers) : ${r.weakGroups.map((g) => `${g.code} (${g.percent} %)`).join(', ')}`,
    );
  out.line(
    out.c.bold(
      `Indice de préparation : ${READINESS_LABELS[r.status].toUpperCase()}${r.mean != null ? ` — moyenne ${r.mean} %` : ''}`,
    ),
  );
  out.line(out.c.dim("Indication d'entraînement, sans valeur de prédiction officielle."));
  return 0;
}
