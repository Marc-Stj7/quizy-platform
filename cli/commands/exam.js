// qz taxonomy show · qz exam list|show|blueprint show
import { blueprintSum, coverage, paceSeconds } from '../../src/domain/exams.js';
import { CliError, loadWorkspace, resolveWorkspace } from '../workspace.js';
import { pad } from '../terminal.js';

const name = (o) => o.name_fr ?? o.name_en ?? o.code;

export async function loadValidWorkspace(values) {
  const ws = await loadWorkspace(resolveWorkspace(values.workspace));
  const banks = Object.fromEntries(
    Object.entries(ws.banks).map(([k, b]) => [k, b?.questions ?? []]),
  );
  return { ...ws, questionsByWork: banks };
}

export function findExam(ws, code) {
  const exam = (ws.taxonomy.exams ?? []).find((e) => e.code === code);
  if (!exam) throw new CliError(`Examen inconnu : « ${code} ». Liste : qz exam list`, 3);
  return exam;
}

export async function taxonomyShow({ values, out }) {
  const ws = await loadValidWorkspace(values);
  const t = ws.taxonomy;
  if (values.json) {
    out.line(JSON.stringify(t, null, 2));
    return 0;
  }
  for (const d of t.domains ?? []) {
    out.text(`${out.c.bold(d.code)}  ${name(d)}`);
    for (const c of (t.courses ?? []).filter((x) => x.domain_code === d.code)) {
      out.text(`└─ ${out.c.bold(c.code)}  ${name(c)}`);
      for (const w of (t.works ?? []).filter((x) => x.course_code === c.code)) {
        out.text(
          `   └─ ${out.c.bold(w.code)}  ${name(w)}  (${ws.questionsByWork[w.code]?.length ?? 0} questions)`,
        );
        if (values.tree)
          for (const s of w.sections ?? []) out.text(`      · ${s.code}  ${name(s)}`);
      }
      for (const e of (t.exams ?? []).filter((x) => x.course_code === c.code)) {
        out.text(`   └─ Examen ${out.c.bold(e.code)}  ${name(e)}`);
        for (const s of (t.simu_exams ?? []).filter((x) => x.exam_code === e.code))
          out.text(`      · Examen blanc ${s.code} (${s.mode})`);
      }
    }
  }
  return 0;
}

export async function examList({ values, out }) {
  const ws = await loadValidWorkspace(values);
  const exams = (ws.taxonomy.exams ?? []).filter(
    (e) => !values.course || e.course_code === values.course,
  );
  if (values.json) {
    out.line(
      JSON.stringify(
        exams.map((e) => ({ code: e.code, name: name(e), course: e.course_code })),
        null,
        2,
      ),
    );
    return 0;
  }
  if (!exams.length) {
    out.line('Aucun examen.');
    return 0;
  }
  for (const e of exams)
    out.text(
      `${pad(e.code, 14)} ${name(e)} · ${e.question_count} questions · ${e.duration_minutes} min · seuil ${e.pass_threshold_percent} %`,
    );
  return 0;
}

/** Fiche d'examen (RG-68). */
export async function examShow({ values, out }) {
  if (!values.code) throw new CliError('Précisez --code. Exemple : qz exam show --code CEH-V13', 1);
  const ws = await loadValidWorkspace(values);
  const e = findExam(ws, values.code);
  const pace = paceSeconds(e);
  if (values.json) {
    out.line(JSON.stringify({ ...e, pace_seconds: pace }, null, 2));
    return 0;
  }
  out.text(out.c.bold(`${e.code} · ${name(e)}`));
  out.text(
    `Organisme ${e.provider ?? '—'} · code officiel ${e.official_code ?? '—'} · version ${e.version ?? '—'}`,
  );
  out.text(
    `${e.question_count} questions · ${e.duration_minutes} min · seuil ${e.pass_threshold_percent} % · allure ≈ ${Math.floor(pace / 60)} min ${String(pace % 60).padStart(2, '0')} par question`,
  );
  out.text(
    `Langues : ${e.languages.join(', ')} · retour arrière : ${e.allow_back_navigation ? 'oui' : 'non'} · « À revoir » : ${e.allow_flagging ? 'oui' : 'non'} · pauses : ${e.breaks_allowed ? 'oui' : 'non'}`,
  );
  if (e.note_fr) out.text(out.c.dim(e.note_fr));
  return 0;
}

/** Blueprint et couverture de la banque (UC-31). */
export async function blueprintShow({ values, out }) {
  if (!values.exam)
    throw new CliError('Précisez --exam. Exemple : qz exam blueprint show --exam CEH-V13', 1);
  const ws = await loadValidWorkspace(values);
  const e = findExam(ws, values.exam);
  const cov = coverage(e, ws.questionsByWork);
  if (values.json) {
    out.line(JSON.stringify(cov, null, 2));
    return cov.usable ? 0 : 5;
  }
  out.text(
    `${e.code} · ${e.question_count} questions · ${e.duration_minutes} min · seuil ${e.pass_threshold_percent} %          Banque : ${cov.available} questions`,
  );
  out.line(
    `${pad('Groupe', 8)}${pad('Nom', 26)}${pad('Poids', 7)}${pad('Requises', 10)}${pad('Disponibles', 13)}Couverture`,
  );
  for (const r of cov.rows) {
    const ok = r.available >= r.required;
    out.text(
      `${pad(r.group_code, 8)}${pad(r.name_fr ?? r.name_en ?? '', 26)}${pad(`${r.weight_percent} %`, 7)}${pad(r.required, 10)}${pad(r.available, 13)}${ok ? out.c.green('✓') : out.c.yellow(`⚠ ${r.percent} %`)}`,
    );
  }
  if (!cov.usable) {
    out.line(
      out.c.red(
        `La somme des poids vaut ${blueprintSum(e)} % au lieu de 100 % : examen inutilisable (RG-61).`,
      ),
    );
    return 5;
  }
  if (cov.available < e.question_count)
    out.line(
      out.c.yellow(`Un examen blanc complet sera réduit à ${cov.available} questions (RG-63).`),
    );
  return 0;
}
