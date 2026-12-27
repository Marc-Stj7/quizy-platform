# 🏗️ Dossier d'Architecture Technique (DAT)

> **Nom courant :** Architecture technique et CI/CD
> **Projet :** React Quiz · **Auteur :** Marcel
> **Version :** 2.3 (03/12/2026) : ADR-31 proposée (shadcn/ui, essai mesuré, §11.1) · 2.2 (30/11/2026) : état réel de l'arborescence en v2.0 (§4.1), application v1 reprise et page Examens · 2.1 (29/11/2026) : CLI **Quizy** (`qz`), examens et examens blancs, chaîne de sécurité CI/CD (SAST, SCA, DAST, SBOM, IaC), Docker Compose et cible Azure, front et API sur la même origine, trajectoire Spring Boot (ADR-18 à ADR-28)
> 2.0 (29/11/2026) : noyau partagé web / CLI, banques versionnées, format v2, nouveaux réglages, architecture de la plateforme (phase 3)
> 1.3 (28/11/2026) : Tailwind CSS, palette Nextmux, gestionnaire de thème (ADR-11)
> 1.2 (28/11/2026) : versions mises à jour après `npm audit` (ADR-10), guide « Ajouter un critère »
> 1.1 (27/11/2026) : configuration, tranches, pauses, import / export, horodatage

---

## 1. Objet du document

Le DAT décrit **comment** l'application est construite, testée, sécurisée et déployée. Il complète le [DAF](DAF.md) (**ce que** fait l'application) et le [cahier des charges](CAHIER-DES-CHARGES.md) (**pourquoi**).

Les §2 à §5 et §7 à §10 couvrent les phases 0 à 2. Le §6 décrit l'architecture de la phase 3, **validée** (décision D5) ; l'infrastructure détaillée et ses contrôles de sécurité sont dans [security/architecture/ARCHITECTURE-AS-CODE.md](security/architecture/ARCHITECTURE-AS-CODE.md).

---

## 2. Vue d'ensemble

### 2.1 Phases 0 à 2 — sans serveur

```
┌───────────────────────── Dépôt Git ─────────────────────────┐
│ public/banks/  taxonomy.json + <œuvre>.questions.json       │◀── écrits par Quizy (auteur)
│ src/domain/    règles métier pures   ┐ partagés             │     relus en Pull Request
│ src/formats/   lecture / écriture    ┘ web + CLI            │
│ src/…          application React     cli/  Quizy · qz (Node)  │
└───────────────┬─────────────────────────────┬───────────────┘
                │ npm run build               │ npm link / npm run qz
                ▼                             ▼
┌──────────── Navigateur ────────────┐  ┌──────── Terminal ────────┐
│ SPA React (GitHub Pages, HTTPS)    │  │ qz domain|course|work|…  │
│ fetch taxonomy.json, puis la       │  │ exam · simu-exam · run   │
│ banque de l'œuvre choisie          │  │ fichiers locaux (fs)     │
│ FileReader (import) · Blob (export)│  └──────────────────────────┘
│ localStorage : historique, scores, │
│ thème, profils                     │
└────────────────────────────────────┘
```

Aucun fichier importé, aucun résultat et aucune donnée personnelle ne quitte l'appareil.

### 2.2 Phase 3 — plateforme

```
 Navigateur ──HTTPS──▶ Web (nginx : SPA + proxy /api) ──réseau interne──▶ API (Node.js, Fastify) ──▶ PostgreSQL
                       une seule origine publique          non exposée sur Internet           réseau privé
                                                                 │
                                                                 └──▶ SMTP (notifications)
```

Le front et l'API partagent **la même origine** (ADR-24) : le cookie de session `SameSite=Lax` fonctionne, aucune règle CORS n'est nécessaire, et l'API n'a pas d'adresse publique.

Le mode autonome (GitHub Pages, sans compte) reste disponible : le même code front fonctionne avec un **fournisseur de données local** (fichiers + `localStorage`) ou **distant** (API) (§4.10).

---

## 3. Stack technique

| Couche | Technologie | Version | Justification |
|--------|-------------|---------|---------------|
| Langage | JavaScript ES2022 (TypeScript en option) | — | Maîtrisé par l'auteur |
| Framework UI | React | 18.x | Composants, hooks, écosystème |
| Build | Vite | 7.x | ADR-01, ADR-10 |
| Routage | React Router (`HashRouter`) | 7.x | ADR-06 |
| État | Context API + `useReducer` | — | ADR-02 |
| Styles | Tailwind CSS + variables CSS, police Manrope locale | 4.x / 5.x | ADR-11 |
| Import / export | `FileReader`, `Blob`, `URL.createObjectURL`, CSV maison | — | ADR-07 |
| **CLI** | Node.js : `node:util` (`parseArgs`), `node:readline`, `node:fs/promises`, `node:crypto` | 24 LTS (22 min.) | ADR-13 : aucune dépendance |
| Tests | Vitest + React Testing Library | 4.x / 14.x | ADR-10 ; Vitest teste aussi la CLI |
| Qualité | ESLint (configuration « flat ») + Prettier | 9.x / 3.x | ESLint 8 n'est plus maintenu depuis le 05/10/2024 |
| CI/CD | GitHub Actions | — | |
| Hébergement | GitHub Pages | — | ADR-05 |
| Phase 3 | Node.js 24 LTS, Fastify, PostgreSQL 16, `argon2`, Docker, nginx | 5.x / 16 | ADR-18 à ADR-21, ADR-24 |
| Sécurité CI/CD | CodeQL, Semgrep CE, `npm audit`, Trivy, Gitleaks, OWASP ZAP, OpenSSF Scorecard, `npm sbom` (CycloneDX) | voir [mise en place](security/MISE-EN-PLACE-OUTILS.md) | ADR-25 à ADR-27 |
| Infrastructure | Docker Compose (référence), OpenTofu + Azure (cible cloud) | Compose v2 / OpenTofu 1.8 | ADR-28 |
| *Phase 4 (après le projet)* | *Java LTS (21 ou 25), Spring Boot* | — | *ADR-22* |

---

## 4. Architecture applicative (phases 0 à 2)

### 4.1 Arborescence

```
quizy-platform/
├── public/
│   ├── banks/
│   │   ├── taxonomy.json               # Structure + glossaire (format react-quiz/taxonomy)
│   │   ├── javascript-bases.questions.json  # Une banque par œuvre (format v2)
│   │   └── ceh-312-50.questions.json
│   └── theme-init.js
├── src/
│   ├── domain/                         # PUR : ni React, ni DOM, ni fs (partagé web + CLI)
│   │   ├── constants.js                # SETTINGS, PROFILES, points, durées, limites
│   │   ├── taxonomy.js                 # Noms affichés, nombres de questions, sources de l'accueil
│   │   ├── quizEngine.js               # QUESTION_FILTERS, tirage, mélange, tranches
│   │   ├── scoring.js                  # SCORING_RULES, verdict, appréciation, maîtrise, par section
│   │   ├── exams.js                    # Blueprint, tirage pondéré (RG-63), prorata (RG-62), modes (RG-64),
│   │   │                               # graine (RG-66), indice de préparation (RG-67)
│   │   ├── bank.js                     # Fusion à l'import, filtre à l'export des questions
│   │   ├── structure.js                # Branche, fusion, vocabulaire, suggestions de codes et mots-clés
│   │   ├── random.js                   # Générateur pseudo-aléatoire à graine (mulberry32), mélange
│   │   ├── i18n.js                     # Langue d'affichage, repli (RG-34)
│   │   └── time.js                     # Horodatage, durées, formats
│   ├── formats/                        # PUR : texte ↔ objets validés (partagé web + CLI)
│   │   ├── questionsJson.js            # v2 + conversion v1
│   │   ├── questionsCsv.js
│   │   ├── resultsJson.js              # export + réimport avec recalcul
│   │   ├── resultsCsv.js
│   │   ├── revisionMarkdown.js
│   │   ├── taxonomyJson.js             # Domaines, cours, œuvres, sections, glossaire, examens, examens blancs
│   │   ├── validation.js               # QUESTION_RULES, messages d'erreur
│   │   └── csv.js                      # Lecture / écriture CSV (séparateur ;)
│   ├── context/                        # quizReducer.js, QuizContext.jsx
│   ├── services/                       # Adaptateurs navigateur
│   │   ├── dataProvider.js             # Interface : local (fichiers) ou distant (phase 3)
│   │   ├── bankService.js              # fetch taxonomy.json et banques (cache mémoire)
│   │   ├── importService.js            # FileReader + formats/
│   │   ├── exportService.js            # Blob + nom RG-27 ; PDF via window.print()
│   │   ├── storageService.js           # Historique, meilleurs scores, profils (validés)
│   │   └── themeService.js
│   ├── hooks/                          # useTimer, useGlobalTimer, usePause, useKeyboard, useTheme
│   ├── components/
│   ├── pages/                          # Home, Quiz, Results, Library, History, HighScores, Guide
│   ├── styles/                         # global.css (jetons), ui.js
│   ├── App.jsx
│   └── main.jsx
├── cli/
│   ├── bin/quizy.js                    # Point d'entrée (#!/usr/bin/env node) : quizy, qz, quiz-cli
│   ├── commands/                       # domain, course, work, section, keywords, taxonomy, exam,
│   │                                   # simu-exam, import, export, validate, run, results
│   ├── workspace.js                    # Lecture / écriture atomique de l'espace de travail
│   ├── backup.js                       # Sauvegardes avant une perte de données (R15)
│   ├── terminal.js                     # Affichage, couleurs ANSI, nettoyage des séquences
│   └── runSession.js                   # Boucle de quiz en terminal (réutilise le reducer)
├── api/                                # Phase 3 : API Fastify (openapi.yaml, migrations/ au format Flyway)
├── infra/                              # Dockerfiles, Docker Compose, OpenTofu (Azure)
├── .github/                            # Workflows CI/CD et sécurité, Dependabot
├── .semgrep/  .zap/  .githooks/        # Règles SAST maison, règles DAST, crochet pre-commit
├── tests/                              # Miroir de src/ et cli/ ; tests/fixtures/rules/ (jeux partagés, ADR-22)
└── examples/                           # Fichiers d'import d'exemple
```

> **État en v2.0.** L'arborescence ci-dessus est la cible des phases 1 et 2. Livré aujourd'hui :
> - banques `javascript-bases`, `react-bases`, `html-css-bases`, `culture-bases` (les 120 questions de la v1, domaines `DEV` et `GEN`) et `ceh-312-50` ;
> - `formats/` : `validation.js` (v2 + lecture v1), `questionsCsv.js` (lecture CSV v2 et v1, écriture v2), `revisionMarkdown.js` (fiche d'une banque), `csv.js` ;
> - l'interface v1 (`pages/`, `components/`, `context/`, `hooks/`) et ses services `importService.js`, `exportService.js`, `csv.js` (format v1, à unifier avec `formats/`) ;
> - `services/dataProvider.js` (§4.10), au-dessus de `bankService.js` ;
> - `services/questionService.js` : catégories de l'accueil (une par cours) et questions de la catégorie choisie, converties au format du quiz ;
> - la page **Examens** (`#/examens`) : `pages/ExamsPage.jsx`, `components/exams/`, `hooks/useExamSession.js`, `services/examService.js`.

**Règle d'or :** `src/domain/` et `src/formats/` n'importent **rien** du navigateur ni de Node. Une règle ESLint (`no-restricted-globals`, `no-restricted-imports`) l'impose : `window`, `document`, `localStorage`, `fetch`, `node:*` y sont interdits.

### 4.2 Écrans

```
App
├── Header (thème, langue de l'interface, liens)
├── Routes (HashRouter)
│   ├── HomePage       #/            → TargetPicker (arborescence + sections + mots-clés),
│   │                                  ImportPanel, ProfilePicker, QuizSettings, QuizSummary
│   ├── QuizPage       #/quiz        → ProgressHeader (tranche, question, chrono), ContextBlock,
│   │                                  QuestionCard, RecallInput, AnswerOption × 4, DontKnowToggle,
│   │                                  FlagToggle, LanguageSwitch, KeywordBadges, ValidateBar,
│   │                                  FeedbackPanel, NavigatorGrid, SegmentReview, PauseScreen,
│   │                                  ConfirmModal
│   ├── ResultPage     #/resultats   → Verdict, ScoreSummary, MasteryMatrix, SectionStats,
│   │                                  KeywordStats, Timeline, SegmentStats, ExportMenu,
│   │                                  HighScoreForm, AnswerReview (filtres)
│   ├── LibraryPage    #/bibliotheque → arborescence, nombre de questions, glossaire par œuvre
│   ├── HistoryPage    #/historique  → liste des 50 sessions, actions (revoir, exporter, rejouer)
│   ├── ExamsPage      #/examens     → ExamCard (fiche RG-68, couverture), SimuExamList,
│   │                                  ReadinessPanel (RG-67), lancement d'un examen blanc
│   ├── HighScoresPage #/scores      → CategoryTabs (cours), ScoreTable, ResultImport
│   ├── PrintPage      #/impression  → fiche de révision pour l'export PDF
│   └── GuidePage      #/guide
└── Footer
```

### 4.3 Réglages (`SETTINGS` dans `domain/constants.js`)

| Clé | Valeurs | Défaut | Règle |
|-----|---------|--------|-------|
| `difficulty` | `facile` · `moyen` · `difficile` · `mixte` | `moyen` | RG-14, RG-15 |
| `questionCount` | 10 · 20 · 50 · 100 · 0 (toutes) · 1–1 000 | 10 | RG-01 |
| `segmentSize` | 0 (aucune) · 10 · 20 · 25 | 20 | RG-24 |
| `timerMode` | `off` · `per-question` · `global` | `per-question` | RG-04, RG-41 |
| `globalSecondsPerQuestion` | 30–300 | 60 | RG-41 |
| `feedbackMode` | `immediate` · `end` | `immediate` | RG-19 |
| `presentationMode` | `interactive` · `recall` | `interactive` | RG-17, RG-18 |
| `language` | `en` · `fr` · `both` | RG-34 | RG-34 |
| `allowLanguageSwitch` | booléen | `true` | RG-35 |
| `keywordHints` | `after-answer` · `always` · `never` | `after-answer` | RG-46 |
| `passThreshold` | 0–100 | 50 (ou œuvre / profil / fichier) | RG-13 |

`PROFILES` contient les profils livrés (RG-42) ; une œuvre ajoute les siens via `profiles` dans son fichier.

### 4.4 Modèle d'état (`quizReducer.js`)

```js
const initialState = {
  status: 'idle',          // 'idle' | 'loading' | 'ready' | 'error' | 'active'
                           // | 'segment-review' | 'segment-break' | 'paused' | 'finished'
  taxonomy: null,          // taxonomy.json validé
  source: null,            // { type: 'bank'|'import'|'revision', target, title, questions,
                           //   passThreshold, profiles }
  target: { domain: null, course: null, work: null, sections: [], keywords: [], keywordMode: 'any' },
  settings: { /* §4.3 */ },
  profileCode: null,
  questions: [],           // tirées ; chacune avec displayedOrder
  index: 0,
  phase: 'answering',      // 'statement' (Lecture puis réponse) | 'answering' | 'validated'
  selection: null,         // position affichée sélectionnée, non validée (RG-39)
  questionStartedAt: null, // ms : affichage des propositions
  secondsRemaining: null,  // chrono par question
  globalDeadline: null,    // ms : fin du chrono global, décalée à chaque pause
  language: 'en',
  languageSwitches: 0,
  answers: {},             // { [index]: Answer } — objet car la navigation est libre (RG-08)
  closedSegments: [],      // tranches clôturées (réponses figées)
  startedAt: null,
  pauses: [],              // [{ afterSegment, startedAt, endedAt }]
  pauseStartedAt: null,
  result: null,
};
```

### 4.5 Actions

Toutes les actions qui dépendent de l'heure reçoivent `now` (ADR-09).

| Action | Charge utile | Effet |
|--------|--------------|-------|
| `TAXONOMY_RECEIVED` / `TAXONOMY_FAILED` | `taxonomy` | Chargement initial |
| `SET_TARGET` | `{ domain?, course?, work?, sections?, keywords?, keywordMode? }` | Ciblage |
| `START_SIMU_EXAM` | `simuExam`, `questions`, `coverage`, `seed`, `bankHash`, `now` | Applique les règles du mode (RG-64), verrouille les réglages interdits en strict ; questions tirées par `exams.drawSimuExam()` |
| `SUBMIT_EXAM` | `now` | « Terminer » : fige toutes les tranches et termine (`ended_by: submit`) |
| `SELECT_SOURCE` | `source` | Catégorie de la banque (ses questions arrivent ensuite), fichier importé ou paquet de révision |
| `BANK_RECEIVED` | `category, questions` | Questions de la catégorie choisie ; ignorée si le choix a changé (§4.10) |
| `BANK_FAILED` | `category` | Échec du chargement ; le choix et les réglages sont gardés |
| `APPLY_PROFILE` | `code` | Copie les réglages du profil |
| `UPDATE_SETTINGS` | `{ clé: valeur }` | Validé contre `SETTINGS` ; met `profileCode` à « modifié » |
| `START_QUIZ` | `questions`, `now` | `status = 'active'` ; `globalDeadline` si chrono global |
| `SET_RECALL_TEXT` | `text` | Réponse de tête (≤ 200 car.) |
| `REVEAL_OPTIONS` | `now` | `statement` → `answering`, démarre le chrono par question |
| `SELECT_OPTION` | `position` | Sélection non validée ; en correction à la fin, enregistre directement si la tranche est ouverte |
| `TOGGLE_DONT_KNOW` | — | Refusée si la réponse est figée (RG-36) |
| `TOGGLE_FLAG` | — | Correction à la fin uniquement |
| `VALIDATE` | `now` | Enregistre `Answer` ; correction immédiate : `phase = 'validated'` |
| `SET_LANGUAGE` | `language` | Refusée si `allowLanguageSwitch` est faux ; incrémente `languageSwitches` |
| `GO_TO` | `index` | Correction à la fin, dans la tranche ouverte uniquement |
| `TICK` | `now` | Chrono par question et chrono global, recalculés depuis l'heure réelle |
| `NEXT_QUESTION` | `now` | Suivante, ou `segment-review` (à la fin) / `segment-break`, ou `finished` |
| `CLOSE_SEGMENT` | `now` | Fige la tranche ; `segment-break` ou `finished` |
| `START_PAUSE` / `END_PAUSE` / `CONTINUE` | `now` | `END_PAUSE` décale `globalDeadline` de la durée de pause (RG-26) |
| `ABANDON`, `RESTART`, `LOAD_RESULT` | — | Comme en 1.x |

### 4.6 Réponse enregistrée (`Answer`)

```js
{
  questionId: 'CEH-M03-001',
  segment: 1,
  displayedOrder: [2, 0, 3, 1],  // index d'origine affichés en A, B, C, D
  choiceIndex: 0,                 // index D'ORIGINE (ADR-16) ; null si sans réponse
  correct: true,
  dontKnow: false,
  flagged: false,
  timedOut: false,
  recallText: null,
  language: 'fr',                 // langue affichée à la validation
  seconds: 6,
  points: 25,
  shownAt: '2026-11-29T11:12:04.220Z',
  answeredAt: '2026-11-29T11:12:10.120Z',
}
```

`mastery` n'est pas stocké : `scoring.mastery(answer)` le calcule (RG-37).

### 4.7 Horodatage

| Événement | Champ | Source |
|-----------|-------|--------|
| Début | `startedAt` | `START_QUIZ` |
| Question affichée | `answers[i].shownAt` | `START_QUIZ`, `NEXT_QUESTION`, `REVEAL_OPTIONS` |
| Réponse | `answers[i].answeredAt` | `VALIDATE`, `SELECT_OPTION` (à la fin), `TICK` à 0 |
| Pause | `pauses[].startedAt`, `endedAt` | `START_PAUSE`, `END_PAUSE` |
| Fin | `result.finishedAt` | dernière action de la session |
| Export | `exported_at` | `exportService` |

### 4.8 Minuteurs

- `useTimer` (par question) : actif si `status === 'active'`, `phase === 'answering'` et `timerMode === 'per-question'`.
- `useGlobalTimer` : actif si `timerMode === 'global'` et `status` vaut `active` ou `segment-review`. Affiche `globalDeadline - now`, envoie `TICK`.
- `usePause` : comme en 1.x.
- Tous les calculs partent de l'heure réelle : un onglet en arrière-plan ne fausse rien.

### 4.9 Ajouter un critère

| Je veux ajouter… | Où |
|------------------|----|
| Un réglage | `SETTINGS` dans `domain/constants.js` — apparaît seul dans `QuizSettings`, le guide, la CLI (`run --<clé>`) et la validation des résultats |
| Un profil livré | `PROFILES` dans `domain/constants.js` |
| Un filtre de questions | `QUESTION_FILTERS` dans `domain/quizEngine.js` (sections et mots-clés y sont déjà) |
| Une règle de points | `SCORING_RULES` dans `domain/scoring.js` |
| Une règle de validation d'import | `QUESTION_RULES` dans `formats/validation.js` (web et CLI en profitent) |
| Un filtre d'export | `EXPORT_FILTERS` dans `formats/resultsJson.js` |
| Une langue | Hors périmètre : suffixes `_en` / `_fr` figés par le format v2 |

### 4.10 Fournisseur de données

`services/dataProvider.js` expose une interface unique : `getTaxonomy()`, `getQuestions(workCode)`, `saveSession(result)`, `listSessions()`, `getHighScores(course)`.

- **Local** (phases 0-2) : `bankService` + `storageService`.
- **Distant** (phase 3) : appels à l'API.

Les écrans passent par `questionService` et `examService`, qui n'appellent que `dataProvider` : passer à la phase 3 ne touche pas aux écrans.

**Livré :** `getTaxonomy()` et `getQuestions(workCode)`. L'historique et les meilleurs scores passent encore directement par `storageService`.

**Lecture à la demande (ADR-03) :**

| Moment | Fichiers lus |
|--------|--------------|
| Ouverture de l'accueil ou de la page Examens | `taxonomy.json` seulement (`question_count` donne les nombres affichés) |
| Choix d'une catégorie | Banques des œuvres de ce cours (`loadCategory`) |
| Lancement d'un examen blanc | Banques de ses `source_works` (`loadExamBanks`) |
| Lancement d'un entraînement libre | Banque de l'œuvre |

- Un fichier n'est lu qu'une fois par visite. Après une erreur, le cache est vidé : « Réessayer » relit aussi la taxonomie.
- Si plusieurs catégories sont choisies à la suite, seules les questions du dernier choix sont gardées (`BANK_RECEIVED` porte sa catégorie).
- La couverture d'un examen se calcule avec `coverageFromCounts`. Avec un sélecteur par mots-clés, le nombre affiché est un minimum (« au moins »).

---

## 5. Architecture de la CLI

### 5.1 Principe

- Nom : **Quizy** ; commandes `quizy`, `qz` (alias court) et `quiz-cli` (compatibilité avec le cahier des charges) (ADR-23).
- `cli/` réutilise `src/domain/` et `src/formats/` : **les mêmes règles** valident un fichier et tirent un examen blanc dans le web et dans le terminal.
- Le projet est en `"type": "module"` ; `package.json` déclare `"bin": { "quizy": "cli/bin/quizy.js", "qz": "cli/bin/quizy.js", "quiz-cli": "cli/bin/quizy.js" }`.
- Lancement : `npm run qz -- <commande>` dans le dépôt, ou `npm link` puis `qz <commande>`.

### 5.2 Espace de travail

- Par défaut `public/banks/` (le web lit directement ce que la CLI écrit). Modifiable par `--workspace` ou `QUIZY_WORKSPACE` (`QUIZ_WORKSPACE` accepté).
- Contenu : `taxonomy.json` + un fichier `<code-œuvre-en-minuscules>.questions.json` par œuvre.
- Écriture **atomique** : écriture dans un fichier temporaire du même dossier, puis `rename`, réessayé moins d'une seconde si Windows tient le fichier ouvert (antivirus, indexation). Un verrou (`.quizy.lock`) empêche deux écritures simultanées.
- `editTaxonomy()` (`cli/workspace.js`) est le seul chemin d'écriture : verrou, lecture, modification, validation, écriture. Les règles de structure sont dans `domain/structure.js` (pur) : branche à supprimer, fusion, vocabulaire hérité.
- **Sauvegarde avant perte** : si `losesData()` (`domain/loss.js`, pur) trouve une donnée retirée ou remplacée, `editTaxonomy()` copie d'abord la taxonomie et les banques avec `saveBackup()` (`cli/backup.js`). Si la copie échoue, rien n'est écrit. Le contrôle est dans le seul chemin d'écriture : une nouvelle commande est protégée sans rien ajouter. Les 30 dernières copies restent dans `~/.quizy/sauvegardes/`, hors de `public/`, qui est publié. `qz backup restore` les remet en place.
- Cette validation accepte un examen en construction, dont le blueprint est vide ou ne fait pas 100 % : il est enregistré mais inutilisable (UC-31, code 5). `qz validate` reste strict, ce qui bloque sa publication en CI, et la page Examens ne le propose pas (`examService`).
- Les fichiers sont formatés de façon stable (clés ordonnées, 2 espaces) pour des diffs Git lisibles.

### 5.3 Session en terminal (`qz run`, `qz simu-exam run`)

`runSession.js` pilote **le même `quizReducer`** que le web : les règles (validation en deux temps, tranches, pauses, chronos) sont identiques. `terminal.js` gère l'affichage et le clavier (`readline` en mode brut). Le résultat est enregistré en JSON v2 dans `./results/`.

### 5.4 Codes de sortie

| Code | Signification |
|------|---------------|
| 0 | Succès |
| 1 | Erreur d'utilisation (option manquante ou inconnue) |
| 2 | Données invalides (validation, RG-23) |
| 3 | Référence inconnue (RG-31 : domaine, cours, œuvre, section) |
| 4 | Erreur d'entrée / sortie (fichier, verrou) |
| 5 | Examen inutilisable (blueprint ≠ 100 %, aucune question disponible) |
| 130 | Interrompu (Ctrl+C) |

Référence complète : [CLI.md](CLI.md).

---

## 6. Architecture de la plateforme (phase 3)

### 6.1 Composants

| Composant | Choix proposé | Rôle |
|-----------|---------------|------|
| API | Node.js 24 LTS + Fastify (schémas JSON intégrés, validation Ajv) | REST JSON sous `/api/v1` |
| Base | PostgreSQL 16 | Données des organisations |
| Migrations | Fichiers SQL versionnés | Schéma reproductible |
| Authentification | Session serveur, cookie `HttpOnly; Secure; SameSite=Lax`, mots de passe en `argon2id` | ADR-19 |
| SSO (option) | OpenID Connect (Google Workspace, Microsoft Entra ID) | US-48 |
| E-mails | SMTP | Notifications (approbations, demandes de détail) |
| Front en production | Conteneur nginx non privilégié : sert la SPA et relaie `/api` vers l'API | ADR-24 |
| Déploiement | Docker Compose (référence : poste, serveur d'établissement) ; Azure Container Apps + PostgreSQL Flexible Server (cible cloud, OpenTofu) | ADR-21, ADR-28 |
| Contrat d'API | `api/openapi.yaml` (OpenAPI 3.1), écrit avant le code ; tests de conformité | ADR-22 |
| Migrations | Fichiers SQL `api/migrations/V001__init.sql`… (convention Flyway), appliqués par un petit script Node | ADR-22 |

### 6.2 Principales routes

| Méthode et route | Rôle minimal | Usage |
|------------------|--------------|-------|
| `POST /auth/login`, `POST /auth/logout`, `POST /auth/register` | — | Session |
| `GET /taxonomy`, `GET /works/:code/questions` | Utilisateur | Banques (sans bonnes réponses si quiz fermé) |
| `POST /organizations`, `POST /organizations/:id/admins` | Super Admin | UC-44 |
| `POST /classes`, `POST /groups`, `POST /classes/:id/members` | Admin | UC-41 |
| `POST /quizzes`, `POST /quizzes/:id/assignments` | Admin | UC-45 |
| `POST /assignments/:id/links` | Admin | UC-46 |
| `GET /links/:token` → `POST /links/:token/requests` | Utilisateur | UC-46, UC-42 |
| `POST /access-requests/:id/decision` | Admin | UC-42 |
| `POST /attempts`, `POST /attempts/:id/answers`, `POST /attempts/:id/submit` | Utilisateur | Passage, correction serveur |
| `POST /attempts/:id/detail-request`, `POST /detail-requests/:id/decision` | Utilisateur / Admin | UC-47, UC-48 |
| `GET /reports/...`, `GET /exports/...` | Admin | UC-43 |

### 6.3 Règles techniques de la plateforme

- **Multi-organisation** : chaque table métier porte `organization_id` ; chaque requête passe par une fonction d'autorisation qui vérifie rôle **et** organisation (ADR-20). Tests automatisés d'accès croisé.
- **Correction côté serveur** : pour un quiz programmé, l'API n'envoie jamais `correct_answer_index` ni l'explication avant la fin de la tentative, et jamais en visibilité *score seul* (RG-55).
- **Liens d'accès** : jeton aléatoire de 32 octets (`crypto.randomBytes`), stocké **haché** (SHA-256), révocable, avec fenêtre et nombre de tentatives.
- **Heure de référence** : celle du serveur (fenêtres, chronos, horodatage) ; le client n'affiche que des comptes à rebours.
- **Examens blancs programmés** : tirage (RG-63) et chrono faits par le serveur ; la graine n'est jamais envoyée au client.
- **Journal d'audit** : table en ajout seul, consultable par les admins de l'organisation.

---

## 7. Environnements

| Environnement | Déclencheur | URL | Usage |
|---------------|-------------|-----|-------|
| Local | `npm run dev` · `npm run cli -- …` | `http://localhost:5173/quizy-platform/` | Développement |
| Intégration | Push sur `develop` | Artefact `dist` de la CI | Vérification du build |
| Production (autonome) | Tag `v*.*.*` sur `main` | `https://marc-stj7.github.io/quizy-platform/` | Version livrée |
| *Recette plateforme* | *Phase 3* | *à définir* | *Tests d'intégration API + base* |

---

## 8. Pipeline CI/CD

Détail complet, lecture des rapports et durcissement : [GUIDE-CICD-SECURITE.md](security/GUIDE-CICD-SECURITE.md). Fichiers : [`.github/workflows/`](../.github/workflows/).

```
 Pull Request / push
   ├─ qualité   : lint · test (web) · test-cli (Linux, Windows ; macOS après fusion et vers main) · banks (qz validate --all)
   ├─ SAST      : CodeQL (codeql.yml) · Semgrep CE
   ├─ SCA       : npm audit · Trivy (dépendances + licences)
   ├─ secrets   : Gitleaks (historique complet)
   └─ IaC       : Trivy config (Dockerfile, Compose, OpenTofu) · tofu validate
                         │ tout est vert
                         ▼
                   build + SBOM CycloneDX
                         │
                   image : web.Dockerfile + Trivy image + SBOM de l'image
                         │
                   DAST : OWASP ZAP baseline sur l'image web (nginx + SPA, en-têtes réels)
                         │ tag v*.*.*
                         ▼
                   deploy GitHub Pages + SBOM attachés à la release
 Chaque semaine : CodeQL, Trivy sur main, ZAP sur la production, OpenSSF Scorecard
```

| Job | Outil | Bloquant si |
|-----|-------|-------------|
| `lint`, `test`, `test-cli`, `banks` | ESLint, Vitest, Quizy | Une erreur, couverture < 70 % (≥ 90 % sur `domain/` et `formats/`) |
| `sast` | Semgrep CE (+ CodeQL dans `codeql.yml`) | Un résultat de niveau `error` |
| `sca` | `npm audit`, Trivy fs | Vulnérabilité haute ou critique **corrigeable** ; licence interdite |
| `secrets` | Gitleaks | Un secret |
| `iac` | Trivy config, `tofu validate` | Mauvaise configuration haute ou critique ; fichier OpenTofu invalide |
| `build` | Vite, `npm sbom` | Échec du build ; JS initial > 250 Ko gzip |
| `dast` | OWASP ZAP baseline | Une règle classée `FAIL` dans `.zap/rules.tsv` |
| `image` | Trivy image | Vulnérabilité haute ou critique corrigeable dans l'image |
| `deploy` | GitHub Pages | — |

## 9. Exigences non fonctionnelles

| Exigence | Cible | Vérification |
|----------|-------|--------------|
| Performance | Lighthouse ≥ 90 | Audit avant release |
| Bundle | JS initial < 250 Ko gzip ; banques chargées à la demande | Rapport `vite build` + job `build` |
| Import | 1 000 questions validées en < 300 ms (web et CLI) | Test de performance Vitest |
| CLI | `validate` d'une banque de 1 000 questions en < 1 s | Test Vitest |
| Compatibilité web | Chrome, Firefox, Edge, Safari (2 dernières versions) | Tests manuels |
| Compatibilité CLI | Node 22 et 24 LTS sur Windows, macOS, Linux | Matrice CI (3 OS) sur le job `test` |
| Responsive | 360 à 1 920 px | Outils développeur |
| Accessibilité | WCAG 2.1 AA, 100 % clavier | Lighthouse + parcours clavier |
| Confidentialité (phases 0-2) | Aucun envoi de données | Revue : aucun `fetch` hors `bankService` |
| *Disponibilité (phase 3)* | *99 % sur les heures de cours* | *Supervision* |

---

## 10. Conventions de code

- Composants en **PascalCase**, hooks préfixés par `use`, commandes CLI en minuscules (`commands/keywords.js`).
- Aucune logique métier dans les composants ni dans les commandes CLI : elle vit dans `domain/`, `formats/` ou le reducer.
- Couleurs par jetons uniquement (`bg-surface`, `text-ink`, `text-ok`, `text-bad`, `text-unsure`) ; pas de variante `dark:`.
- Tests en miroir : `tests/domain/scoring.test.js`, `tests/cli/import.test.js`.
- Textes de l'interface en français ; contenu des questions en EN / FR selon le fichier.

---

## 11. Décisions d'architecture (ADR)

| N° | Décision | Statut | Raison |
|----|----------|--------|--------|
| ADR-01 à ADR-11 | Voir DAT 1.3 (Vite, Context + reducer, JSON statique, `localStorage`, GitHub Pages, `HashRouter`, CSV maison, domaine pur, `now` en paramètre, versions après audit, Tailwind) | Acceptées | — |
| ADR-03 *(révisée)* | Questions en JSON statique, **une banque par œuvre** dans `public/banks/`, chargée à la demande | Proposée | La banque unique v1 grossirait avec chaque œuvre ; le chargement à la demande garde un démarrage rapide |
| ADR-12 | `src/domain/` et `src/formats/` **partagés** entre le web et la CLI, sans dépendance au navigateur ni à Node | Proposée | Une seule implémentation des règles ; la CLI et le web ne peuvent pas diverger |
| ADR-13 | CLI **sans dépendance** (`parseArgs`, `readline`) plutôt que Commander / Inquirer | Proposée | Surface d'attaque minimale ; besoins couverts par Node 20 |
| ADR-14 | Banques en **fichiers JSON versionnés dans Git** en phases 1-2, plutôt que SQLite | Proposée (D2) | Le web les lit sans conversion ; chaque modification passe en PR et se relit ; pas de base à installer |
| ADR-15 | Format v2 **à plat** (`question_en`, `question_fr`), `snake_case`, conforme au cahier des charges ; v1 importable | Proposée | Conformité au schéma du CDC ; colonnes CSV directes ; deux langues suffisent jusqu'à la phase 3 |
| ADR-16 | Index de réponse **dans l'ordre d'origine**, ordre affiché stocké à part (`displayed_order`) | Proposée | Un résultat reste interprétable quel que soit le mélange ; recalcul fiable |
| ADR-17 | **Validation en deux temps** | Proposée (D1) | Rend « Je n'en savais rien » fiable en correction immédiate (CDC §10) |
| ADR-18 | Phase 3 : API **Node.js + Fastify** et **PostgreSQL** | Acceptée (D5) | Même langage que le front et la CLI ; Fastify valide les entrées par schéma sans dépendance supplémentaire ; PostgreSQL gère bien les relations organisations / classes / tentatives |
| ADR-19 | Session serveur en cookie `HttpOnly` plutôt que JWT dans `localStorage` | Acceptée | Jeton inaccessible au JavaScript (XSS), révocation immédiate |
| ADR-20 | Multi-organisation par `organization_id` et contrôle d'autorisation centralisé | Acceptée | Un seul déploiement pour plusieurs établissements ; tests d'accès croisé systématiques |
| ADR-21 | Phase 3 en conteneurs ; le mode autonome reste sur GitHub Pages | Acceptée (D7) | GitHub Pages ne peut pas héberger d'API ; l'usage personnel reste gratuit et sans compte |
| ADR-22 | Préparer un passage éventuel à **Spring Boot** après le projet : contrat OpenAPI, migrations SQL au format Flyway, jeux de tests de règles en JSON partagés, hachages `argon2id` au format PHC | Acceptée | Le front, les formats et la base restent inchangés si l'API est réécrite en Java ; voir [MIGRATION-SPRING-BOOT.md](MIGRATION-SPRING-BOOT.md) |
| ADR-23 | CLI nommée **Quizy**, alias `qz` et `quiz-cli` | Acceptée (D8) | Nom de produit court ; `qz` pour l'usage quotidien ; `quiz-cli` garde la syntaxe du cahier des charges |
| ADR-24 | Front et API sur **la même origine** (nginx sert la SPA et relaie `/api`) | Acceptée | Cookie `SameSite=Lax` utilisable, pas de CORS, API sans adresse publique ; GitHub Pages et une API sur un autre domaine auraient imposé des cookies `SameSite=None` |
| ADR-25 | **Trivy** comme scanner unique pour les dépendances, les licences, les images et l'IaC | Acceptée | Un seul outil à apprendre, rapports SARIF, lit `package-lock.json` et les SBOM ; alternatives : OSV-Scanner, Grype, Checkov |
| ADR-26 | SAST : **CodeQL** (analyse de flux) + **Semgrep CE** (règles maison lisibles) | Acceptée | Complémentaires ; tous deux gratuits en dépôt public |
| ADR-27 | SBOM au format **CycloneDX**, généré par `npm sbom` (et Trivy pour les images) | Acceptée | Format OWASP orienté sécurité, intégré à npm ≥ 9.5, sans dépendance |
| ADR-28 | Infrastructure : **Docker Compose** comme référence, **Azure** (OpenTofu) comme cible cloud | Acceptée (D11) | Compose fonctionne sur un poste ou un serveur d'établissement sans compte cloud ; Azure for Students permet un déploiement gratuit ; OpenTofu est la version libre de Terraform |
| ADR-29 | **Node.js 24 LTS** (22 minimum) au lieu de Node 20 | Acceptée | Node 20 est en fin de vie depuis le 30/04/2026 : plus de correctifs de sécurité. Node 24 est maintenu jusqu'en avril 2028 ; Vitest 4, Vite 7 et Fastify 5 le prennent en charge. La CI teste 22 et 24. |
| ADR-30 | **ESLint 9** (configuration `eslint.config.js`) au lieu d'ESLint 8 ; la pureté de `domain/` et `formats/` est imposée par `no-restricted-globals` et `no-restricted-imports` | Acceptée | ESLint 8 est en fin de vie ; la règle d'or du §4.1 devient un contrôle automatique |
| ADR-31 | **shadcn/ui** (composants copiés dans le dépôt, sur primitives Radix et Tailwind 4) pour les trois styles d'interface (D20, EF-27) | **Proposée** — non décidée (CDC P-10) | Styles par variables CSS, comme nos jetons ; primitives accessibles (focus, `Échap`, WCAG 1.4.13). Coût mesuré : +44 % de JS initial et environ 250 paquets de plus dans le verrou si l'on garde la configuration par défaut. Détail : §11.1 |
| ADR-32 | **jsdom 27** pour l'environnement des tests, au lieu de jsdom 26 | Proposée | jsdom 26 dépend de `parse5` 7, touché par une faille haute (GHSA-wp8c-jm64-5g84, déni de service) corrigée seulement en `parse5` 8.1.1 ; jsdom 27.4 est la plus petite version majeure qui l'apporte. Ruptures lues : Node 20.19, 22.12 ou 24 au minimum (la CI utilise des versions plus récentes), nouveau moteur de sélecteurs CSS, `click()` envoie un `PointerEvent`. Outil de développement seulement : ni le site ni la CLI ne changent, et les tests passent sans modification. |

### 11.1 ADR-31 en détail : shadcn/ui (proposée)

**Contexte.** D20 demande trois styles d'interface (*Quizy v1*, *Sobre v2*, *Épuré*) sur un seul jeu de composants, et l'auteur a envisagé Tailwind + shadcn/ui. La décision dépend de la compatibilité avec la pile (React 18.3.1, Tailwind CSS 4.3, Vite 7, CSP) et du budget de 250 Ko gzip de JS initial (ENF-05).

**Essai (03/12/2026).** Copie de `develop` dans un dossier temporaire **hors du dépôt**, supprimé ensuite. `shadcn@4.23.1 init` (modèle `vite`, base `radix`, préréglage *Nova*), puis `shadcn add tooltip dialog switch` ; les 4 composants (bouton, bulle, fenêtre, interrupteur) sont affichés dans l'application pour être inclus dans le bundle ; tailles mesurées avec `gzip` comme le job `build`.

| Mesure | Avant (`develop`) | Après (4 composants) | Écart |
|--------|------------------:|---------------------:|------:|
| JS initial, gzip | 96 539 o (≈ 94 Ko) | 139 095 o (≈ 136 Ko) | +42 556 o (**+44 %**) |
| CSS, gzip | 8 138 o | 12 168 o | +4 030 o (+50 %) |
| Paquets dans `package-lock.json` | 457 | 709 | +252 |

Le budget de 250 Ko reste respecté (≈ 136 Ko), mais l'essai consomme à lui seul près d'un cinquième du budget.

**Compatibilité constatée.**

| Point | Résultat |
|-------|----------|
| Tailwind CSS 4 | ✅ Détecté par `shadcn init` (« Found v4 ») ; configuration par variables CSS (`@theme`), comme nos jetons |
| React 18.3.1 | ✅ `radix-ui` et `lucide-react` acceptent React 16.8 à 19 (`peerDependencies`) ; le build passe ; 272 tests sur 273 passent, le seul échec vient de l'interrupteur d'essai affiché sur toutes les pages (deux éléments `switch` au lieu d'un), pas d'une incompatibilité |
| Vite 7 | ✅ À condition d'ajouter l'alias `@` (`jsconfig.json` et `resolve.alias`), absent aujourd'hui |
| CSP (`style-src 'self' 'unsafe-inline'`, `script-src 'self'`) | ✅ Aucun script en ligne ; les styles en ligne de Radix sont déjà autorisés |
| ESLint (`--max-warnings 0`) | ❌ 4 erreurs (`React` importé sans usage) et 1 avertissement (`react-refresh` : `buttonVariants` exporté d'un `.jsx`) : le code généré doit être adapté à nos règles |
| Fichier CSS | ⚠️ `init` a modifié un autre fichier CSS que `src/styles/global.css` : chemin à corriger dans `components.json` |
| Police | ⚠️ `init` ajoute la police **Geist** et remplace `--font-sans` : à retirer pour garder Manrope (Guide §7.3) |
| Dépendances d'exécution | ⚠️ `shadcn` (le CLI, 32 dépendances directes) est ajouté aux `dependencies` pour une seule feuille CSS ; `cn` remplace `clsx` + `tailwind-merge` |

**Licences des dépendances ajoutées.**

| Paquet | Version essayée | Licence |
|--------|-----------------|---------|
| `radix-ui` | 1.8.1 | MIT |
| `class-variance-authority` | 0.7.1 | Apache-2.0 |
| `cn` | 0.5.2 | MIT |
| `lucide-react` | 1.87.0 | ISC |
| `tw-animate-css` | 1.4.0 | MIT |
| `shadcn` (CLI) | 4.23.1 | MIT |
| `@fontsource-variable/geist` | 5.3.0 | OFL-1.1 (à retirer) |

Toutes ces licences sont compatibles avec un dépôt public et la politique de [SECURITY.md](../SECURITY.md).

**Avis.** shadcn/ui est **compatible** avec la pile, mais pas en configuration par défaut. Deux options :

1. **shadcn/ui « à la carte » (recommandé si l'on veut des primitives prêtes)** : copier seulement les composants utiles (bulle ou *popover* pour les définitions, fenêtre, interrupteur) ; dépendances limitées à `radix-ui`, `class-variance-authority` et `cn` ; ni `shadcn` en dépendance d'exécution, ni Geist ; code adapté à ESLint ; variables de shadcn (`--primary`, `--background`…) branchées sur nos jetons pour que les trois styles s'appliquent partout. Coût attendu : nettement moins que les 42 Ko mesurés, à vérifier par le job `build`.
2. **Tailwind seul, composants maison sur variables CSS** (alternative sans dépendance) : les trois styles ne changent que des variables CSS et un attribut `data-ui` sur `<html>`, comme le thème ; aucun ajout au bundle ; les comportements d'accessibilité (focus piégé, `Échap`, WCAG 1.4.13) sont à écrire et à tester nous-mêmes, comme `ConfirmModal` aujourd'hui.

Point d'attention pour les définitions des termes (EF-28) : la bulle (*tooltip*) de Radix ne s'ouvre pas au toucher. Il faut une bulle qui s'ouvre au clic, au toucher et au focus (*toggletip* ou *popover*), quelle que soit l'option.

**Décision attendue** : P-10 du cahier des charges, avant de coder EF-27.
