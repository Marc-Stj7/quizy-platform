# Journal des modifications

Toutes les évolutions notables du projet sont consignées ici.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) · Versionnage : [SemVer](https://semver.org/lang/fr/).

## [Non publié]

### Ajouté
- CLI : `qz init`, création, liste, changement de nom et suppression des domaines, cours, œuvres et sections, mots-clés et glossaire (`qz keywords`), `qz taxonomy import` et `export`. Un parent absent donne la commande à lancer ; une suppression avec contenu demande confirmation ; l'écriture est atomique et protégée par le verrou `.quizy.lock`.
- CLI : `qz exam create` et `delete`, `qz exam blueprint set` et `remove`, `qz simu-exam create` et `delete` (UC-31, UC-32). Un examen se construit groupe par groupe : il reste enregistré mais inutilisable (code 5) tant que ses poids ne font pas 100 %. `simu-exam run` le refuse, `qz validate --all` bloque sa publication et la page Examens ne le propose pas.
- CLI : `qz import` (JSON et CSV v2, fichiers v1) et `qz export questions` (JSON, CSV, fiche Markdown, par œuvre, sections, mots-clés ou examen) (EF-44). `--dry-run` et `--on-duplicate fail|skip|replace` ; une seule erreur et rien n'est écrit ; les nombres de questions suivent. Une banque créée avec la CLI s'ouvre dans le site sans conversion (R-04).
- CLI : sauvegarde automatique de la taxonomie et des banques avant toute commande qui retire ou remplace des données, et `qz backup list` / `restore` pour revenir en arrière. `simu-exam delete` et `exam delete` demandent toujours de retaper le code (ou `--yes`).
- Cours « Test d'intrusion » (677 questions, nouvelle catégorie sur l'accueil) : `PENTEST-DEPART` (25, test de départ), `PENTEST-CEH` (200), `PENTEST-CADRE` (50), `PENTEST-OUTILS` (201) et `PENTEST-CAS` (201).
- Examen `AFP-PE-FOUNDATION` et son examen blanc : 50 questions, 60 minutes, seuil de 70 %. L'ACRC ne publie pas de poids : ils suivent la durée de ses modules de formation. L'examen `CEH-V13` puise aussi dans `PENTEST-CEH`, ce qui permet un examen blanc complet de 125 questions.
- Banques `SYSADMIN-BASES` (200 questions, 8 sections) et `SYSADMIN-PROD` (200 questions, 10 sections) : administration système Linux, domaine `SYS`, nouvelle catégorie sur l'accueil.
- Journal des problèmes rencontrés et des leçons retenues ([`docs/pb4learn.md`](docs/pb4learn.md)) : 17 fiches (CI, Git, réglages GitHub, déploiement).
- Sources du prototype « Banc d'essai CEH » ([`docs/banc-ceh.zip`](docs/banc-ceh.zip)), référence du style d'interface Épuré.
- Cahier des charges 3.1 : décisions **D20** (page Préférences et trois styles d’interface sur un seul jeu de composants : Quizy v1 par défaut, Sobre v2, Épuré) et **D21** (quiz programmés et droits en phase 3 : cadence par défaut de 4 quiz de 15 questions par semaine, programmation selon le rôle, visibilité, accord du propriétaire, copie avec source, réutilisation) ; exigences EF-25 à EF-29, EF-45, EF-55 à EF-61 ; points ouverts P-08 à P-10.
- DAF 2.3 : règles RG-70 à RG-81, cas d’utilisation UC-35, UC-36, UC-49 à UC-51, récits US-49 et US-57 à US-67, matrice des rôles complétée.
- DAT 2.3 : ADR-31 **proposée** (shadcn/ui), avec un essai mesuré hors du dépôt : compatibilité, licences, taille gzip avant et après.
- Wireframes 1.4 : écran 13 (Préférences), écran 14 (programmation d’un quiz) et capture de l’ancienne interface du socle, référence du style Épuré (`docs/wireframes/w-quiz.png`).
- Guide 2.3 : les deux présentations décrites précisément, termes techniques anglais, note personnelle, Préférences (§8), styles d’interface (§7.8).
- Formats 2.3 : champ `note` (note personnelle) dans les paquets de révision, les résultats JSON et CSV et la fiche de révision.

### Modifié
- Chargement à la demande : l'accueil et la page Examens ne lisent plus que `taxonomy.json` à l'ouverture. Les banques d'une catégorie se lisent quand elle est choisie, celles d'un examen blanc ou d'un entraînement quand il est lancé, avec un message de chargement et « Réessayer » en cas d'erreur.
- CLI : la version d'un examen se donne avec `--official-version`, car `--version` affiche celle de `qz` ; `exam blueprint show` donne la somme des poids d'un examen inutilisable.
- Taxonomie : nombre de questions par œuvre et par section (`question_count`), écrit par `npm run count:banks` et contrôlé par `qz validate --all`.
- Cahier des charges 3.0 (version finale, exigences numérotées avec leur état à la v2.0.0), puis 3.1 : R-04 rétabli (« même banque créée en CLI puis jouée dans le web », 🔜) ; EF-43 et EF-44 alignées sur le DAF et la CLI (`run` et `results` en priorité S, EF-45) ; D18 et D19 remises dans l’ordre chronologique.
- Présentations nommées **Interactif** et **Lecture puis réponse** partout ; la réponse de tête devient une option ; « Rappel actif » reste un nom de profil.
- RG-34 : langue des Préférences d’abord, **anglais par défaut**, bascule EN / FR / EN+FR avec `L`.
- RG-42 : le profil Examen blanc affiche les mots-clés « après la réponse » (page de résultats en strict) au lieu de « jamais ».
- En-tête du DAF (décisions D1 à D21), CLAUDE.md (CDC 3.1, RG-01 à RG-81, ADR-01 à ADR-30, R1 à R31), README (versions des documents).
- README : tableau des fonctionnalités aligné sur l'état livré, avec ce qui reste ; version des réglages GitHub corrigée (2.2).
- SECURITY.md §7.1 et réglages DevSecOps 2.3 : cases cochées après lecture des réglages du dépôt par l'API GitHub.
- Code entièrement au format Prettier ; `npm run format:check` fait partie du job `lint` de la CI.

### Corrigé
- CSV : un texte qui commence par une apostrophe suivie de `=`, `+`, `-` ou `@` garde son apostrophe après un export et une réimportation.
- Petits écrans : à 360 px, le menu ne fait plus déborder les pages qui montrent ses quatre liens (Résultats) et l'en-tête tient sur deux lignes au lieu de trois ; la coche d'une carte choisie ne recouvre plus le nombre de questions. À 768 px, l'en-tête reste sur une ligne et la page ne descend plus à l'arrivée de la police.
- Page Examens : le pied de page ne saute plus à l'arrivée des fiches.
- CLI : sous Windows, l'écriture d'un fichier réessaie un instant quand un antivirus ou l'indexation le tient ouvert, au lieu d'échouer (EPERM).
- CLI : les messages d'erreur ne laissent plus passer les séquences de terminal d'un fichier piégé (R14).
- Quiz et correction : le code entre accents graves s'affiche comme du code, comme sur la page Examens (FORMATS §2), au lieu de montrer les accents.
- Examen `CEH-V13` : poids des groupes alignés sur le CEH Exam Blueprint v5.0 d'EC-Council (ils suivaient à peu près la v4.0) ; l'analyse de vulnérabilités (M05) passe du groupe Reconnaissance au groupe Hacking de systèmes. Une même graine ne donne plus le même tirage qu'avant.
- Contraste : le texte secondaire et les états succès, erreur et avertissement atteignent 4,5 : 1 sur les trois fonds, dans les deux thèmes ; un test le vérifie.
- Accueil : la place des cartes est réservée pendant le chargement de la banque, la page ne bouge plus à l'arrivée des questions.
- Image `web` : base officielle `nginx:1.30-alpine-slim` (nginx 1.30.9) au lieu de `nginx-unprivileged`, restée en 1.30.6 ; toujours sans root, avec une configuration explicite (`infra/docker/nginx/nginx.conf`). Exception EX-003 close (6 CVE) et 4 CVE moyennes corrigées.
- `.dockerignore` : les dépendances du poste, l'historique Git et les fichiers locaux n'entrent plus dans le contexte de build.
- Dependabot ne propose plus de version majeure de Node pour les images Docker (le projet suit les LTS).
- CLI : un fichier est contrôlé et lu par le même descripteur, et la lecture s'arrête à 2 Mo même s'il grossit entre-temps ; deux écritures simultanées ne s'écrasent plus (alerte CodeQL `js/file-system-race`).

### Sécurité
- CI : les tests macOS de la CLI ont leur propre job. Quand GitHub manque de machines macOS, `build`, le scan de l'image et le DAST tournent quand même. macOS est testé après chaque fusion et reste obligatoire vers `main`.
- CI : la base de vulnérabilités de Trivy n'est plus retéléchargée à chaque étape (5 fois par run), l'image ZAP est figée par version et empreinte, et Dependabot attend 7 jours avant de proposer une nouvelle version, sauf pour un correctif de sécurité.
- Tests : jsdom 27.4 au lieu de 26, car `parse5` 7 avait une faille haute (GHSA-wp8c-jm64-5g84) qui bloquait le job `sca`. Outil de test seulement, sans effet sur le site ni sur la CLI (ADR-32).

## [2.0.0] — 2026-12-01

Première version publiée de `quizy-platform` : phase 1 (noyau et CLI) et début de la phase 2 (page Examens), voir le [plan projet §7](docs/PLAN-PROJET.md#7-phases-v2-et-suivantes). Site : <https://marc-stj7.github.io/quizy-platform/>.

### Ajouté
- Règles métier partagées par le web et la CLI (`src/domain/`) : taxonomie domaine → cours → œuvre → section, mots-clés, examens et blueprint pondéré, tirage reproductible des examens blancs (graine), durée au prorata, modes strict et entraînement, matrice de maîtrise, indice de préparation.
- Formats v2 (`src/formats/`) : validation des questions, de la taxonomie, des examens et des examens blancs ; lecture des fichiers v1 ; CSV v2 protégé contre l'injection de formule.
- CLI **Quizy** (`qz`, alias `quizy` et `quiz-cli`) : `validate`, `taxonomy show`, `exam list / show / blueprint show`, `simu-exam list / show / run / report` ; résultats JSON v2.
- Banque CEH 312-50 : 95 questions, 20 sections, examen `CEH-V13` et 2 examens blancs.
- Application web du socle : fiche d'examen, examens blancs, entraînement par sections, « Je n'en savais rien », marque « À revoir », matrice de maîtrise, historique local.
- Chaîne de sécurité CI/CD : Semgrep, npm audit, Trivy, Gitleaks, CodeQL, OWASP ZAP, OpenSSF Scorecard, validation OpenTofu, SBOM CycloneDX ; Dockerfiles, Docker Compose et OpenTofu (Azure).
- Documentation v2 : cahier des charges consolidé, DAF, DAT et formats 2.1, référence CLI, trajectoire Spring Boot, dossier de sécurité (outils et SBOM, guide CI/CD, modèle de menaces, 6 runbooks, 10 playbooks, Architecture as Code).
- Reprise de la v1 dans `quizy-platform` : charte Git complète (CONTRIBUTING 2.0), wireframes, plan projet, types de documents, guide des réglages GitHub, modèles de tickets et de Pull Request, `.gitattributes`, ce journal.
- Application v1 comme interface principale : React Router 7 (`HashRouter`), Tailwind CSS 4 (palette Nextmux, police Manrope auto-hébergée), thèmes clair / sombre / système, import / export v1, meilleurs scores, guide intégré.
- Page **Examens** (`#/examens`) : fiche d'examen et couverture de la banque, examens blancs strict et entraînement (graine, chrono global recalculé depuis l'heure réelle), grille de navigation, « À revoir » (F), « Je n'en savais rien » (U), validation en deux temps en correction immédiate, entraînement libre par sections, matrice de maîtrise, score par groupe du blueprint, historique local et indice de préparation.
- Banques v2 issues des 120 questions de la v1 : cours `JAVASCRIPT`, `REACT`, `HTML-CSS` et `CULTURE` (domaines `DEV` et `GEN`), œuvres `<COURS>-BASES`, identifiants v1 conservés.
- Wireframes 1.3 : écrans 10 à 12 (page Examens, examen blanc en cours, résultats d'un examen blanc).
- Scripts `format` et `format:check` (Prettier) ; `lint` refuse tout avertissement.

### Modifié
- Une seule source de questions : `public/banks/` (taxonomie + une banque par œuvre), chargée par `bankService` (seul module réseau, `fetch` injectable) puis convertie par `questionService`.
- Règles métier fusionnées sans doublon : constantes v1 et v2 (`DIFFICULTY_KEYS`, `DEFAULT_PASS_THRESHOLD`, catégorie `ceh`), score v1 et matrice de maîtrise v2, meilleurs scores et historique local dans `storageService`.
- Import : un fichier v1 est reconnu par `version: 1` ou un tableau nu ; identifiants `import-001`, `import-002`… générés s'ils manquent ; CSV v1 à en-têtes français accepté ; limites alignées (2 Mo, 1 000 questions, énoncé 500 caractères).
- CSP : `form-action 'self'` (formulaires de l'application), identique dans `vite.config.js` et SECURITY.md §7.2.
- Formats §9 (vrai format v1), DAT §4.1 (arborescence livrée), README (état du dépôt), CLAUDE.md v2.
- Projet académique et **personnel**, mené par un seul auteur (Marcel) : documentation, modèles de tickets et de PR et réglages GitHub adaptés (auto-relecture à froid au lieu de la relecture croisée, aucune approbation requise, pas de `CODEOWNERS`).
- Guide d'utilisation 2.2 : charte UX / UI de la v1 (palette Nextmux, typographie, microcopie au tutoiement, responsive), raccourcis clavier fusionnés, état d'implémentation.
- DAF 2.2 : liens vers les wireframes et le plan projet, état des mises à jour du §14.
- Dependabot vise la branche `develop` ; les mises à jour d'actions utilisent le préfixe `ci` ; les versions majeures npm sont ignorées et passent par un ticket dédié.
- `.gitignore` : fichiers d'éditeurs et de systèmes d'exploitation.

### Supprimé
- Interface provisoire du socle (`Home`, `Quiz`, `Results`, `Rail`, `styles.css`), remplacée par la page Examens ; `public/questions.json` de la v1 n'est pas repris.

### Corrigé
- Cahier des charges §5 : la ligne « 4 — Spring Boot » était détachée du tableau de la feuille de route.
- CI : scan de l'image web (vulnérabilités et licences) ; le DAST ne bloque plus que sur les règles ZAP classées `FAIL`.

### Sécurité
- Actions GitHub épinglées par empreinte SHA, avec la version en commentaire ; `aquasecurity/trivy-action` en v0.35.0 : en mars 2026, les tags 0.0.1 à 0.34.2 avaient été réécrits pour voler les secrets des pipelines (GHSA-69fq-xp46-6x23, [guide CI/CD §4.1](docs/security/GUIDE-CICD-SECURITE.md)).
- Exception EX-003 consignée au registre : 6 CVE de nginx 1.30.6 dans l'image `web`, fonctions touchées non activées, échéance 31/12/2026.

## Phase 0 — v1 (dépôt `react-quiz-projet`)

Entrées reprises telles quelles du journal de la v1, qui n'a pas été publiée sous un numéro de version dans ce dépôt.

### Ajouté
- Documentation initiale : README, CONTRIBUTING (charte Git), SECURITY (charte DevSecOps), DAF, DAT, wireframes, plan projet.
- Pipeline CI/CD GitHub Actions, CodeQL et Dependabot.
- Modèles de tickets et de Pull Request, fichier CODEOWNERS (retiré en v2 : projet personnel).
- Guide des réglages GitHub DevSecOps (`docs/settings_devsecops.md`).
- DAF 1.1 : configuration de la partie, chronométrage activé / désactivé, présentations Interactif et Lecture puis réponse, correction immédiate ou à la fin, tranches et pauses de 10 minutes, seuil de réussite de 50 %, import / export, horodatage.
- Spécification des formats d'import / export (`docs/FORMATS-IMPORT-EXPORT.md`).
- Guide d'utilisation et charte UX / UI (`docs/GUIDE-UTILISATION.md`).
- Wireframes 1.1 et DAT 1.1 (nouvel état, nouvelles actions, ADR-06 à ADR-09).
- Squelette du projet : Vite, React 18, React Router (`HashRouter`), ESLint, Prettier, Vitest avec couverture (seuil 70 %), politique de sécurité du contenu (CSP) au build.
- Logique métier pure (`src/domain/`) : tirage, mélange avec recalcul de la bonne réponse, tranches, points et bonus, verdict, appréciation, durées et horodatage.
- Reducer `quizReducer` (16 actions, heure passée en paramètre) et `QuizContext`.
- Import des questions (JSON, CSV) et des résultats (JSON, recalculés) ; export des questions et des résultats (JSON, CSV) avec neutralisation des formules.
- Meilleurs scores par catégorie dans le `localStorage`, avec validation.
- Banque de 120 questions en français (4 catégories × 3 difficultés × 10) et fichiers d'exemple dans `examples/`.
- Écrans : accueil en 3 étapes, question (Interactif, Lecture puis réponse), correction immédiate ou à la fin, bilan de tranche, pause, confirmation de sortie, résultats, scores et guide ; thème sombre, navigation au clavier, affichage mobile.
- 127 tests (domaine, reducer, services, parcours complets avec React Testing Library).
- DAT 1.2 : guide « Ajouter un critère » (§4.9) et ADR-10.
- Gestionnaire de thème : Clair, Sombre ou Système, au choix dans l'en-tête, mémorisé dans le navigateur et appliqué avant l'affichage.
- Lien d'évitement « Aller au contenu » pour la navigation au clavier.

### Modifié (design)
- Interface refaite avec Tailwind CSS 4 et la charte Nextmux : vert sapin `#052425`, turquoise `#34867e`, fonds gris-vert, dégradés de marque, police Manrope hébergée localement, arrondis et flous de verre (DAT ADR-11, GUIDE B3).
- Les CSS Modules sont remplacés par des classes Tailwind et des jetons de couleur (variables CSS), communs aux thèmes clair et sombre.

### Modifié
- `SECURITY.md` : risques liés aux fichiers importés et exportés (R8 à R11), exemple `loadHighScores()` aligné sur le top 10 par catégorie.
- Dépendances : Vite 7, Vitest 4 et React Router 7 à la place de Vite 5, Vitest 1 et React Router 6, pour que `npm audit` ne remonte aucune vulnérabilité (ADR-10).
- Formats : chaque réponse d'un résultat exporté contient sa difficulté, pour recalculer les points au réimport.
- `CODEOWNERS` : vrais identifiants GitHub (fichier retiré en v2 : projet personnel).
