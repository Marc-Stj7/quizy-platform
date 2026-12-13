#!/usr/bin/env node
// SBOM CycloneDX des dépendances LIVRÉES (ADR-27).
// `npm sbom --omit dev` renvoie un SBOM vide (constaté avec npm 10.9 et 11.x, 29/11/2026) :
// on génère le SBOM complet, puis on garde les composants que `npm ls --omit dev` déclare livrés.
// Usage : node scripts/sbom-runtime.mjs [fichier-de-sortie]
import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const run = (args) => execFileSync(npm, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });

const full = JSON.parse(run(['sbom', '--sbom-format', 'cyclonedx']));
const tree = JSON.parse(run(['ls', '--omit', 'dev', '--all', '--json']));

const runtime = new Set();
(function walk(deps = {}) {
  for (const [name, info] of Object.entries(deps)) {
    if (!info?.version) continue;
    const key = `${name}@${info.version}`;
    if (runtime.has(key)) continue;
    runtime.add(key);
    walk(info.dependencies);
  }
})(tree.dependencies);

const keyOf = (c) => `${c.group ? `${c.group}/` : ''}${c.name}@${c.version}`;
const components = full.components.filter((c) => runtime.has(keyOf(c)));
const refs = new Set([
  full.metadata?.component?.['bom-ref'],
  ...components.map((c) => c['bom-ref']),
]);
const dependencies = (full.dependencies ?? [])
  .filter((d) => refs.has(d.ref))
  .map((d) => ({ ...d, dependsOn: (d.dependsOn ?? []).filter((r) => refs.has(r)) }));

const sbom = { ...full, components, dependencies };
const out = process.argv[2] ?? 'sbom/react-quiz-web.cdx.json';
mkdirSync(path.dirname(out), { recursive: true });
writeFileSync(out, `${JSON.stringify(sbom, null, 2)}\n`);
console.log(`SBOM livré : ${components.length} composant(s) → ${out}`);
if (components.length === 0) {
  console.error('Aucun composant livré trouvé : SBOM refusé.');
  process.exit(1);
}
