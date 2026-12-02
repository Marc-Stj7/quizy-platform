# Cahier des charges — React Quiz / Quizy (version finale)

> **Nom formel :** Cahier des charges fonctionnel et technique (CDC)
> **Projet :** React Quiz / Quizy — plateforme et ligne de commande de quiz et d'examens blancs
> **Nature :** projet **académique et personnel** · **Auteur :** Marcel (`@Marc-Stj7`)
> **Version :** 3.0 (02/12/2026) — **version finale**, établie après la publication de la v2.0.0
> **Statut :** ✅ Validé — document de référence du projet. Toute évolution passe par une décision ajoutée au §11 et une nouvelle version de ce document (§13).
> **Dépôt :** <https://github.com/Marc-Stj7/quizy-platform> · **Site :** <https://marc-stj7.github.io/quizy-platform/>
> **Documents détaillés :** [DAF](DAF.md) · [DAT](DAT.md) · [Formats](FORMATS-IMPORT-EXPORT.md) · [CLI Quizy](CLI.md) · [Wireframes](WIREFRAMES.md) · [Guide](GUIDE-UTILISATION.md) · [Plan projet](PLAN-PROJET.md) · [Sécurité](../SECURITY.md) · [Dossier de sécurité](security/README.md) · [Charte Git](../CONTRIBUTING.md) · [Trajectoire Spring Boot](MIGRATION-SPRING-BOOT.md)

| Version | Date | Changements |
|---------|------|-------------|
| 2.0 | 29/11/2026 | Fusion des 5 documents sources et du prototype CEH |
| 2.1 | 29/11/2026 | Décisions D1 à D13 ; CLI **Quizy** ; examens et examens blancs ; dossier de sécurité ; trajectoire Spring Boot |
| **3.0** | **02/12/2026** | **Version finale** : projet personnel ; exigences numérotées avec leur état à la v2.0.0 ; livrables ; recette ; risques ; décisions D14 à D19 ; points ouverts |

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

Les règles de gestion détaillées (RG-01 à RG-69), les cas d'utilisation (UC-01 à UC-48) et le backlog (US) sont dans le [DAF](DAF.md). Priorités MoSCoW : **M** (Must), **S** (Should), **C** (Could).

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
| EF-12 | Présentations **Interactif** et **Lecture puis réponse** | M | 0 | ✅ |
| EF-13 | Correction **immédiate** ou **à la fin** | M | 0 | ✅ |
| EF-14 | **Tranches** (20 par défaut) et pause de 10 minutes au plus | M | 0 | ✅ quiz · 🔜 examens blancs |
| EF-15 | Résultat : verdict selon le seuil (50 % par défaut), points et bonus, bilan par tranche, correction détaillée, **meilleurs scores** | M | 0 | ✅ |
| EF-16 | Page **Examens** : fiche d'examen et couverture de la banque, examens blancs, chrono global, grille de navigation, marque **« À revoir »** (`F`) | M | 2 | ✅ |
| EF-17 | Case **« Je n'en savais rien »** (`U`) et **validation en deux temps** | M | 2 | ✅ page Examens · 🔜 quiz de l'accueil |
| EF-18 | **Matrice de maîtrise** (maîtrisé, par chance, confusion, lacune), score par section et par groupe du blueprint | M | 2 | ✅ page Examens |
| EF-19 | **Historique** local des 50 dernières sessions | S | 2 | ✅ page Examens |
| EF-20 | **Ciblage par taxonomie** (sections, mots-clés) et **profils** de réglages sur l'accueil | M | 2 | 🟡 sections dans l'entraînement libre · 🔜 accueil |
| EF-21 | **Rappel actif avec saisie** de la réponse de tête | S | 2 | 🔜 |
| EF-22 | **Bascule EN / FR / EN+FR**, badges de mots-clés avec définition | M | 2 | 🔜 |
| EF-23 | Raccourcis clavier complets ([Guide §3.2](GUIDE-UTILISATION.md#32-raccourcis-clavier)) | M | 0-2 | 🟡 `R`, `L`, `K`, `G`, `T` à venir |
| EF-24 | Thèmes clair, sombre et système ; charte Nextmux ; responsive de 360 à 1920 px | M | 0 | ✅ |

### 2.3 Données, import et export

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-30 | Horodatage ISO 8601 UTC (avec millisecondes) des sessions, réponses, pauses et exports | M | 0 | ✅ |
| EF-31 | Import **JSON** et **CSV** de questions, au format v2 **et** v1 (tableau nu, `version: 1`, CSV à en-têtes français) | M | 0-1 | ✅ |
| EF-32 | Export des questions et des résultats en JSON et CSV, protégé contre l'injection de formule ; réimport des résultats **recalculé** | M | 0 | ✅ |
| EF-33 | **Filtres d'export** (erreurs, « Je n'en savais rien », « À revoir ») et **paquet de révision** réimportable | S | 2 | 🟡 « Réviser mes erreurs » dans la page Examens · 🔜 export filtré |
| EF-34 | Fiche de révision **Markdown** et **PDF** | C | 2 | 🔜 |
| EF-35 | Un seul chemin d'import dans le web (unification des services v1 et des formats v2) | S | 2 | 🔜 |

### 2.4 Ligne de commande Quizy (`qz`)

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-40 | Noms `quizy`, `qz`, `quiz-cli` ; Node.js seul, sans dépendance | M | 1 | ✅ |
| EF-41 | `validate` (fichier ou espace de travail complet), `taxonomy show` | M | 1 | ✅ |
| EF-42 | `exam list / show / blueprint show`, `simu-exam list / show / run / report`, résultats JSON v2 | M | 1 | ✅ |
| EF-43 | Commandes de création : `init`, `domain`, `course`, `work`, `section`, `keywords`, `exam create`, `simu-exam create` | M | 1 | 🔜 |
| EF-44 | `import`, `export`, `run` (quiz en terminal), `results` | M | 1 | 🔜 |

### 2.5 Plateforme (phase 3)

| ID | Exigence | Prio. | Phase | État |
|----|----------|:-----:|:-----:|:----:|
| EF-50 | Rôles **Super Admin**, **Admin** (formateur, établissement), **Utilisateur** (apprenant) | M | 3 | 📅 |
| EF-51 | Organisations, classes, groupes ; assignation d'un quiz à une personne, un groupe ou une classe | M | 3 | 📅 |
| EF-52 | Liens d'accès authentifiés, approbation manuelle facultative, fenêtre fixe ou permanente | M | 3 | 📅 |
| EF-53 | Correction calculée **côté serveur** pour les examens fermés ; demande de détail des erreurs, accordée ou refusée | M | 3 | 📅 |
| EF-54 | Tableaux de bord de suivi des acquis | S | 3 | 📅 |

---

## 3. Exigences non fonctionnelles

| ID | Domaine | Exigence | Vérification | État à la v2.0.0 |
|----|---------|----------|--------------|------------------|
| ENF-01 | Confidentialité | Phases 0-2 : aucune donnée ne quitte l'appareil ; seul `bankService` lit des fichiers statiques | Règle Semgrep `quizy.privacy.fetch-outside-bank-service` | ✅ |
| ENF-02 | Sécurité | Démarche DevSecOps de [SECURITY.md](../SECURITY.md) : risques R1 à R31, codage sécurisé, CSP | CI : Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks, ZAP, Scorecard | ✅ CI verte sur `main` |
| ENF-03 | Chaîne d'approvisionnement | Actions épinglées par SHA, images Docker épinglées, SBOM CycloneDX à chaque release, Dependabot | [Guide CI/CD](security/GUIDE-CICD-SECURITE.md) | ✅ · ⏳ images de l'API et de Compose |
| ENF-04 | Accessibilité | WCAG 2.1 AA ; tout au clavier ; état jamais signalé par la couleur seule | Tests RTL, audit Lighthouse | ✅ conception · ⏳ audit à mesurer |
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
| CLI Quizy | `cli/` | 🟡 lecture, validation, examens blancs · 🔜 création, import, export, `run` |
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
| **1 — Noyau & CLI** | Taxonomie, mots-clés, format v2 bilingue, validation, Quizy, examens et examens blancs, banques versionnées, chaîne de sécurité | **v2.0.0** | ✅ publiée le 01/12/2026 · 🔜 commandes de création de la CLI |
| **2 — Web v2** | Page Examens ✅ ; restent : ciblage par taxonomie, profils, rappel actif avec saisie, bascule EN / FR, badges, exports filtrés, Markdown / PDF, tranches dans les examens blancs | v2.x | 🟡 commencée |
| **3 — Plateforme** | API, PostgreSQL, comptes, rôles, organisations, classes, quiz programmés, liens d'accès, tableaux de bord | v3.x | 📅 |
| **4 — Spring Boot** *(après le projet)* | Réécriture éventuelle de l'API en Java + Spring Boot | v4.x | 📅 facultatif |

Chaque phase se termine par une release taguée qui respecte les [critères de sécurité d'une release](../SECURITY.md#9-critères-de-sécurité-pour-une-release). Détail des tâches : [Plan projet §7](PLAN-PROJET.md#7-phases-v2-et-suivantes).

---

## 8. Critères de recette

| # | Critère | État à la v2.0.0 |
|---|---------|------------------|
| R-01 | Une session de 100 questions se termine sans erreur dans toutes les combinaisons de modes (présentations × corrections × chronométrages) | 🟡 couvert par les tests de parcours pour les modes v1 · 🔜 chrono global et rappel actif hors page Examens |
| R-02 | Un examen blanc se tire à l'identique avec la même graine et la même banque | ✅ (tests du domaine et de la CLI) |
| R-03 | Un paquet de révision (erreurs + « Je n'en savais rien ») se rejoue sans modification | 🟡 dans la page Examens · 🔜 export et réimport |
| R-04 | Une même banque, validée par la CLI, est jouée dans le web sans conversion | ✅ (`npm run validate:banks`, puis chargement par `bankService`) |
| R-05 | Un fichier de résultats retouché à la main ne peut pas afficher un faux « Réussi » | ✅ (réimport recalculé) |
| R-06 | Lighthouse ≥ 90 en performance et en accessibilité | ⏳ à mesurer (point ouvert P-06) |
| R-07 | CI verte sur `main` : aucun résultat bloquant de Semgrep, CodeQL, `npm audit`, Trivy, Gitleaks et ZAP | ✅ ; exception EX-003 en cours (nginx, expire le 31/12/2026) |
| R-08 | Couverture ≥ 70 % global et ≥ 90 % sur `domain/` et `formats/` | ✅ ≈ 96 % des lignes |

---

## 9. Risques projet

Les risques de sécurité (R1 à R31) sont dans [SECURITY.md §3](../SECURITY.md#3-analyse-des-risques).

| Risque | Probabilité | Impact | Mesure |
|--------|:-----------:|:------:|--------|
| Charge de travail d'une seule personne | Élevée | Moyen | Priorisation MoSCoW, jalons courts, automatisation plutôt que contrôles manuels |
| Erreur non vue faute de second relecteur | Moyenne | Élevé | Auto-relecture à froid, tests obligatoires, CI de sécurité bloquante |
| Dépendance vulnérable ou compromise | Moyenne | Élevé | Dependabot, `npm audit`, Trivy, actions épinglées par SHA ([RB-03](security/runbooks/RB-03-dependance-vulnerable.md)) |
| Mise à jour majeure qui casse le build | Moyenne | Moyen | Majeures ignorées par Dependabot, traitées par un ticket dédié (D18) |
| Contenu de banque erroné | Moyenne | Moyen | Validation bloquante, relecture du fond et de la traduction |
| Perte de travail | Faible | Élevé | Push quotidien, dépôt distant, sauvegarde personnelle |

---

## 10. Arbitrages entre les sources

| Sujet | Sources en désaccord | Choix retenu | Règle |
|-------|---------------------|--------------|-------|
| Seuil de réussite | CDC et DAF : 50 % · Prototype CEH : 70 % | **50 % par défaut**, surchargeable par l'œuvre, l'examen ou le fichier. La banque CEH déclare 70 %. | RG-13 |
| Langue des questions | CDC : EN prioritaire · DAF : français | Format **bilingue** ; chaque œuvre déclare sa langue principale ; repli sur la langue disponible. | RG-34 |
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
| D18 | Mises à jour **majeures** npm ignorées par Dependabot, traitées par un ticket dédié | 01/12/2026 |
| D19 | Le DAST ne bloque que sur les règles ZAP classées `FAIL` ; les avertissements restent dans le rapport | 30/11/2026 |

---

## 12. Points ouverts

| # | Point | Action | Échéance |
|---|-------|--------|----------|
| P-01 | Pondérations du blueprint CEH v13 indicatives | Vérifier sur le blueprint officiel en vigueur | Avant v2.1 |
| P-02 | Banques en français seulement | Ajouter les traductions EN (EF-02) | Phase 2 |
| P-03 | Contacts d'incident à compléter (runbooks) | Renseigner téléphone, messagerie chiffrée, enseignant référent | Avant v2.1 |
| P-04 | Exception EX-003 (6 CVE nginx 1.30.6) | Retirer dès qu'une image `nginx-unprivileged` avec nginx ≥ 1.30.7 est publiée | 31/12/2026 |
| P-05 | `.terraform.lock.hcl` absent ; images de l'API et de Compose non épinglées | Générer le verrou OpenTofu ; épingler les images par empreinte | Phase 3 |
| P-06 | Audit Lighthouse et recette sur 4 navigateurs non faits | Mesurer sur le site publié (R-06, ENF-04, ENF-07) | Avant v2.1 |
| P-07 | Deux chemins d'import dans le web (v1 et v2) | Unifier (EF-35) | Phase 2 |

---

## 13. Gestion des évolutions

Ce document est la **version finale** du besoin pour la durée du projet. Une évolution :

1. fait l'objet d'un ticket GitHub ;
2. est ajoutée comme décision D20, D21… au §11, avec sa date ;
3. met à jour l'état des exigences concernées et produit une version 3.1, 3.2… de ce document ;
4. est reportée dans le [DAF](DAF.md) (règles), le [DAT](DAT.md) (architecture) et le [CHANGELOG](../CHANGELOG.md) si elle est livrée.

## 14. Sources fusionnées

| Source | Apport principal |
|--------|------------------|
| Mini cahier des charges « Plateforme & CLI » | Taxonomie, CLI, rappel actif, « Je n'en savais rien », bilinguisme, filtres d'export, rôles |
| DAF 1.1, DAT 1.3, SECURITY.md 1.x (v1) | Parcours de jeu, RG-01 à RG-30, architecture SPA, CI/CD, risques R1 à R11 |
| Prototype « Banc d'essai CEH » | Chrono global, « À revoir », grille, score par section, révision des erreurs, banque CEH |
| Dépôt `react-quiz-projet` (v1) | Application, 120 questions, charte Git, wireframes, plan projet, réglages GitHub |
