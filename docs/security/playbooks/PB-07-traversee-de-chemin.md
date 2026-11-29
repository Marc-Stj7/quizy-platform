# 🩹 PB-07 — Traversée de chemin (CLI Quizy)

> **CWE-22, CWE-59** · OWASP A01 · **Phases 1-2** · **Gravité typique :** Haute

## Le problème
Quizy lit et écrit des fichiers à partir de **codes** et d'**options** (`--out`, `--workspace`, champ `file` de `taxonomy.json`). Si un chemin contient `../` ou pointe vers un lien symbolique, Quizy peut lire ou **écraser** un fichier hors de l'espace de travail (ex. `~/.ssh/authorized_keys`), en particulier quand on importe une taxonomie reçue de quelqu'un d'autre.

## Comment on le repère
- CodeQL `js/path-injection` ; Semgrep `quizy.cli.unchecked-path`.
- Revue : `path.join(racine, donnee)` suivi d'une écriture, sans vérification.

## ❌ Code vulnérable

```js
// "file" vient de taxonomy.json, qui peut venir d'un fichier importé
const bankPath = path.join(workspace, work.file);          // work.file = "../../.bashrc"
await fs.writeFile(bankPath, JSON.stringify(bank));         // ← écrase un fichier hors de l'espace de travail
```

## ✅ Code corrigé

```js
// cli/workspace.js
import path from 'node:path';
import fs from 'node:fs/promises';

const CODE = /^[A-Z0-9][A-Z0-9_-]{1,23}$/;

/** Nom de fichier DÉRIVÉ d'un code validé, jamais repris d'une donnée. */
export function bankFileName(workCode) {
  if (!CODE.test(workCode)) throw new UsageError(`Code d'œuvre invalide : ${workCode}`);
  return `${workCode.toLowerCase()}.questions.json`;
}

/** Résout un chemin et vérifie qu'il reste sous la racine, liens symboliques compris. */
export async function resolveInside(root, relative) {
  const rootReal = await fs.realpath(root);
  const target = path.resolve(rootReal, relative);
  const parentReal = await fs.realpath(path.dirname(target));         // suit les liens du dossier parent
  const inside = (p) => p === rootReal || p.startsWith(rootReal + path.sep);
  if (!inside(target) || !inside(parentReal)) {
    throw new UsageError(`Chemin hors de l'espace de travail refusé : ${relative}`);
  }
  try {
    if ((await fs.lstat(target)).isSymbolicLink()) throw new UsageError(`Lien symbolique refusé : ${relative}`);
  } catch (e) { if (e.code !== 'ENOENT') throw e; }                  // le fichier n'existe pas encore : normal
  return target;
}

// utilisation
const bankPath = await resolveInside(workspace, bankFileName(work.code));
```

Règles :
- Le champ `file` de `taxonomy.json` est **vérifié** (il doit valoir `bankFileName(code)`), jamais utilisé tel quel.
- `--out` et `--workspace` sont des choix explicites de l'utilisateur : autorisés, mais Quizy **n'écrase jamais** un fichier existant sans `--force`, et affiche le chemin absolu écrit.
- Écriture atomique dans le **même** dossier (fichier temporaire + `rename`), jamais dans `/tmp` partagé.

## Comment le tester

```js
it.each(['../../.bashrc', '/etc/passwd', 'sous/../../dehors.json'])('refuse %s', async (p) => {
  await expect(resolveInside(workspace, p)).rejects.toThrow(/hors de l'espace de travail/);
});

it('refuse un lien symbolique', async () => {
  await fs.symlink('/etc/hosts', path.join(workspace, 'piege.questions.json'));
  await expect(resolveInside(workspace, 'piege.questions.json')).rejects.toThrow(/Lien symbolique/);
});
```

## Référence
OWASP : *Path Traversal* ; Node.js : documentation de `path.resolve` et `fs.realpath`.
