# 📅 Plan projet — React Quiz / Quizy

> **Durée :** 4 semaines pour la v1 (4 sprints d'une semaine), puis une phase par version · **Méthode :** Scrum allégé · **Outil :** GitHub Projects (tableau Kanban)
> **Auteur :** Marcel (`@Marc-Stj7`) — projet académique et personnel
> **Version :** 2.2 (13/12/2026) — tickets et jalons des phases 1 et 2 (§7)
> 2.1 (30/11/2026) — projet mené seul : rôles, rituels et risques adaptés
> 2.0 (30/11/2026) — phases 1 à 4 (§7), d'après la [feuille de route du CDC](CAHIER-DES-CHARGES.md#7-feuille-de-route)

---

## 1. Rôles et responsabilités

Projet **académique et personnel** : Marcel (`@Marc-Stj7`) tient tous les rôles, de la spécification à la mise en production.

| Domaine | Livrables |
|---------|-----------|
| Fonctionnel | Cahier des charges, DAF, wireframes, guide d'utilisation |
| Technique | DAT, interface (composants, styles, accessibilité), état, hooks, services, CLI Quizy, formats |
| Contenu | Banques de questions, taxonomie, traductions EN, blueprints d'examen |
| Qualité et sécurité | Tests, charte Git, charte DevSecOps, modèle de menaces, runbooks, playbooks, Architecture as Code |
| Livraison | Releases, déploiement, présentation finale |

Sans second relecteur, la qualité repose sur l'**auto-relecture à froid** ([CONTRIBUTING §5, étape 6](../CONTRIBUTING.md#étape-6--auto-relecture-à-froid)) et sur la **CI** : tests, lint, SAST, SCA, secrets, IaC, DAST.

---

## 2. Tableau Kanban (GitHub Projects)

| Colonne | Signification |
|---------|---------------|
| 📋 Backlog | Tickets créés, non planifiés |
| 🎯 Sprint en cours | Tickets prévus pour la semaine |
| 🚧 En cours | Une branche existe (maximum **2 tickets** en même temps) |
| 👀 En relecture | PR ouverte : CI en cours, auto-relecture à froid à faire |
| ✅ Terminé | PR fusionnée dans `develop` |

**Étiquettes :** `enhancement`, `bug`, `documentation` (fournies par GitHub), puis à créer dans **Issues → Labels** : `ui`, `logic`, `cli`, `devops`, `security`, `priority:must`, `priority:should`, `priority:could`

---

## 3. Planning par sprint

### Sprint 0 — Mise en place (semaine 1) · Jalon `v0.1.0`

> Pas à pas : [settings_devsecops.md](settings_devsecops.md).

| Tâche | Branche |
|-------|---------|
| Créer le dépôt, protéger `main` et `develop`, activer la 2FA | — |
| Activer Dependabot, Secret scanning, CodeQL, GitHub Pages | — |
| Initialiser Vite + React, ESLint, Prettier, Vitest | `chore/init-projet` |
| Ajuster la CI (`ci.yml`), Dependabot, CodeQL si nécessaire | `chore/pipeline` |
| Rédiger et valider le DAF | `docs/daf` |
| Réaliser les wireframes | `docs/wireframes` |
| Créer les tickets à partir du backlog du DAF | — |

### Sprint 1 — Cœur du quiz (semaine 2)

| Tâche | Branche | US |
|-------|---------|----|
| `QuizContext` + reducer + tests | `feature/3-quiz-context` | — |
| `questionService` + `questions.json` (premières questions) | `feature/4-chargement-questions` | — |
| Page d'accueil (catégories, difficulté) | `feature/1-ecran-accueil` | US-01, US-02 |
| `QuestionCard`, `AnswerButton`, `ProgressBar` | `feature/5-ecran-question` | US-03 à US-05 |

### Sprint 2 — Parcours complet (semaine 3) · Jalon `v0.5.0`

| Tâche | Branche | US |
|-------|---------|----|
| Hook `useTimer` + intégration | `feature/7-minuteur` | US-07 |
| Calcul du score (RG-05 à RG-07) + tests | `feature/6-calcul-score` | US-06 |
| Page Résultats + correction | `feature/8-ecran-resultats` | US-06, US-08 |
| Bouton Rejouer, modale de sortie | `feature/10-rejouer` | US-10 |
| Réglages de partie : chrono activé / désactivé, correction immédiate / à la fin | `feature/13-reglages-partie` | US-07, US-13 |
| Présentation Interactif / Lecture puis réponse | `feature/14-modes-presentation` | US-14 |
| Tranches et pause de 10 minutes | `feature/15-tranches-pause` | US-15 |

### Sprint 3 — Finalisation (semaine 4) · Jalon `v1.0.0`

| Tâche | Branche | US |
|-------|---------|----|
| `storageService` + page Meilleurs scores | `feature/9-meilleurs-scores` | US-09 |
| Import des questions (JSON, CSV) + messages d'erreur | `feature/16-import-questions` | US-16 |
| Export des résultats horodatés + réimport | `feature/17-export-resultats` | US-17, US-18, US-19 |
| Écran de résultats : verdict, horodatage, bilan par tranche | `feature/8-ecran-resultats` | US-06 |
| Raccourcis clavier | `feature/20-clavier` | US-20 |
| Responsive, accessibilité clavier | `feature/12-responsive-a11y` | — |
| Mode sombre (si le temps le permet) | `feature/11-mode-sombre` | US-11 |
| Compléter les questions (120 au total) | `content/questions` | — |
| Atteindre 70 % de couverture de tests | `test/couverture` | — |
| Release `v1.0.0` et déploiement | `release/v1.0.0` | — |
| Préparation de la soutenance | — | — |

---

## 4. Rituels

| Rituel | Fréquence | Durée | Contenu |
|--------|-----------|-------|---------|
| Journal de bord | Chaque jour de travail | 5 min | Fait · À faire · Blocages, dans le ticket ou le tableau Kanban |
| Planification de sprint | Lundi | 20 min | Choix des tickets de la semaine |
| Revue + rétrospective | Vendredi | 30 min | Démo de ce qui est fusionné · Ce qui va / ne va pas |
| Auto-relecture de PR | Le lendemain de l'ouverture | — | Voir [CONTRIBUTING.md](../CONTRIBUTING.md#étape-6--auto-relecture-à-froid) |

---

## 5. Définition de « Terminé » (Definition of Done)

Un ticket est terminé lorsque :

- [ ] Le code est fusionné dans `develop` via une PR relue à froid (liste de l'étape 6 cochée)
- [ ] La CI est verte (lint, tests, sécurité, build)
- [ ] Les banques restent valides (`npm run validate:banks`) si une banque, la taxonomie ou un format change
- [ ] Les critères d'acceptation du ticket sont vérifiés
- [ ] Les tests associés sont écrits
- [ ] L'écran correspond aux wireframes
- [ ] La documentation est mise à jour si nécessaire

---

## 6. Gestion des risques projet

| Risque | Mesure |
|--------|--------|
| Charge de travail d'une seule personne | Priorisation MoSCoW, jalons courts, automatisation (CI, Dependabot) plutôt que contrôles manuels |
| Erreur non vue faute de second relecteur | Auto-relecture à froid, tests obligatoires, CI de sécurité bloquante |
| Conflits Git | Petites PR, rebase quotidien sur `develop`, PR Dependabot traitées vite |
| Retard sur le planning | Priorisation MoSCoW : les « Could » sont abandonnés en premier |
| Perte de travail local | Push de sa branche au moins une fois par jour |

---

## 7. Phases v2 et suivantes

La v1 (phase 0) est livrée. La suite suit la [feuille de route du CDC](CAHIER-DES-CHARGES.md#7-feuille-de-route) : une phase se termine par une release taguée qui respecte [SECURITY.md §9](../SECURITY.md#9-critères-de-sécurité-pour-une-release). Les rituels (§4), la définition de « Terminé » (§5) et la charte Git restent les mêmes.

### Phase 1 — Noyau & CLI · Jalon `v2.0.0`

| Tâche | Branche | Ticket |
|-------|---------|--------|
| Socle v2 : domaine, formats, Quizy (`qz`), banques, CI de sécurité | `main` (commit initial) | — |
| Reprendre la documentation et les modèles GitHub de la v1 | `docs/1-reprise-documentation-v1` | #1 |
| Fusionner l'application v1 avec le socle v2 (banques v2, page « Examens ») | `feature/2-fusion-application-v1` | #2 |
| Épingler les actions GitHub par empreinte SHA | `chore/3-epingle-actions-sha` | #3 |
| Protéger `main` et `develop`, rendre la CI obligatoire | — | — |
| Pondérations du blueprint de l'examen CEH (312-50) | `content/blueprint-ceh` | #47 |
| Traductions anglaises des banques | `content/traductions-en` | #54 |
| Contacts d'incident (SECURITY.md, runbooks) | `docs/contacts-incident` | #48 |
| Verrou des fournisseurs OpenTofu (`.terraform.lock.hcl`) | `chore/verrou-opentofu` | à créer |
| Release `v2.0.0` et déploiement | `release/v2.0.0` | — |

### Phase 2 — Web v2 · Jalons `v2.x`

Les examens blancs, « Je n'en savais rien », « À revoir », le chrono global, la matrice de maîtrise et l'historique sont déjà livrés en v2.0 dans la page Examens. Restent :

| Lot | Tickets |
|-----|---------|
| Ciblage par taxonomie et mots-clés sur l'accueil, profils de réglages | #57 |
| Réponse de tête (Lecture puis réponse), tranches et pauses dans les examens blancs du web | #60, #59 |
| Préférences, styles d’interface (après la décision sur l’ADR-31), termes techniques anglais, notes personnelles | #56, #63, #60, #62 |
| Bascule EN / FR, badges vocabulaire ; « Je n'en savais rien » dans le quiz de l'accueil | #55, #58 |
| Exports filtrés, fiches Markdown et PDF ; unification des imports v1 et v2 | #61, #64 |

Les commandes de création de la CLI, restées de la phase 1, sont suivies dans #50 (structure et mots-clés) et #51 (examens et examens blancs) et #52 (import et export des questions), livrés, puis #53. Les [jalons GitHub](https://github.com/Marc-Stj7/quizy-platform/milestones) `v2.1.0`, `v2.2.0` et `v2.3.0` donnent l'ordre proposé.

### Phase 3 — Plateforme · Jalons `v3.x`

API Node.js 24 + Fastify, PostgreSQL, comptes, rôles, organisations, classes, quiz programmés, liens d'accès, tableaux de bord (D5, D7). Le découpage en sprints sera fait au démarrage de la phase, à partir du [DAT §6](DAT.md#6-architecture-de-la-plateforme-phase-3) et du [modèle de menaces](security/THREAT-MODEL.md).

### Phase 4 — Spring Boot (après le projet)

Réécriture éventuelle de l'API en Java + Spring Boot, sans changer le front, les formats ni la base : voir [MIGRATION-SPRING-BOOT.md](MIGRATION-SPRING-BOOT.md).
