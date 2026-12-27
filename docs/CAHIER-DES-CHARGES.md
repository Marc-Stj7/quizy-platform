# Cahier des charges — React Quiz / Quizy (version finale)

> **Nom formel :** Cahier des charges fonctionnel et technique (CDC)
> **Projet :** React Quiz / Quizy — plateforme et ligne de commande de quiz et d'examens blancs
> **Nature :** projet **académique et personnel** · **Auteur :** Marcel (`@Marc-Stj7`)
> **Version :** 3.1 (03/12/2026) — version finale complétée (décisions D20 et D21) ; 3.0 (02/12/2026) établie après la publication de la v2.0.0
> **Statut :** ✅ Validé — document de référence du projet. Toute évolution passe par une décision ajoutée au §11 et une nouvelle version de ce document (§13).
> **Dépôt :** <https://github.com/Marc-Stj7/quizy-platform> · **Site :** <https://marc-stj7.github.io/quizy-platform/>
> **Documents détaillés :** [DAF](DAF.md) · [DAT](DAT.md) · [Formats](FORMATS-IMPORT-EXPORT.md) · [CLI Quizy](CLI.md) · [Wireframes](WIREFRAMES.md) · [Guide](GUIDE-UTILISATION.md) · [Plan projet](PLAN-PROJET.md) · [Sécurité](../SECURITY.md) · [Dossier de sécurité](security/README.md) · [Charte Git](../CONTRIBUTING.md) · [Trajectoire Spring Boot](MIGRATION-SPRING-BOOT.md)

| Version | Date | Changements |
|---------|------|-------------|
| 2.0 | 29/11/2026 | Fusion des 5 documents sources et du prototype CEH |
| 2.1 | 29/11/2026 | Décisions D1 à D13 ; CLI **Quizy** ; examens et examens blancs ; dossier de sécurité ; trajectoire Spring Boot |
| **3.0** | **02/12/2026** | **Version finale** : projet personnel ; exigences numérotées avec leur état à la v2.0.0 ; livrables ; recette ; risques ; décisions D14 à D19 ; points ouverts |
| **3.1** | **03/12/2026** | Décisions **D20** (Préférences et trois styles d'interface) et **D21** (quiz programmés et droits, phase 3) ; nouvelles exigences EF-25 à EF-29, EF-45, EF-55 à EF-61 ; noms des présentations (« Interactif », « Lecture puis réponse ») ; langue des Préférences d'abord, anglais par défaut (RG-34) ; mots-clés dans les examens blancs (RG-42, RG-70) ; R-04 rétabli ; EF-43 et EF-44 alignées sur le DAF et la CLI ; D18 et D19 dans l'ordre chronologique ; points ouverts P-08 à P-10 ; ADR-31 proposée (shadcn/ui) |

**Lecture de l'état :** ✅ livré dans la v2.0.0 (01/12/2026) · 🟡 partiellement livré · 🔜 phase 2 (v2.x) · 📅 phase 3 (v3.x) · ⏳ à faire ou à mesurer.

---

## 1. Présentation du projet

### 1.1 Contexte

React Quiz est né comme un **projet académique** de quiz en React (v1, phase 0). Il est devenu **Quizy**, un outil complet pour réviser et préparer des certifications, développé et maintenu par **un seul auteur**. Le projet met en pratique React, Node.js et les pratiques professionnelles d'ingénierie logicielle : Git, intégration et déploiement continus, DevSecOps, documentation d'architecture.

### 1.2 Objectifs

| # | Objectif | Mesure |
|---|----------|--------|
| O1 | **Réviser efficacement** : savoir *quoi* revoir et *pourquoi* on s'est trompé, pas seulement *combien* on sait | Matrice de maîtrise, « Je n'en savais rien », paquets de révision |
| O2 | **S'entraîner en conditions d'examen** : blueprint, durée, règles de l'épreuve réelle | Examens blancs strict et entraînement, indice de préparation |
| O3 | **Organiser des banques de questions** par domaine, cours, œuvre et section, en deux langues | Format v2, CLI Quizy, validation bloquante |
| O4 | **Démontrer une démarche professionnelle** sur un projet personnel | CI de sécurité complète, documentation d'architecture, releases taguées |
| O5 | À terme, **faire passer des évaluations** à des groupes | Plateforme multi-utilisateurs (phase 3) |

**Principe directeur :** chaque fonctionnalité doit servir l'apprentissage.

### 1.3 Publics et usages

| Usage | Public | Besoin principal | Réglage type |
|-------|--------|------------------|--------------|
| **Personnel** | Autodidacte, candidat à une certification (CEH, CCNA, TOEIC…) | Réviser à son rythme, cibler ses lacunes, simuler l'examen | Révision guidée, puis examen blanc |
| **Scolaire / académique** | Élèves, étudiants, enseignants | Préparer un contrôle, apprendre le vocabulaire d'une discipline, s'auto-évaluer | Rappel actif, tranches de 20, seuil 50 % |
| **Professionnel** *(phase 3)* | Centres de formation, entreprises, établissements | Évaluer une cohorte, planifier, suivre les résultats | Quiz programmé, lien d'accès, correction différée |

### 1.4 Hors périmètre

- Pas de compte ni de serveur avant la phase 3 : les phases 0 à 2 fonctionnent entièrement dans le navigateur et en ligne de commande.
- Pas de reproduction de questions d'examens officiels : les banques sont des contenus d'entraînement rédigés par l'auteur.
- Pas d'application mobile native, pas de paiement, pas de publicité, pas de suivi analytique.
- Pas de prédiction officielle de réussite : l'indice de préparation est une indication d'entraînement (RG-67).

---

## 2. Exigences fonctionnelles

Les règles de gestion détaillées (RG-01 à RG-81), les cas d'utilisation (UC-01 à UC-51) et le backlog (US) sont dans le [DAF](DAF.md). Priorités MoSCoW : **M** (Must), **S** (Should), **C** (Could).

### 2.1 Contenus et banques

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-01 | Hiérarchie **Domaine → Cours → Œuvre → Section**, décrite dans `taxonomy.json` ; la structure doit exister avant l'import des questions (contrôle bloquant) | M | 1 | ✅ |
| EF-02 | Questions à 4 propositions, **bilingues** (EN et FR, au moins une langue complète), avec contexte, explication, difficulté, mots-clés | M | 1 | ✅ format · ⏳ traductions EN |
| EF-03 | **Mots-clés** normalisés rattachés à un domaine, un cours ou une œuvre ; glossaire EN / FR | S | 1 | ✅ format · 🔜 affichage |
| EF-04 | Banques livrées : 120 questions de la v1 (JavaScript, React, HTML et CSS, Culture générale) et CEH 312-50 (95 questions, 20 sections) | M | 1 | ✅ |
| EF-05 | **Examens** : organisme, code officiel, nombre de questions, durée, seuil, langues, règles de passage, **blueprint** pondéré | M | 1 | ✅ · ⏳ pondérations CEH à vérifier |
| EF-06 | **Examens blancs** complets ou partiels, mode **strict** ou **entraînement**, tirage pondéré et **reproductible** (graine), durée au prorata | M | 1 | ✅ |
| EF-07 | **Indice de préparation** sur les 3 derniers examens blancs éligibles (≥ 40 % des questions de l'examen) | S | 1 | ✅ |

### 2.2 Application web

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-10 | Choix d'une **catégorie** (une par cours, dont CEH) ou d'un **fichier importé**, puis réglages et résumé avant lancement | M | 0 | ✅ |
| EF-11 | Réglages : difficulté, nombre de questions, tranches, chronométrage, correction, présentation | M | 0 | ✅ |
| EF-12 | Présentations **Interactif** (énoncé et propositions ensemble) et **Lecture puis réponse** (énoncé seul, puis propositions) ; « Rappel actif » est le nom d'un **profil** (RG-42), pas d'une présentation | M | 0 | ✅ |
| EF-13 | Correction **immédiate** ou **à la fin** | M | 0 | ✅ |
| EF-14 | **Tranches** (20 par défaut) et pause de 10 minutes au plus | M | 0 | ✅ quiz · 🔜 examens blancs |
| EF-15 | Résultat : verdict selon le seuil (50 % par défaut), points et bonus, bilan par tranche, correction détaillée, **meilleurs scores** | M | 0 | ✅ |
| EF-16 | Page **Examens** : fiche d'examen et couverture de la banque, examens blancs, chrono global, grille de navigation, marque **« À revoir »** (`F`) | M | 2 | ✅ |
| EF-17 | Case **« Je n'en savais rien »** (`U`) et **validation en deux temps** | M | 2 | ✅ page Examens · 🔜 quiz de l'accueil |
| EF-18 | **Matrice de maîtrise** (maîtrisé, par chance, confusion, lacune), score par section et par groupe du blueprint | M | 2 | ✅ page Examens |
| EF-19 | **Historique** local des 50 dernières sessions | S | 2 | ✅ page Examens |
| EF-20 | **Ciblage par taxonomie** (sections, mots-clés) et **profils** de réglages sur l'accueil | M | 2 | 🟡 sections dans l'entraînement libre · 🔜 accueil |
| EF-21 | Option **réponse de tête** de la présentation Lecture puis réponse : saisie libre avant d'afficher les propositions (RG-40) | S | 2 | 🔜 |
| EF-22 | **Langue** : celle des Préférences d'abord, **anglais par défaut** (RG-34) ; **bascule EN / FR / EN+FR** pendant la session (`L`) ; **badges de mots-clés** avec définition, y compris dans les examens blancs : après chaque réponse en entraînement, sur la page de résultats en strict (RG-42, RG-70) | M | 2 | 🔜 |
| EF-23 | Raccourcis clavier complets ([Guide §3.2](GUIDE-UTILISATION.md#32-raccourcis-clavier)) | M | 0-2 | 🟡 `R`, `L`, `K`, `G`, `T` à venir |
| EF-24 | Thèmes clair, sombre et système ; charte Nextmux ; responsive de 360 à 1920 px | M | 0 | ✅ |
| EF-25 | **Guide d'usage** intégré (`#/guide`) et **stratégie de lancement** d'un quiz : profil, puis réglages, puis résumé, puis départ ([Guide §1](GUIDE-UTILISATION.md#1-lancer-un-quiz-en-3-étapes)) | S | 0-2 | 🟡 guide, réglages → résumé → départ · 🔜 profils |
| EF-26 | Page **Préférences** (`#/preferences`) : thème, style d'interface, langue par défaut, termes anglais, affichage des mots-clés, présentation et correction par défaut, profil ; mémorisées dans le navigateur (RG-71, D20) | S | 2 | 🔜 |
| EF-27 | Trois **styles d'interface** sur un seul jeu de composants : *Quizy v1* (par défaut), *Sobre v2*, *Épuré* ; pilotés par variables CSS et un attribut sur la page, comme le thème (RG-72, D20, ADR-31 proposée) | S | 2 | 🔜 |
| EF-28 | **Termes techniques** : en affichage français, chaque terme du glossaire est suivi de son terme anglais, avec sa définition au survol, au toucher ou au focus clavier (WCAG 1.4.13) ; option « Afficher les termes anglais » dans les Préférences et case à cocher sur l'interface du quiz (RG-73) | S | 2 | 🔜 |
| EF-29 | **Note personnelle** sur une question, 200 mots au plus, gardée dans le navigateur uniquement ; affichée dans la correction ; incluse dans les exports (paquet de révision, fiche Markdown) (RG-74) | S | 2 | 🔜 |

### 2.3 Données, import et export

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-30 | Horodatage ISO 8601 UTC (avec millisecondes) des sessions, réponses, pauses et exports | M | 0 | ✅ |
| EF-31 | Import **JSON** et **CSV** de questions, au format v2 **et** v1 (tableau nu, `version: 1`, CSV à en-têtes français) | M | 0-1 | ✅ |
| EF-32 | Export des questions et des résultats en JSON et CSV, protégé contre l'injection de formule ; le fichier de résultats JSON doit pouvoir être **réimporté**, avec un score **recalculé** (seuil de 50 % par défaut) | M | 0 | ✅ |
| EF-33 | **Filtres d'export** (erreurs, « Je n'en savais rien », « À revoir ») et **paquet de révision** réimportable | S | 2 | 🟡 « Réviser mes erreurs » dans la page Examens · 🔜 export filtré |
| EF-34 | Fiche de révision **Markdown** et **PDF** ; le PDF est un format d'**export uniquement**, jamais d'import | C | 2 | 🔜 |
| EF-35 | Un seul chemin d'import dans le web (unification des services v1 et des formats v2) | S | 2 | 🔜 |

### 2.4 Ligne de commande Quizy (`qz`)

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-40 | Noms `quizy`, `qz`, `quiz-cli` ; Node.js seul, sans dépendance | M | 1 | ✅ |
| EF-41 | `validate` (fichier ou espace de travail complet), `taxonomy show` | M | 1 | ✅ |
| EF-42 | `exam list / show / blueprint show`, `simu-exam list / show / run / report`, résultats JSON v2 | M | 1 | ✅ |
| EF-43 | Commandes de structure : `init`, `domain`, `course`, `work`, `section`, `keywords` (cible `domain:`, `course:` ou `work:`), `taxonomy import` / `export`, `exam create` / `delete`, `exam blueprint set` / `remove`, `simu-exam create` / `delete`, `backup list` / `restore` ; les domaines, cours et œuvres sont créés **à l'avance** (EF-01) | M | 1 | ✅ Livré (#50, #51) |
| EF-44 | `import` et `export` de questions | M | 1 | ✅ Livré (#52) |
| EF-45 | `run` (quiz en terminal, US-24) et `results` | S | 1 | 🔜 |

### 2.5 Plateforme (phase 3)

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-50 | Rôles **Super Admin**, **Admin** (formateur, établissement), **Utilisateur** (apprenant) | M | 3 | 📅 |
| EF-51 | Organisations, classes, groupes ; assignation d'un quiz à une personne, un groupe ou une classe | M | 3 | 📅 |
| EF-52 | Liens d'accès authentifiés, approbation manuelle facultative, fenêtre fixe ou permanente | M | 3 | 📅 |
| EF-53 | Correction calculée **côté serveur** pour les examens fermés ; demande de détail des erreurs, accordée ou refusée | M | 3 | 📅 |
| EF-54 | Tableaux de bord de suivi des acquis | S | 3 | 📅 |
| EF-55 | **Programmer un quiz** : date, fenêtre, destinataires ; possible pour **tout utilisateur**, avec des restrictions selon son rôle (RG-75, D21) | M | 3 | 📅 |
| EF-56 | L'apprenant **reçoit sa note** à la fin d'un quiz programmé, selon la visibilité des résultats (RG-76) | M | 3 | 📅 |
| EF-57 | **Cadence par défaut** : 4 quiz de 15 questions par semaine, au plus 1 par matière ou domaine, parmi les sujets débloqués ; modifiable par les admins (RG-77, D21) | S | 3 | 📅 |
| EF-58 | **Visibilité** : un élève ou un étudiant voit ce que les admins lui ont fourni, plus ce qu'il ajoute lui-même ; un admin peut fixer une **taxonomie de référence** (RG-78) | S | 3 | 📅 |
| EF-59 | **Contenu d'autrui** : toute modification, correction ou suppression exige l'accord préalable du propriétaire ; le Super Admin peut **copier** un quiz, modifier sa copie et l'intégrer au sien, la copie gardant la référence de sa source (RG-79) | S | 3 | 📅 |
| EF-60 | **Réutilisation** : tout quiz mis à disposition peut être manipulé, stocké ou mélangé avec d'autres, par sélection une par une ou par mixage aléatoire (RG-80) | S | 3 | 📅 |
| EF-61 | **Import d'autres formats** par correspondance de clés vers le format v2, à partir des fichiers de taxonomie (RG-81, P-09) | C | 3 | 📅 |

---

## 3. Exigences non fonctionnelles

| ID | Domaine | Exigence | Vérification | État à la v2.0.0 |
|----|---------|----------|--------------|------------------|
| ENF-01 | Confidentialité | Phases 0-2 : aucune donnée ne quitte l'appareil ; seul `bankService` lit des fichiers statiques | Règle Semgrep `quizy.privacy.fetch-outside-bank-service` | ✅ |
| ENF-02 | Sécurité | Démarche DevSecOps de [SECURITY.md](../SECURITY.md) : risques R1 à R31, codage sécurisé, CSP | CI : Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks, ZAP, Scorecard | ✅ CI verte sur `main` |
| ENF-03 | Chaîne d'approvisionnement | Actions épinglées par SHA, images Docker épinglées, SBOM CycloneDX à chaque release, Dependabot | [Guide CI/CD](security/GUIDE-CICD-SECURITE.md) | ✅ · ⏳ images de l'API et de Compose |
| ENF-04 | Accessibilité | WCAG 2.1 AA ; tout au clavier ; état jamais signalé par la couleur seule ; un contenu affiché au survol, au toucher ou au focus (définitions) se ferme avec `Échap`, reste affiché quand le pointeur passe dessus et ne disparaît pas tant que l'utilisateur ne l'a pas fermé (critère 1.4.13) | Tests RTL, audit Lighthouse | ✅ conception · ⏳ audit à mesurer |
| ENF-05 | Performance | Lighthouse ≥ 90 ; JS initial < 250 Ko gzip (banques chargées à part) | Budget vérifié par le job `build` ; audit avant release | ✅ budget (≈ 97 Ko gzip) · ⏳ Lighthouse |
| ENF-06 | Qualité | Couverture ≥ 70 % global et ≥ 90 % sur `src/domain/` et `src/formats/` ; lint sans avertissement | `npm run coverage`, `npm run lint` | ✅ 273 tests, ≈ 96 % des lignes |
| ENF-07 | Portabilité | Web : Chrome, Firefox, Edge, Safari (2 dernières versions), 360 à 1920 px. CLI : Node.js 24 LTS (22 minimum) sur Windows, macOS, Linux | Job `test-cli` sur 3 OS × Node 22 / 24 | ✅ CLI · ⏳ recette navigateurs |
| ENF-08 | Maintenabilité | `domain/` et `formats/` purs, partagés par le web et la CLI ; règles en tables extensibles (DAT §4.9) | ESLint (`no-restricted-globals`, `no-restricted-imports`) | ✅ |
| ENF-09 | Dépendances | Aucune dépendance sans justification en PR ; mises à jour majeures traitées par un ticket dédié | Dependabot, `npm audit` | ✅ |
| ENF-10 | Traçabilité | Une tâche = un ticket = une branche = une PR ; releases taguées SemVer avec CHANGELOG | [Charte Git](../CONTRIBUTING.md) | ✅ |
| ENF-11 | Données personnelles (phase 3) | Minimisation, hébergement maîtrisé, RGPD ou loi applicable | [SECURITY.md §8](../SECURITY.md#8-données-personnelles-phase-3) | 📅 |

---

## 4. Contraintes techniques

| Sujet | Choix | Référence |
|-------|-------|-----------|
| Front | React 18, Vite 7, React Router 7 (`HashRouter`), Tailwind CSS 4, police Manrope auto-hébergée | DAT §3, ADR-11 |
| Composants d'interface | Composants maison et classes Tailwind ; **shadcn/ui envisagé** pour les trois styles d'interface, sans décision à ce jour | ADR-31 (proposée), P-10 |
| Qualité | Vitest 4, React Testing Library, jsdom, ESLint 9, Prettier 3 | ADR-30 |
| Exécution | Node.js 24 LTS (22 minimum), npm 11 | ADR-29 |
| Données (phases 0-2) | Fichiers JSON versionnés dans `public/banks/` ; historique et scores dans le `localStorage` | ADR-14 |
| Hébergement (phases 0-2) | GitHub Pages, déploiement sur tag `v*.*.*`, CSP en `<meta>` | D7, ADR-21 |
| Plateforme (phase 3) | Node.js + Fastify + PostgreSQL, en conteneurs ; Docker Compose ; cible Azure décrite en OpenTofu | D5, D11, ADR-18 |
| Après le projet | Passage éventuel de l'API à Java + Spring Boot, sans changer le front, les formats ni la base | ADR-22 |
| Formats | Format v2 (snake_case, bilingue) ; fichiers v1 toujours lisibles ; index de réponse dans l'ordre d'origine | ADR-15, ADR-16, [Formats](FORMATS-IMPORT-EXPORT.md) |

---

## 5. Organisation

- **Un seul auteur**, qui tient tous les rôles ([Plan projet §1](PLAN-PROJET.md#1-rôles-et-responsabilités)).
- **Méthode :** Scrum allégé, sprints d'une semaine, tableau Kanban GitHub Projects.
- **Git :** `main` (stable) et `develop` (intégration) protégées ; branches `feature/`, `fix/`, `docs/`, `chore/` ; Conventional Commits en français ; squash vers `develop`, merge commit pour une release vers `main`.
- **Relecture :** auto-relecture à froid de chaque PR ([CONTRIBUTING §5, étape 6](../CONTRIBUTING.md#étape-6--auto-relecture-à-froid)) ; aucune approbation exigée, car GitHub ne permet pas d'approuver sa propre PR.
- **Contrôles obligatoires avant fusion :** `lint`, `test`, `test-cli`, `banks`, `sast`, `sca`, `secrets`, `iac`, `build`, `analyze` ([réglages §8](settings_devsecops.md#8-rendre-la-ci-obligatoire)).

---

## 6. Livrables

| Livrable | Emplacement | État |
|----------|-------------|------|
| Application web | `src/`, publiée sur GitHub Pages | ✅ v2.0.0 |
| CLI Quizy | `cli/` | 🟡 création, import, export, validation, examens blancs · 🔜 `run`, `results` |
| Banques et taxonomie | `public/banks/` | ✅ 6 fichiers valides |
| Tests automatisés | `tests/` | ✅ 273 tests |
| Pipeline CI/CD et sécurité | `.github/workflows/`, `.semgrep/`, `.zap/`, `trivy.yaml`, `.gitleaks.toml` | ✅ |
| Infrastructure | `infra/` (Dockerfiles, Compose, OpenTofu) | ✅ décrite · 📅 déploiement en phase 3 |
| SBOM CycloneDX | Attachés à chaque release GitHub | ✅ |
| Documentation fonctionnelle | CDC (ce document), [DAF](DAF.md), [Wireframes](WIREFRAMES.md), [Guide](GUIDE-UTILISATION.md) | ✅ |
| Documentation technique | [DAT](DAT.md), [Formats](FORMATS-IMPORT-EXPORT.md), [CLI](CLI.md), [Trajectoire Spring Boot](MIGRATION-SPRING-BOOT.md) | ✅ |
| Documentation de sécurité | [SECURITY.md](../SECURITY.md), [dossier de sécurité](security/README.md) : outils et SBOM, guide CI/CD, modèle de menaces, 6 runbooks, 10 playbooks, Architecture as Code | ✅ |
| Gestion de projet | [Plan projet](PLAN-PROJET.md), [Charte Git](../CONTRIBUTING.md), [réglages GitHub](settings_devsecops.md), [CHANGELOG](../CHANGELOG.md) | ✅ |
| Présentation finale (soutenance) | — | ⏳ |

---

## 7. Feuille de route

| Phase | Contenu | Version | État |
|-------|---------|---------|------|
| **0 — MVP web** | Parcours de quiz, 2 présentations, 2 corrections, tranches, import / export v1, meilleurs scores | v1.x | ✅ (dépôt `react-quiz-projet`, repris en v2.0.0) |
| **1 — Noyau & CLI** | Taxonomie, mots-clés, format v2 bilingue, validation, Quizy, examens et examens blancs, banques versionnées, chaîne de sécurité | **v2.0.0** | ✅ publiée le 01/12/2026 · ✅ création, import et export en CLI (v2.1.0) · 🔜 `run`, `results` |
| **2 — Web v2** | Page Examens ✅ ; restent : ciblage par taxonomie, profils, réponse de tête, bascule EN / FR, badges et termes anglais, exports filtrés, Markdown / PDF, tranches dans les examens blancs, Préférences et styles d'interface, notes personnelles | v2.x | 🟡 commencée |
| **3 — Plateforme** | API, PostgreSQL, comptes, rôles, organisations, classes, quiz programmés (cadence, droits, réutilisation, D21), liens d'accès, tableaux de bord | v3.x | 📅 |
| **4 — Spring Boot** *(après le projet)* | Réécriture éventuelle de l'API en Java + Spring Boot | v4.x | 📅 facultatif |

Chaque phase se termine par une release taguée qui respecte les [critères de sécurité d'une release](../SECURITY.md#9-critères-de-sécurité-pour-une-release). Détail des tâches : [Plan projet §7](PLAN-PROJET.md#7-phases-v2-et-suivantes).

---

## 8. Critères de recette

| # | Critère | État à la v2.0.0 |
|---|---------|------------------|
| R-01 | Une session de 100 questions se termine sans erreur dans toutes les combinaisons de modes (présentations × corrections × chronométrages) | 🟡 couvert par les tests de parcours pour les modes v1 · 🔜 chrono global et réponse de tête hors page Examens |
| R-02 | Un examen blanc se tire à l'identique avec la même graine et la même banque | ✅ (tests du domaine et de la CLI) |
| R-03 | Un paquet de révision (erreurs + « Je n'en savais rien ») se rejoue sans modification | 🟡 dans la page Examens · 🔜 export et réimport |
| R-04 | La même banque est **créée avec la CLI** puis jouée dans le web, sans conversion | ✅ création en CLI (EF-43, EF-44), puis lecture par le web : `tests/cli/importExport.test.js` |
| R-05 | Un fichier de résultats retouché à la main ne peut pas afficher un faux « Réussi » | ✅ (réimport recalculé) |
| R-06 | Lighthouse ≥ 90 en performance et en accessibilité | ⏳ à mesurer (point ouvert P-06) |
| R-07 | CI verte sur `main` : aucun résultat bloquant de Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks et ZAP | ✅ ; exception EX-003 (nginx) close le 13/12/2026 |
| R-08 | Couverture ≥ 70 % global et ≥ 90 % sur `domain/` et `formats/` | ✅ ≈ 96 % des lignes |

---

## 9. Risques projet

Les risques de sécurité (R1 à R31) sont dans [SECURITY.md §3](../SECURITY.md#3-analyse-des-risques).

| Risque | Probabilité | Impact | Mesure |
|--------|:-----------:|:------:|--------|
| Charge de travail d'une seule personne | Élevée | Moyen | Priorisation MoSCoW, jalons courts, automatisation plutôt que contrôles manuels |
| Erreur non vue faute de second relecteur | Moyenne | Élevé | Auto-relecture à froid, tests obligatoires, CI de sécurité bloquante |
| Dépendance vulnérable ou compromise | Moyenne | Élevé | Dependabot, `npm audit`, Trivy, actions épinglées par SHA ([RB-03](security/runbooks/RB-03-dependance-vulnerable.md)) |
| Mise à jour majeure qui casse le build | Moyenne | Moyen | Majeures ignorées par Dependabot, traitées par un ticket dédié (D19) |
| Trois styles d'interface à maintenir | Moyenne | Moyen | Un seul jeu de composants, styles par variables CSS (D20) ; tests de parcours communs |
| Bibliothèque d'interface qui alourdit le bundle ou ajoute des dépendances | Moyenne | Moyen | Essai mesuré avant décision (ADR-31) ; budget de 250 Ko gzip contrôlé par le job `build` |
| Contenu de banque erroné | Moyenne | Moyen | Validation bloquante, relecture du fond et de la traduction |
| Perte de travail | Faible | Élevé | Push quotidien, dépôt distant, sauvegarde personnelle |

---

## 10. Arbitrages entre les sources

| Sujet | Sources en désaccord | Choix retenu | Règle |
|-------|---------------------|--------------|-------|
| Seuil de réussite | CDC et DAF : 50 % · Prototype CEH : 70 % | **50 % par défaut**, surchargeable par l'œuvre, l'examen ou le fichier. La banque CEH déclare 70 %. | RG-13 |
| Langue des questions | CDC : EN prioritaire · DAF : français | Format **bilingue**. Langue des **Préférences** d'abord, **anglais par défaut** ; repli sur l'autre langue avec « Traduction indisponible » ; bascule EN / FR / EN+FR avec `L` (3.1). | RG-34 |
| Nom des présentations | v1 : « Lecture puis réponse » · DAF 2.0 : « Rappel actif » | **Interactif** et **Lecture puis réponse** ; la réponse de tête est une option ; « Rappel actif » est un nom de **profil** (3.1). | RG-40, RG-42 |
| Mots-clés en examen blanc | DAF (RG-42) : jamais · besoin : apprendre le vocabulaire | Entraînement : après chaque réponse ; strict : mots-clés et glossaire sur la page de résultats seulement (3.1). | RG-42, RG-70 |
| Interface | D15 : interface v1 seule · besoin : basculer entre v1 et v2 | Un jeu de composants, **trois styles** au choix dans les Préférences ; v1 par défaut (3.1). | D20, RG-72 |
| Cadence des quiz programmés | Demande initiale : 4 quiz par jour · D21 : 4 par semaine | **4 quiz de 15 questions par semaine**, au plus 1 par matière ou domaine, cadence par défaut (3.1). | D21, RG-77 |
| Modifier une réponse | DAF : impossible · Prototype : possible en examen | Correction immédiate : figée après validation. Correction à la fin : modifiable jusqu'à la clôture de la tranche. | RG-08 (modifiée) |
| Validation | DAF : un clic = réponse · CDC : `Entrée` pour valider | **Deux temps** (choisir, puis valider) pour cocher « Je n'en savais rien » avant la correction. | RG-39 |
| Chronométrage | DAF : par question · Prototype : global | **Trois modes** : aucun, par question, global. | RG-04, RG-41 |
| Catégories | DAF : 4 catégories · CDC : domaine / cours / œuvre | Une catégorie v1 devient un **cours** ; ajout du niveau **section**. | RG-31 |
| Stockage | DAF : fichier + `localStorage` · CDC : base de données | Phases 0-2 : **fichiers JSON dans Git** ; phase 3 : PostgreSQL. | ADR-14, ADR-18 |
| Format | DAF : v1 · CDC : bilingue snake_case | **Format v2** ; les fichiers v1 restent lisibles. | ADR-15 |
| Horodatage | Secondes · millisecondes | Export **avec millisecondes** ; l'import accepte les deux. | RG-30 |
| Limites d'import | DAF : 1 Mo, 500 questions | **2 Mo, 1 000 questions**. | RG-21 |
| Historique | Top 10 · dernières tentatives | Les deux : top 10 par catégorie et 50 dernières sessions. | RG-10, RG-45 |

---

## 11. Décisions validées

| # | Décision | Date |
|---|----------|------|
| D1 | Validation en deux temps (RG-39) | 29/11/2026 |
| D2 | Banques en fichiers JSON dans `public/banks/` (ADR-14) | 29/11/2026 |
| D3 | Limites d'import à 2 Mo / 1 000 questions | 29/11/2026 |
| D4 | Difficulté par défaut *moyen* (RG-14) | 29/11/2026 |
| D5 | Phase 3 : Node.js + Fastify + PostgreSQL (ADR-18) ; Spring Boot éventuel après le projet (ADR-22) | 29/11/2026 |
| D6 | Mots-clés visibles « après la réponse » par défaut (RG-46) | 29/11/2026 |
| D7 | Phase 3 en conteneurs ; le mode autonome reste sur GitHub Pages (ADR-21) | 29/11/2026 |
| D8 | CLI nommée **Quizy**, alias `qz` et `quiz-cli` (ADR-23) | 29/11/2026 |
| D9 | Examens et examens blancs (RG-60 à RG-69) | 29/11/2026 |
| D10 | Dépôt public ; Gitleaks lancé en binaire | 29/11/2026 |
| D11 | Infrastructure de référence Docker Compose ; cible cloud Azure (OpenTofu) | 29/11/2026 |
| D12 | Documentation de sécurité et fichiers de configuration prêts à l'emploi | 29/11/2026 |
| D13 | Dossier de sécurité réalisé par l'auteur ; auto-relecture à froid | 29/11/2026 |
| D14 | Projet **académique et personnel**, un seul auteur : aucune approbation exigée, pas de `CODEOWNERS` | 30/11/2026 |
| D15 | L'interface v1 devient l'interface principale ; l'interface du socle devient la page **Examens** | 30/11/2026 |
| D16 | `public/banks/` est la **source unique** des questions : les 120 questions v1 sont converties au format v2 | 30/11/2026 |
| D17 | Actions GitHub épinglées par SHA ; `aquasecurity/trivy-action` jamais en dessous de v0.35.0 (incident GHSA-69fq-xp46-6x23) | 30/11/2026 |
| D18 | Le DAST ne bloque que sur les règles ZAP classées `FAIL` ; les avertissements restent dans le rapport | 30/11/2026 |
| D19 | Mises à jour **majeures** npm ignorées par Dependabot, traitées par un ticket dédié | 01/12/2026 |
| D20 | Page **Préférences** et trois **styles d'interface** sur un seul jeu de composants : *Quizy v1* (par défaut), *Sobre v2*, *Épuré* (reprend, en mieux, l'ancienne interface du banc d'essai CEH), pilotés par variables CSS et un attribut sur la page, comme le thème. **Complète D15** : l'interface v1 reste la principale, les deux autres sont des styles. Direction de design : ludique, simple, peu chargée, éducative ; inspirée de la sobriété de Claude **sans en reprendre l'identité** (ni logo, ni polices sous licence, ni palette identique). Le recours à shadcn/ui n'est pas décidé (ADR-31 proposée, P-10). | 03/12/2026 |
| D21 | **Quiz programmés et droits** (phase 3). Tout utilisateur peut programmer un quiz, avec des restrictions selon son rôle ; sans nouveau rôle : Admin = enseignant, membre administratif, admin d'école ; Utilisateur = élève, étudiant. **Cadence par défaut** : 4 quiz de 15 questions **par semaine**, au plus 1 par matière ou domaine, parmi les sujets débloqués ; les admins peuvent la modifier pour leurs élèves et étudiants. Cette cadence **remplace « 4 quiz par jour »** de la demande initiale. Les élèves et étudiants voient ce que les admins leur ont fourni et peuvent y ajouter leurs propres contenus. Toute action destructive ou modifiante sur le contenu d'autrui exige l'accord préalable du propriétaire ; le Super Admin peut copier un quiz, le modifier et l'intégrer au sien, la copie gardant la référence de sa source. Tout quiz mis à disposition peut être manipulé, stocké ou mélangé. Restent ouverts : P-08. | 03/12/2026 |

---

## 12. Points ouverts

| # | Point | Action | Échéance |
|---|-------|--------|----------|
| P-01 | ✅ Réglé (#47) — pondérations du CEH alignées sur le [CEH Exam Blueprint v5.0](https://cert.eccouncil.org/wp-content/uploads/2024/04/CEH-Exam-Blueprint-v5.pdf) (EC-Council, avril 2024) | Revoir à chaque nouvelle version du blueprint | Fait le 13/12/2026 |
| P-02 | Banques en français seulement, alors que l'anglais est la langue par défaut (RG-34) | Ajouter les traductions EN (EF-02), en commençant par le CEH | Phase 2 |
| P-03 | Contacts d'incident à compléter (runbooks) | Renseigner téléphone, messagerie chiffrée, enseignant référent | Avant v2.1 |
| P-04 | ✅ Clos — exception EX-003 (6 CVE nginx 1.30.6) | Image de base remplacée par l'image officielle `nginx:1.30-alpine-slim` (1.30.9) | Clos le 13/12/2026 |
| P-05 | `.terraform.lock.hcl` absent ; images de l'API et de Compose non épinglées | Générer le verrou OpenTofu ; épingler les images par empreinte | Phase 3 |
| P-06 | Parcours fait le 27/12/2026 sur Chrome 159, Edge 159, Firefox 162 et WebKit 27 (moteur de Safari), à 360, 768, 1280 et 1920 px, sur le site construit en local. Restent : un essai sur un vrai Safari et la mesure Lighthouse en vitesse sur mobile | Mesurer sur le site publié (R-06, ENF-04, ENF-07) | Avant v2.1 |
| P-07 | Deux chemins d'import dans le web (v1 et v2) | Unifier (EF-35) | Phase 2 |
| P-08 | Quiz programmés (D21), non tranché : **obligation** (bloquante, rappel ou simple suivi) ; quiz **identiques pour tous ou tirés par personne** ; **détail des droits** par rôle ; **exception de modération** (retrait d'un contenu signalé, compte supprimé) ; **qui est admin avant la phase 3**. Valeur par défaut proposée, non décidée : l'auteur du dépôt (mainteneur), qui fixe cadence et contenus par des fichiers versionnés et des PR, comme les banques (D2) | Trancher chaque point par une décision D22 et suivantes | Avant la conception de la phase 3 |
| P-09 | Import d'autres formats (EF-61) : forme de la table de correspondance des clés, clés à identifier, validation, limites | Spécifier dans les [Formats](FORMATS-IMPORT-EXPORT.md) | Phase 3 |
| P-10 | shadcn/ui pour les styles d'interface (ADR-31 proposée) | Accepter, adapter ou refuser l'ADR-31 avant de coder EF-27 | Avant EF-27 |

---

## 13. Gestion des évolutions

Ce document est la **version finale** du besoin pour la durée du projet. Une évolution :

1. fait l'objet d'un ticket GitHub ;
2. est ajoutée comme décision D22, D23… au §11, avec sa date ;
3. met à jour l'état des exigences concernées et produit une version 3.2, 3.3… de ce document ;
4. est reportée dans le [DAF](DAF.md) (règles), le [DAT](DAT.md) (architecture) et le [CHANGELOG](../CHANGELOG.md) si elle est livrée.

## 14. Sources fusionnées

| Source | Apport principal |
|--------|------------------|
| Mini cahier des charges « Plateforme & CLI » | Taxonomie, CLI, rappel actif, « Je n'en savais rien », bilinguisme, filtres d'export, rôles |
| DAF 1.1, DAT 1.3, SECURITY.md 1.x (v1) | Parcours de jeu, RG-01 à RG-30, architecture SPA, CI/CD, risques R1 à R11 |
| Prototype « Banc d'essai CEH » ([sources](banc-ceh.zip)) | Chrono global, « À revoir », grille, score par section, révision des erreurs, banque CEH |
| Dépôt `react-quiz-projet` (v1) | Application, 120 questions, charte Git, wireframes, plan projet, réglages GitHub |
| Demandes complémentaires de l'auteur (02 et 03/12/2026) | Notes personnelles, termes techniques anglais, Préférences et styles d'interface, noms des présentations, mots-clés en examen blanc, quiz programmés et droits (D20, D21) |
