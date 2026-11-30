# Journal des modifications

Toutes les évolutions notables du projet sont consignées ici.
Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) · Versionnage : [SemVer](https://semver.org/lang/fr/).

## [Non publié]

Version cible : `2.0.0` (phase 1 — noyau et CLI, voir le [plan projet §7](docs/PLAN-PROJET.md#7-phases-v2-et-suivantes)).

### Ajouté
- Règles métier partagées par le web et la CLI (`src/domain/`) : taxonomie domaine → cours → œuvre → section, mots-clés, examens et blueprint pondéré, tirage reproductible des examens blancs (graine), durée au prorata, modes strict et entraînement, matrice de maîtrise, indice de préparation.
- Formats v2 (`src/formats/`) : validation des questions, de la taxonomie, des examens et des examens blancs ; lecture des fichiers v1 ; CSV v2 protégé contre l'injection de formule.
- CLI **Quizy** (`qz`, alias `quizy` et `quiz-cli`) : `validate`, `taxonomy show`, `exam list / show / blueprint show`, `simu-exam list / show / run / report` ; résultats JSON v2.
- Banque CEH 312-50 : 95 questions, 20 sections, examen `CEH-V13` et 2 examens blancs.
- Application web du socle : fiche d'examen, examens blancs, entraînement par sections, « Je n'en savais rien », marque « À revoir », matrice de maîtrise, historique local.
- Chaîne de sécurité CI/CD : Semgrep, npm audit, Trivy, Gitleaks, CodeQL, OWASP ZAP, OpenSSF Scorecard, validation OpenTofu, SBOM CycloneDX ; Dockerfiles, Docker Compose et OpenTofu (Azure).
- Documentation v2 : cahier des charges consolidé, DAF, DAT et formats 2.1, référence CLI, trajectoire Spring Boot, dossier de sécurité (outils et SBOM, guide CI/CD, modèle de menaces, 6 runbooks, 10 playbooks, Architecture as Code).
- Reprise de la v1 dans `quizy-platform` : charte Git complète (CONTRIBUTING 2.0), wireframes, plan projet, types de documents, guide des réglages GitHub, modèles de tickets et de Pull Request, `.gitattributes`, ce journal.

### Modifié
- Projet académique et **personnel**, mené par un seul auteur (Marcel) : documentation, modèles de tickets et de PR et réglages GitHub adaptés (auto-relecture à froid au lieu de la relecture croisée, aucune approbation requise, pas de `CODEOWNERS`).
- Guide d'utilisation 2.2 : charte UX / UI de la v1 (palette Nextmux, typographie, microcopie au tutoiement, responsive), raccourcis clavier fusionnés, état d'implémentation.
- DAF 2.2 : liens vers les wireframes et le plan projet, état des mises à jour du §14.
- Dependabot vise la branche `develop` ; les mises à jour d'actions utilisent le préfixe `ci`.
- `.gitignore` : fichiers d'éditeurs et de systèmes d'exploitation.

### Corrigé
- Cahier des charges §5 : la ligne « 4 — Spring Boot » était détachée du tableau de la feuille de route.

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
