# ⌨️ Quizy (`qz`) — Référence de la ligne de commande

> **Projet :** React Quiz · **Auteur :** Marcel
> **Version :** 1.1 (29/11/2026) — nom **Quizy**, alias `qz` ; ajout des **examens** (`exam`) et des **examens blancs** (`simu-exam`)
> 1.0 (29/11/2026) — première version (`quiz-cli`)
> **Règles liées :** RG-31 à RG-33, RG-60 à RG-69 ([DAF](DAF.md)) · formats ([FORMATS-IMPORT-EXPORT.md](FORMATS-IMPORT-EXPORT.md)) · architecture ([DAT §5](DAT.md#5-architecture-de-la-cli))

**Quizy** administre la structure pédagogique (domaines, cours, œuvres, sections, mots-clés), décrit les **examens officiels** et leurs **examens blancs**, valide, importe et exporte les questions, et lance des sessions dans le terminal. Il écrit les **mêmes fichiers** que ceux lus par l'application web.

## Noms de la commande

| Commande | Usage |
|----------|-------|
| `quizy` | Nom complet |
| `qz` | Alias court, utilisé dans les exemples de ce document |
| `quiz-cli` | Alias de compatibilité avec la syntaxe du cahier des charges initial |

Les trois noms lancent le même programme (`cli/bin/quizy.js`).

### Disponibilité dans le socle

| Commande | État |
|----------|------|
| `init`, `domain`, `course`, `work`, `section`, `keywords`, `taxonomy import/export`, `exam create/delete`, `exam blueprint set/remove`, `simu-exam create/delete`, `backup list/restore` | ✅ Livré |
| `import`, `export questions`, `export taxonomy` | ✅ Livré |
| `validate` (fichier ou `--all`), `taxonomy show`, `exam list`, `exam show`, `exam blueprint show`, `simu-exam list`, `simu-exam show`, `simu-exam run` (dont `--dry-run`, `--seed`, `--questions`), `simu-exam report` | ✅ Livré |
| `run`, `results` | ⏳ À venir : la commande répond « pas encore livrée » (code 1) |

`simu-exam run` fonctionne ligne par ligne : réponse `A`-`D`, suffixe `?` (« Je n'en savais rien ») et `!` (« À revoir »), `<` pour revenir, `l` pour la langue, `t` pour terminer, Entrée pour passer. L'interface plein écran (flèches, touches directes) décrite au §7.1 est à venir.

---

## 1. Installation

Prérequis : Node.js 24 LTS (22 LTS au minimum).

```bash
npm ci
```

Sans installation globale :

```bash
npm run qz -- --help
```

Pour taper `quizy` ou `qz` partout :

```bash
npm link
```

Déclaration dans `package.json` :

```json
"bin": { "quizy": "cli/bin/quizy.js", "qz": "cli/bin/quizy.js", "quiz-cli": "cli/bin/quizy.js" },
"scripts": { "qz": "node cli/bin/quizy.js", "validate:banks": "node cli/bin/quizy.js validate --all" }
```

## 2. Options globales

| Option | Rôle | Défaut |
|--------|------|--------|
| `--workspace <dossier>` | Espace de travail (`taxonomy.json` + banques) | `$QUIZY_WORKSPACE`, sinon `public/banks` |
| `--json` | Sortie en JSON (pour les scripts) | désactivé |
| `--quiet` | N'affiche que les erreurs | désactivé |
| `--no-color` | Sans couleurs (aussi : variable `NO_COLOR`) | couleurs si terminal |
| `--yes` | Confirme les actions destructives sans question (scripts, CI) | désactivé |
| `--help`, `-h` · `--version`, `-v` | Aide · version | — |

## 3. Vue d'ensemble

```
Domaine ─▶ Cours ─▶ Œuvre ─▶ Section          (contenus : où sont les questions)
              │
              └─▶ Examen ─▶ Examen blanc      (évaluation : comment on est interrogé)
                  (blueprint pondéré qui pioche dans les sections d'une ou plusieurs œuvres)
```

Ordre de création (RG-31) :

```
init → domain → course → work → section → keywords → import → exam → exam blueprint → simu-exam → run
```

ou, avec une structure toute prête :

```
init → taxonomy import → import → simu-exam run
```

---

## 4. Commandes de structure

### 4.1 `init`

```bash
qz init --workspace ./mes-quiz
```

Crée le dossier et un `taxonomy.json` vide. Refusé (code 4) si la taxonomie existe déjà.

Règles communes aux commandes de structure :

| Règle | Détail |
|-------|--------|
| Actions | `create`, `list`, `rename` et `delete` pour `domain`, `course`, `work` et `section` |
| Noms | `--name` (français) ou `--name-en`, 120 caractères au plus. `rename` ne change que les noms donnés, jamais le code |
| Code | Un code mal écrit est refusé avec une suggestion (`py101` → `PY101`) |
| Parent absent | Code 3, avec la commande à lancer pour le créer (RG-31) |
| Suppression | Refusée si l'élément a un contenu. `--force` supprime toute la branche, banques comprises, après confirmation ; `--yes` confirme d'avance |
| Retour arrière | Toute commande qui retire ou remplace des données fait d'abord une sauvegarde ([§4.8](#48-backup--revenir-en-arrière)) |
| Examens | Une œuvre utilisée par un examen d'un autre cours, ou une section utilisée par une question ou un blueprint, ne se supprime pas, même avec `--force` |
| Écriture | Le résultat est validé, puis écrit d'un seul coup. Le verrou `.quizy.lock` refuse une deuxième commande au même moment (code 4) |

### 4.2 `domain`

```bash
qz domain create --code "DEV" --name "Développement logiciel" --name-en "Software Development"
qz domain list
qz domain rename --code "DEV" --name "Développement"
qz domain delete --code "DEV"
```

`delete` est refusé tant que le domaine contient des cours. Avec `--force`, il faut retaper le code du domaine pour confirmer.

### 4.3 `course`

```bash
qz course create --domain "DEV" --code "PY101" --name "Python avancé" --name-en "Advanced Python"
qz course list --domain "DEV"
```

### 4.4 `work`

```bash
qz work create --course "PY101" --code "DOC-312" \
  --name "Documentation officielle Python 3.12" --name-en "Python 3.12 Official Documentation" \
  --lang-primary en --pass-threshold 50
qz work list --course "PY101"
qz work show --code "DOC-312"
```

Une œuvre créée n'a pas encore de fichier de questions : son `question_count` vaut 0, `validate --all` l'accepte et le site ne la propose pas.

### 4.5 `section`

```bash
qz section create --work "CEH-312-50" --code "M03" --name "Scan de réseaux" --name-en "Scanning Networks" --order 3
qz section list --work "CEH-312-50"
```

### 4.6 `keywords`

```bash
qz keywords add --target "work:DOC-312" --tags "asyncio,decorator,generator,metaclass"
qz keywords add --target "domain:DEV" --tags "algorithm,complexity,runtime"
qz keywords define --term "generator" --label-fr "générateur" \
  --def-en "A function that yields values lazily with yield." \
  --def-fr "Fonction qui produit des valeurs à la demande avec yield."
qz keywords list --target "work:DOC-312" --inherited
qz keywords remove --target "work:DOC-312" --tags "metaclass"
```

| Règle | Détail |
|-------|--------|
| Cibles | `domain:<code>`, `course:<code>`, `work:<code>` |
| Format | `^[a-z0-9]+(-[a-z0-9]+)*$` ; `Async IO` est refusé avec la suggestion `async-io` |
| Héritage | `--inherited` ajoute les mots-clés du cours et du domaine (RG-33) |
| Retrait | Refusé si une question perdrait un de ses mots-clés. Un mot-clé encore hérité du cours ou du domaine peut être retiré |
| Glossaire | `define` crée le terme ou complète sa définition |

### 4.7 `taxonomy`

```bash
qz taxonomy import examples/ceh-312-50.taxonomy.json --dry-run
qz taxonomy import examples/ceh-312-50.taxonomy.json
qz taxonomy show --tree
qz taxonomy export --out ./exports
```

Fusion sans suppression : un code identique avec les mêmes parents met à jour les noms et ajoute ce qui manque ; un code rattaché à un autre parent est une erreur (code 2) et rien n'est écrit.

- Un examen qui existe déjà garde son blueprint, ses œuvres et ses réglages.
- Les nombres de questions du fichier sont ignorés : ils viennent des banques.
- `export` écrit `quiz-taxonomie-<AAAAMMJJ-HHMMSS>.json` dans `--out` (défaut : `./exports`).

### 4.8 `backup` — revenir en arrière

```bash
qz backup list
qz backup restore --code "20261227-124500-123"
```

Avant de **retirer ou remplacer** des données, `qz` copie `taxonomy.json` et toutes les banques, puis affiche le numéro de la sauvegarde et la commande pour revenir en arrière. Cela couvre les `delete`, `rename`, `keywords remove` et `define`, `exam blueprint set` et `remove`, `taxonomy import` et `import --on-duplicate replace`. Un simple ajout n'en fait pas.

| Règle | Détail |
|-------|--------|
| Échec | Si la sauvegarde est impossible (disque plein, droits), rien n'est modifié (code 4) |
| Emplacement | `~/.quizy/sauvegardes/`, un dossier par espace de travail. Jamais dans `public/banks`, qui est publié avec le site. Modifiable avec `QUIZY_BACKUP_DIR` |
| Durée | Les 30 dernières de chaque espace de travail ; la plus ancienne est effacée ensuite |
| `restore` | Remet **toute** la taxonomie et **toutes** les banques comme dans la sauvegarde, après avoir retapé son numéro (ou `--yes`). Les changements faits depuis sont donc retirés |
| Annuler un `restore` | L'état remplacé est sauvegardé lui aussi : relancer `restore` avec son numéro |

- Les sauvegardes sont liées au chemin de l'espace de travail : si le dossier est déplacé, `list` ne les retrouve plus, mais elles restent dans `~/.quizy/sauvegardes/`.
- Elles protègent des erreurs de commande, pas d'une panne du disque : garder aussi les banques dans Git.
- Une modification faite à la main dans un fichier n'est pas sauvegardée.

---

## 5. Commandes d'examen

### 5.1 `exam` — décrire un examen officiel

Un **examen** décrit une épreuve réelle : organisme, code officiel, nombre de questions, durée, seuil, règles de passage et **blueprint** (répartition pondérée des questions par thème).

```bash
qz exam create --course "CEH" --code "CEH-V13" \
  --name "Examen Certified Ethical Hacker v13" --name-en "Certified Ethical Hacker v13 exam" \
  --provider "EC-Council" --official-code "312-50" --official-version "v13" \
  --questions 125 --duration 240 --threshold 70 \
  --lang en --source-works "CEH-312-50" \
  --back-navigation --flagging --no-breaks
qz exam list --course "CEH"
qz exam show --code "CEH-V13"
qz exam delete --code "CEH-V13"
```

| Option | Rôle | Défaut |
|--------|------|--------|
| `--provider`, `--official-code`, `--official-version` | Organisme, code et version officiels (informatif) | — |
| `--questions` | Nombre de questions de l'épreuve réelle (1 à 1 000) | obligatoire |
| `--duration` | Durée réelle en minutes | obligatoire |
| `--threshold` | Seuil de réussite retenu pour l'entraînement (0 à 100) | 50 |
| `--lang` | Langue(s) de l'épreuve : `en`, `fr` ou `en,fr` | `en` |
| `--source-works` | Œuvres dans lesquelles l'examen pioche | obligatoire |
| `--back-navigation` / `--no-back-navigation` | Retour sur une question déjà vue | autorisé |
| `--flagging` / `--no-flagging` | Marque « À revoir » | autorisée |
| `--breaks` / `--no-breaks` | Pauses autorisées pendant l'épreuve | interdites |
| `--note-fr`, `--note-en` | Remarque (ex. « seuil variable selon la forme d'examen ») | — |

- `--official-version` donne la version de l'épreuve : `--version` seul affiche la version de `qz`.
- `--course` et chaque œuvre de `--source-works` doivent exister. Sinon, code 3 et la commande qui les crée.
- Juste après `create`, l'examen n'a aucun groupe : il est enregistré mais **inutilisable** jusqu'à ce que son blueprint fasse 100 % (UC-31).
- `delete` demande toujours de retaper le code (ou `--yes`). Un examen qui a des examens blancs est refusé sans `--force`, qui supprime l'examen et ses examens blancs.

### 5.2 `exam blueprint` — répartition des questions

```bash
qz exam blueprint set --exam "CEH-V13" --group "B2" --name "Reconnaissance" --name-en "Reconnaissance" \
  --weight 17 --sections "CEH-312-50:M02,M03,M04"
qz exam blueprint set --exam "CEH-V13" --group "B5" --name "Applications web" --weight 14 \
  --sections "CEH-312-50:M13,M14,M15" --keywords "sql-injection"
qz exam blueprint remove --exam "CEH-V13" --group "B5"
qz exam blueprint show --exam "CEH-V13"
```

- `--sections` : `ŒUVRE:SECTION,SECTION`, répétable pour plusieurs œuvres. `--keywords` restreint aux questions portant ces mots-clés.
- La somme des poids doit valoir **100** pour que l'examen soit utilisable (RG-61) ; `show` signale l'écart.
- `show` affiche la **couverture** : questions nécessaires et disponibles par groupe.
- `--sections "ŒUVRE"`, sans section, prend toute l'œuvre. L'œuvre doit faire partie des `--source-works` de l'examen.
- `set` sur un groupe existant ne change que les options données (`--weight` reste obligatoire) et garde sa place : l'ordre du blueprint compte (RG-61).
- `set` et `remove` affichent la couverture et rendent le **code 5** tant que la somme ne vaut pas 100 %. L'examen est enregistré, mais `simu-exam run` le refuse, `qz validate --all` bloque sa publication et la page Examens ne le propose pas.

```
 CEH-V13 · 125 questions · 240 min · seuil 70 %          Banque : 95 questions
 Groupe  Nom                     Poids  Requises  Disponibles  Couverture
 B1      Vue d'ensemble            6 %       8          6       ⚠ 75 %
 B2      Reconnaissance           17 %      21         21       ✓
 B4      Réseau et périmètre      24 %      30         20       ⚠ 67 %
 B5      Applications web         14 %      18         13       ⚠ 72 %
 …
 Un examen blanc complet sera réduit à 95 questions (RG-63).
```

### 5.3 `simu-exam` — créer et lancer des examens blancs

Un **examen blanc** est une simulation paramétrée d'un examen : complet ou partiel, **strict** (conditions réelles) ou **entraînement** (tranches, pauses, bascule de langue).

```bash
qz simu-exam create --exam "CEH-V13" --code "CEH-BLANC-COMPLET" --name "Examen blanc complet" --mode strict
qz simu-exam create --exam "CEH-V13" --code "CEH-BLANC-60" --name "Demi-examen par tranches" \
  --mode training --questions 60 --batch-size 20 --prefer-unseen
qz simu-exam list --exam "CEH-V13"
qz simu-exam show --code "CEH-BLANC-60"
qz simu-exam delete --code "CEH-BLANC-60"
```

| Option | Rôle | Défaut |
|--------|------|--------|
| `--mode` | `strict` ou `training` (RG-64) | `strict` |
| `--questions` | Nombre de questions | celui de l'examen |
| `--duration` | Durée en minutes | au prorata de l'examen (RG-62) |
| `--threshold` | Seuil | celui de l'examen |
| `--batch-size` | Tranches (mode `training` uniquement) | 0 en strict, 20 en training |
| `--sampling` | `blueprint` (pondéré) ou `uniform` | `blueprint` |
| `--prefer-unseen` | Privilégie les questions jamais vues dans l'historique | désactivé |
| `--lang` | Langue imposée | langue de l'examen |

- `--questions` ne dépasse pas le nombre de questions de l'examen.
- En mode `strict`, `--batch-size` est refusé si l'examen n'autorise pas les pauses (RG-64, code 1).
- La correction vient à la fin, la présentation est interactive et une pause dure 10 minutes au plus.
- `delete` demande de retaper le code (ou `--yes`), puis supprime l'examen blanc ; les résultats déjà enregistrés restent dans leur dossier.

Lancer, consulter, suivre sa préparation :

```bash
qz simu-exam run --code "CEH-BLANC-COMPLET"
qz simu-exam run --code "CEH-BLANC-60" --seed 42
qz simu-exam report --exam "CEH-V13" --dir ./results
```

- `--seed` rend le tirage reproductible (même examen blanc pour plusieurs apprenants, phases 1-2).
- `report` agrège les résultats des examens blancs d'un examen : évolution du score, score par groupe du blueprint et **indice de préparation** (RG-67).

```
 CEH-V13 · 4 examens blancs · seuil 70 %
 Date         Code               Questions  Score  Verdict
 22/11/2026   CEH-BLANC-60            60    58 %   Non réussi
 25/11/2026   CEH-BLANC-60            60    67 %   Non réussi
 27/11/2026   CEH-BLANC-COMPLET       95    72 %   Réussi
 29/11/2026   CEH-BLANC-COMPLET       95    76 %   Réussi
 Groupes sous le seuil (3 derniers) : B5 Applications web (61 %)
 Indice de préparation : PRESQUE PRÊT — moyenne 72 % (seuil + 5 = 75 %)
```

---

## 6. Commandes de contenu

### 6.1 `validate`

```bash
qz validate examples/ceh-312-50.questions.json
qz validate --all
```

`--all` valide `taxonomy.json` (y compris examens et examens blancs) et toutes les banques. Il compare aussi les nombres `question_count` de la taxonomie avec les banques ; `npm run count:banks` les met à jour. Code de sortie 2 en cas d'erreur.

### 6.2 `import`

```bash
qz import questions.csv --work "DOC-312" --dry-run
qz import questions.csv --work "DOC-312"
qz import ancien-quiz-v1.json --work "DOC-312"
```

| Option | Rôle |
|--------|------|
| `--work` | Œuvre cible. Facultatif si le fichier la précise (JSON : `taxonomy.work_code` ; CSV : colonne `work_code`) ; refusé (code 1) s'il la contredit |
| `--dry-run` | Valide et affiche le bilan sans écrire |
| `--on-duplicate` | Question dont l'`id` est déjà dans la banque : `fail` (défaut) refuse l'import, `skip` garde celle de la banque, `replace` la remplace sur place, après une sauvegarde ([§4.8](#48-backup--revenir-en-arrière)) |

- Fichiers acceptés : JSON et CSV v2, et fichiers v1, convertis et enregistrés en v2 (FORMATS §9).
- L'œuvre doit exister (code 3, avec la commande qui la crée), ainsi que les sections et les mots-clés des questions (code 2).
- Une seule question invalide, ou une banque existante invalide : **rien n'est écrit** (RG-23).
- Un CSV peut couvrir plusieurs œuvres : sans `--work`, chaque ligne va dans la banque de sa colonne `work_code`, et une erreur dans l'une d'elles refuse tout le fichier.
- Les nouvelles questions vont à la fin de la banque ; `question_count` est mis à jour (inutile de lancer `npm run count:banks`).
- La banque complétée respecte les limites : 1 000 questions et 2 Mo (RG-21).
- Une question v1 sans `id` reçoit `import-001`, `import-002`… : pour importer un deuxième fichier v1 dans la même œuvre, donnez d'abord des `id` à ses questions.

### 6.3 `export`

```bash
qz export questions --work "DOC-312" --format csv --out ./exports
qz export questions --work "CEH-312-50" --sections "M03,M15" --keywords "nmap" --format json
qz export questions --exam "CEH-V13" --format md
qz export taxonomy --out ./exports
```

| Option | Rôle | Défaut |
|--------|------|--------|
| `--work` ou `--exam` | Questions d'une œuvre, ou celles que le blueprint d'un examen peut tirer. Un seul des deux | obligatoire |
| `--sections` | Sections de l'œuvre (avec `--work` seulement) | toutes |
| `--keywords` | Questions portant **au moins un** de ces mots-clés | toutes |
| `--format` | `json`, `csv` ou `md` (fiche de révision, FORMATS §7) | `json` |
| `--out` | Dossier de sortie | `./exports` |

- Un fichier **par œuvre** : `quiz-questions-<œuvre>-<AAAAMMJJ-HHMMSS>.<ext>`. Un examen qui pioche dans deux œuvres donne deux fichiers.
- Les fichiers JSON et CSV se réimportent à l'identique avec `qz import`. Le Markdown ne s'importe pas (RG-29).
- Si aucune question ne correspond, aucun fichier n'est créé (code 1).
- `export taxonomy` équivaut à `taxonomy export` (§4.7).

---

## 7. Sessions

### 7.1 `run`

```bash
qz run --work "DOC-312" --keywords "asyncio,generator" --lang "en" --batch-size 20
qz run --file revision-erreurs.json --mode immediate --presentation recall
qz run --simu-exam "CEH-BLANC-60"
```

`qz run --simu-exam CODE` équivaut à `qz simu-exam run --code CODE`.

| Option | Valeurs | Défaut |
|--------|---------|--------|
| `--domain`, `--course`, `--work`, `--sections` | Codes | au moins une source |
| `--file` | Fichier de questions | — |
| `--simu-exam` | Code d'un examen blanc | — |
| `--keywords`, `--keyword-mode` | Liste ; `any` ou `all` | aucun ; `any` |
| `--profile` | Profil livré | — |
| `--count` | 1 à 1 000, ou `all` | 10 |
| `--difficulty` | `facile`, `moyen`, `difficile`, `mixte` | `moyen` |
| `--lang` | `en`, `fr`, `both` | RG-34 |
| `--mode` | `immediate`, `end` | `immediate` |
| `--presentation` | `interactive`, `recall` | `interactive` |
| `--timer` | `off`, `question`, `global` | `question` |
| `--pace` | Secondes par question (chrono global) | 60 |
| `--batch-size` | 0, 10, 20, 25 | 20 |
| `--threshold` | 0 à 100 | 50 ou valeur de l'œuvre |
| `--seed` | Entier (tirage reproductible) | aléatoire |
| `--out` | Dossier du fichier de résultats | `./results` |

Avec `--simu-exam`, les réglages viennent de l'examen blanc : les options contraires sont refusées en mode `strict` (code 1), acceptées en mode `training`.

**Écran d'une question (examen blanc strict) :**

```
 CEH-V13 · Examen blanc complet · Q 37/95 · ⚑ 3 · ○ 2 sans réponse       ⏱ 2:41:12   EN
 ─────────────────────────────────────────────────────────────────────────────────────
 Which Nmap option identifies the versions of listening services?

   [1] -O
 › [2] -sV
   [3] -Pn
   [4] -sn

 [ ] Je n'en savais rien (U)   [ ] À revoir (F)
 ─────────────────────────────────────────────────────────────────────────────────────
 1-4 choisir · U incertitude · F à revoir · ← → naviguer · G grille · Entrée suivante · T terminer
```

| Touche | Action |
|--------|--------|
| `1`-`4`, `↑` `↓` | Sélectionner |
| `Entrée` | Valider / suivante |
| `U` | « Je n'en savais rien » |
| `R` | Afficher les propositions (Lecture puis réponse) |
| `L` | Basculer EN / FR / EN+FR (si autorisé) |
| `F` | Marquer « À revoir » (si l'examen l'autorise) |
| `←` `→` | Naviguer (si l'examen autorise le retour) |
| `G` | Grille des questions (répondues, marquées, sans réponse) |
| `K` | Définitions des mots-clés (hors examen blanc strict) |
| `T` | Terminer l'examen (confirmation) |
| `Q`, `Ctrl+C` | Quitter sans enregistrer (confirmation) |

### 7.2 `results`

```bash
qz results list --dir ./results
qz results show ./results/quiz-resultats-20261129-113000.json
qz results export ./results/quiz-resultats-20261129-113000.json --filter incorrect_or_dont_know --format json
qz results export ./results/quiz-resultats-20261129-113000.json --filter dont_know --format md
```

---

## 8. Codes de sortie et variables

| Code | Signification |
|------|---------------|
| 0 | Succès |
| 1 | Erreur d'utilisation (option manquante, inconnue ou interdite en examen strict) |
| 2 | Données invalides |
| 3 | Référence inconnue (domaine, cours, œuvre, section, mot-clé, examen, examen blanc) |
| 4 | Erreur d'entrée / sortie (fichier, verrou) |
| 5 | Examen inutilisable (blueprint ≠ 100 %, aucune question disponible) |
| 130 | Interrompu (Ctrl+C) |

| Variable | Rôle |
|----------|------|
| `QUIZY_WORKSPACE` | Espace de travail par défaut (`QUIZ_WORKSPACE` reste accepté) |
| `QUIZY_BACKUP_DIR` | Dossier des sauvegardes (`~/.quizy/sauvegardes` par défaut, [§4.8](#48-backup--revenir-en-arrière)) |
| `NO_COLOR` | Désactive les couleurs |

---

## 9. Scénarios complets

### 9.1 Cahier des charges — Python

```bash
qz domain create --code "DEV" --name "Développement logiciel"
qz course create --domain "DEV" --code "PY101" --name "Python avancé"
qz work create --course "PY101" --code "DOC-312" --name "Documentation officielle Python 3.12"
qz keywords add --target "work:DOC-312" --tags "asyncio,decorator,generator,metaclass"
qz keywords add --target "domain:DEV" --tags "algorithm,complexity,runtime"
qz import examples/python-doc-312.csv --work "DOC-312"
qz run --work "DOC-312" --keywords "asyncio,generator" --lang "en" --batch-size 20
```

### 9.2 Préparation CEH avec examens blancs

La taxonomie fournie contient le domaine, le cours, l'œuvre, les 20 sections, l'examen `CEH-V13`, son blueprint et deux examens blancs.

```bash
qz taxonomy import examples/ceh-312-50.taxonomy.json
qz import examples/ceh-312-50.questions.json --work "CEH-312-50"
qz exam blueprint show --exam "CEH-V13"
qz simu-exam run --code "CEH-BLANC-60"
qz simu-exam report --exam "CEH-V13"
```

### 9.3 Boucle de révision

```bash
qz simu-exam run --code "CEH-BLANC-60"
qz results export ./results/quiz-resultats-20261129-113000.json --filter incorrect_or_dont_know --format json --out ./revision
qz run --file ./revision/quiz-revision-erreurs-incertitudes-20261129-114500.json --presentation recall
```
