# 📅 Plan projet — Répartition des tâches Mickael & Marcel

> **Durée :** 4 semaines pour la v1 (4 sprints d'une semaine), puis une phase par version · **Méthode :** Scrum allégé · **Outil :** GitHub Projects (tableau Kanban)
> **Version :** 2.0 (30/11/2026) — ajout des rôles v2 et des phases 1 à 4 (§7), d'après la [feuille de route du CDC](CAHIER-DES-CHARGES.md#5-feuille-de-route)

---

## 1. Rôles et responsabilités (matrice RACI)

**R** = Réalise · **A** = Approuve · **C** = Consulté · **I** = Informé

| Activité | Mickael | Marcel |
|----------|:-------:|:------:|
| DAF (spécifications fonctionnelles) | R | A |
| Wireframes | R | A |
| DAT / Architecture CI/CD | A | R |
| Charte Git (CONTRIBUTING.md) | A | R |
| Charte DevSecOps (SECURITY.md) | C | R |
| Composants d'interface et styles | R | A |
| État global, hooks, services | A | R |
| Banque de questions | R (JS, HTML & CSS) | R (React, Culture gén.) |
| Banques v2 : taxonomie, traductions EN, blueprints d'examen | R | R |
| CLI Quizy (`qz`) et formats d'échange | A | R |
| Modèle de menaces | R | A |
| Runbooks, playbooks, Architecture as Code | C | R |
| Tests unitaires | R (composants) | R (logique) |
| Release et déploiement | A | R |
| Présentation finale | R | R |

---

## 2. Tableau Kanban (GitHub Projects)

| Colonne | Signification |
|---------|---------------|
| 📋 Backlog | Tickets créés, non planifiés |
| 🎯 Sprint en cours | Tickets prévus pour la semaine |
| 🚧 En cours | Une branche existe (maximum **2 tickets** par personne) |
| 👀 En relecture | PR ouverte, en attente de l'autre membre |
| ✅ Terminé | PR fusionnée dans `develop` |

**Étiquettes :** `enhancement`, `bug`, `documentation` (fournies par GitHub), puis à créer dans **Issues → Labels** : `ui`, `logic`, `cli`, `devops`, `security`, `priority:must`, `priority:should`, `priority:could`

---

## 3. Planning par sprint

### Sprint 0 — Mise en place (semaine 1) · Jalon `v0.1.0`

> La mise en place se fait **à deux** : pour chaque tâche, un **pilote** manipule et l'autre membre vérifie. Pas à pas : [settings_devsecops.md](settings_devsecops.md).

| Tâche | Responsable | Branche |
|-------|-------------|---------|
| Créer le dépôt, protéger `main` et `develop`, activer la 2FA (chacun sur son compte) | Les deux (pilote : Marcel) | — |
| Activer Dependabot, Secret scanning, CodeQL, GitHub Pages | Les deux (pilote : Marcel) | — |
| Initialiser Vite + React, ESLint, Prettier, Vitest | Les deux (pilote : Marcel) | `chore/init-projet` |
| Ajuster la CI (`ci.yml`), Dependabot, CodeQL si nécessaire | Les deux (pilote : Marcel) | `chore/pipeline` |
| Rédiger et valider le DAF | Les deux (pilote : Mickael) | `docs/daf` |
| Réaliser les wireframes | Les deux (pilote : Mickael) | `docs/wireframes` |
| Créer les tickets à partir du backlog du DAF | Les deux | — |

### Sprint 1 — Cœur du quiz (semaine 2)

| Tâche | Responsable | Branche | US |
|-------|-------------|---------|----|
| `QuizContext` + reducer + tests | Marcel | `feature/3-quiz-context` | — |
| `questionService` + `questions.json` (premières questions) | Marcel | `feature/4-chargement-questions` | — |
| Page d'accueil (catégories, difficulté) | Mickael | `feature/1-ecran-accueil` | US-01, US-02 |
| `QuestionCard`, `AnswerButton`, `ProgressBar` | Mickael | `feature/5-ecran-question` | US-03 à US-05 |

### Sprint 2 — Parcours complet (semaine 3) · Jalon `v0.5.0`

| Tâche | Responsable | Branche | US |
|-------|-------------|---------|----|
| Hook `useTimer` + intégration | Marcel | `feature/7-minuteur` | US-07 |
| Calcul du score (RG-05 à RG-07) + tests | Marcel | `feature/6-calcul-score` | US-06 |
| Page Résultats + correction | Mickael | `feature/8-ecran-resultats` | US-06, US-08 |
| Bouton Rejouer, modale de sortie | Mickael | `feature/10-rejouer` | US-10 |
| Réglages de partie : chrono activé / désactivé, correction immédiate / à la fin | Marcel | `feature/13-reglages-partie` | US-07, US-13 |
| Présentation Interactif / Lecture puis réponse | Mickael | `feature/14-modes-presentation` | US-14 |
| Tranches et pause de 10 minutes | Marcel | `feature/15-tranches-pause` | US-15 |

### Sprint 3 — Finalisation (semaine 4) · Jalon `v1.0.0`

| Tâche | Responsable | Branche | US |
|-------|-------------|---------|----|
| `storageService` + page Meilleurs scores | Marcel | `feature/9-meilleurs-scores` | US-09 |
| Import des questions (JSON, CSV) + messages d'erreur | Marcel | `feature/16-import-questions` | US-16 |
| Export des résultats horodatés + réimport | Marcel | `feature/17-export-resultats` | US-17, US-18, US-19 |
| Écran de résultats : verdict, horodatage, bilan par tranche | Mickael | `feature/8-ecran-resultats` | US-06 |
| Raccourcis clavier | Mickael | `feature/20-clavier` | US-20 |
| Responsive, accessibilité clavier | Mickael | `feature/12-responsive-a11y` | — |
| Mode sombre (si le temps le permet) | Mickael | `feature/11-mode-sombre` | US-11 |
| Compléter les questions (120 au total) | Les deux | `content/questions` | — |
| Atteindre 70 % de couverture de tests | Les deux | `test/couverture` | — |
| Release `v1.0.0` et déploiement | Marcel | `release/v1.0.0` | — |
| Préparation de la soutenance | Les deux | — | — |

---

## 4. Rituels d'équipe

| Rituel | Fréquence | Durée | Contenu |
|--------|-----------|-------|---------|
| Point quotidien | Chaque jour de travail | 10 min | Hier · Aujourd'hui · Blocages |
| Planification de sprint | Lundi | 30 min | Choix des tickets de la semaine |
| Revue + rétrospective | Vendredi | 45 min | Démo de ce qui est fusionné · Ce qui va / ne va pas |
| Relecture de PR | Sous 24 h après ouverture | — | Voir [CONTRIBUTING.md](../CONTRIBUTING.md#étape-6--relecture-croisée) |

---

## 5. Définition de « Terminé » (Definition of Done)

Un ticket est terminé lorsque :

- [ ] Le code est fusionné dans `develop` via une PR approuvée par l'autre membre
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
| Un membre est indisponible | Relecture croisée systématique : chacun connaît le code de l'autre |
| Conflits Git fréquents | Petites PR, rebase quotidien, fichiers partagés annoncés à l'avance |
| Retard sur le planning | Priorisation MoSCoW : les « Could » sont abandonnés en premier |
| Perte de travail local | Push de sa branche au moins une fois par jour |

---

## 7. Phases v2 et suivantes

La v1 (phase 0) est livrée. La suite suit la [feuille de route du CDC](CAHIER-DES-CHARGES.md#5-feuille-de-route) : une phase se termine par une release taguée qui respecte [SECURITY.md §9](../SECURITY.md#9-critères-de-sécurité-pour-une-release). Les rituels (§4), la définition de « Terminé » (§5) et la charte Git restent les mêmes.

### Phase 1 — Noyau & CLI · Jalon `v2.0.0`

| Tâche | Responsable | Branche | Ticket |
|-------|-------------|---------|--------|
| Socle v2 : domaine, formats, Quizy (`qz`), banques, CI de sécurité | Marcel | `main` (commit initial) | — |
| Reprendre la documentation et les modèles GitHub de la v1 | Les deux (pilote : Marcel) | `docs/1-reprise-documentation-v1` | #1 |
| Fusionner l'application v1 avec le socle v2 (banques v2, page « Examens ») | Les deux (pilotes : Mickael pour l'interface, Marcel pour la logique) | `feature/2-fusion-application-v1` | #2 |
| Épingler les actions GitHub par empreinte SHA | Marcel | `chore/3-epingle-actions-sha` | #3 |
| Inviter Mickael (rôle Write), protéger `main` et `develop`, rendre la CI obligatoire | Les deux (pilote : Marcel) | — | — |
| Pondérations du blueprint de l'examen CEH (312-50) | Les deux | `content/blueprint-ceh` | à créer |
| Traductions anglaises des banques | Mickael | `content/traductions-en` | à créer |
| Contacts d'incident (SECURITY.md, runbooks) | Marcel | `docs/contacts-incident` | à créer |
| Verrou des fournisseurs OpenTofu (`.terraform.lock.hcl`) | Marcel | `chore/verrou-opentofu` | à créer |
| Release `v2.0.0` et déploiement | Marcel | `release/v2.0.0` | — |

### Phase 2 — Web v2 · Jalons `v2.x`

| Lot | Responsable principal |
|-----|-----------------------|
| Examens blancs dans le web (mode strict / entraînement), ciblage par taxonomie | Marcel (logique) · Mickael (écrans) |
| Rappel actif avec saisie, « Je n'en savais rien », marque « À revoir », chrono global | Mickael |
| Bascule EN / FR, badges vocabulaire | Mickael |
| Matrice de maîtrise, historique, exports filtrés, Markdown et PDF | Marcel |

### Phase 3 — Plateforme · Jalons `v3.x`

API Node.js 24 + Fastify, PostgreSQL, comptes, rôles, organisations, classes, quiz programmés, liens d'accès, tableaux de bord (D5, D7). Le découpage en sprints sera fait au démarrage de la phase, à partir du [DAT §6](DAT.md#6-architecture-de-la-plateforme-phase-3) et du [modèle de menaces](security/THREAT-MODEL.md).

### Phase 4 — Spring Boot (après le projet)

Réécriture éventuelle de l'API en Java + Spring Boot, sans changer le front, les formats ni la base : voir [MIGRATION-SPRING-BOOT.md](MIGRATION-SPRING-BOOT.md).
