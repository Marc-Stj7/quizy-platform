// qz taxonomy import|export (CLI §4.7) ; l'affichage est dans exam.js
import path from 'node:path';
import { mergeTaxonomy } from '../../src/domain/structure.js';
import { fileTimestamp } from '../../src/domain/time.js';
import {
  CliError,
  UsageError,
  editTaxonomy,
  readJsonFile,
  readTaxonomy,
  resolveWorkspace,
  writeNewFile,
} from '../workspace.js';

export async function taxonomyImport({ positionals, values, out, saving }) {
  const [file] = positionals;
  if (!file) throw UsageError('Précisez un fichier : qz taxonomy import <fichier.json>');
  const incoming = await readJsonFile(file);
  if (incoming?.format !== 'react-quiz/taxonomy' || incoming.schema_version !== '2.0')
    throw new CliError(`${file} n'est pas une taxonomie « react-quiz/taxonomy » 2.0.`, 2);

  const dryRun = Boolean(values['dry-run']);
  const merge = (current) => {
    const { conflicts, ...merged } = mergeTaxonomy(current, incoming);
    if (conflicts.length)
      throw new CliError(`Import refusé :\n${conflicts.map((c) => `  - ${c}`).join('\n')}`, 2);
    return merged;
  };
  const root = resolveWorkspace(values.workspace);
  const { created, updated } = await editTaxonomy(root, merge, { dryRun, ...saving });

  if (values.json) out.line(JSON.stringify({ dry_run: dryRun, created, updated }, null, 2));
  else if (!values.quiet) {
    for (const name of created) out.text(`+ ${name}`);
    for (const name of updated) out.text(`~ ${name}`);
    if (!created.length && !updated.length) out.line('Rien à changer.');
    else {
      const end = dryRun ? "rien n'a été écrit (--dry-run)" : 'enregistré';
      out.line(`Ajouts : ${created.length} · mises à jour : ${updated.length} · ${end}.`);
    }
  }
  return 0;
}

export async function taxonomyExport({ values, out }) {
  const taxonomy = await readTaxonomy(resolveWorkspace(values.workspace));
  const name = `quiz-taxonomie-${fileTimestamp(Date.now())}.json`; // RG-27
  const content = `${JSON.stringify(taxonomy, null, 2)}\n`;
  const file = await writeNewFile(path.resolve(values.out ?? 'exports'), name, content);
  if (!values.quiet) out.text(`Taxonomie exportée : ${file}`);
  return 0;
}
