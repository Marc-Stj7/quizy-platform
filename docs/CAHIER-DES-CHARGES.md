# Cahier des charges consolidé — React Quiz

> **Nom formel :** Cahier des charges fonctionnel et technique (CDC) consolidé
> **Projet :** React Quiz — plateforme et CLI de création, simulation et suivi de quiz
> **Auteur :** Marcel · **Version :** 2.1 (29/11/2026)
> **Statut :** Validé (décisions D1 à D7 acceptées le 29/11/2026, §8)
> **Documents détaillés :** [DAF](DAF.md) · [DAT](DAT.md) · [Formats](FORMATS-IMPORT-EXPORT.md) · [CLI Quizy](CLI.md) · [Guide](GUIDE-UTILISATION.md) · [Sécurité](../SECURITY.md) · [Documentation sécurité](security/README.md) · [Migration Spring Boot](MIGRATION-SPRING-BOOT.md)

| Version | Changements |
|---------|-------------|
| 2.0 | Fusion des 5 documents et du prototype CEH |
| 2.1 | Décisions validées ; CLI **Quizy** (`qz`) ; examens et examens blancs ; dossier de sécurité complet (outils, SBOM, CI/CD, menaces, runbooks, playbooks, Architecture as Code) ; trajectoire vers Spring Boot |

### Sources fusionnées

| Source | Version | Apport principal |
|--------|---------|------------------|
| Mini cahier des charges « Plateforme & CLI » | — | Taxonomie domaine → cours → œuvre → mots-clés, CLI, rappel actif, « Je n'en savais rien », bilinguisme EN → FR, filtres d'export, rôles et cohortes |
| DAF | 1.1 | Parcours de jeu, règles de gestion RG-01 à RG-30, tranches et pauses, import / export, horodatage |
| DAT | 1.3 | SPA React + Vite, reducer pur, CI/CD, Tailwind et thèmes, ADR-01 à ADR-11 |
| SECURITY.md | 1.x | Analyse de risques R1 à R11, règles de codage sécurisé |
| Prototype « Banc d'essai CEH » | 2 | Chrono global d'examen, marque « À revoir », grille de navigation, score par section, « Refaire mes erreurs », historique, banque CEH de 95 questions |

---

## 1. Vision

Un même outil sert à **réviser**, à **s'entraîner en conditions d'examen** et, à terme, à **faire passer des évaluations** à des groupes.

- **Aujourd'hui (v1)** : une application web sans compte, qui fonctionne entièrement dans le navigateur.
- **Phases 1 et 2** : une bibliothèque de questions **organisée et bilingue**, administrable en ligne de commande (**Quizy**, alias `qz`), des **examens blancs** fidèles aux épreuves réelles (blueprint, durée, règles), et une interface web pensée pour l'apprentissage (rappel actif, indicateur d'incertitude, vocabulaire).
- **Phase 3** : une plateforme multi-utilisateurs pour les établissements, centres de formation et entreprises (rôles, classes, liens d'accès, suivi des acquis).

Principe directeur : **chaque fonctionnalité doit servir l'apprentissage**. Le score dit *combien* on sait ; l'application doit aussi dire *quoi* revoir et *pourquoi* on s'est trompé.

## 2. Publics et usages

| Usage | Public | Besoin principal | Réglage type |
|-------|--------|------------------|--------------|
| **Personnel** | Autodidacte, candidat à une certification (CEH, CCNA, TOEIC…) | Réviser à son rythme, cibler ses lacunes, simuler l'examen | Profil « Révision guidée » puis « Examen blanc » |
| **Scolaire / académique** | Élèves, étudiants, enseignants | Préparer un contrôle, apprendre le vocabulaire d'une discipline, s'auto-évaluer | Profil « Rappel actif », tranches de 20, seuil 50 % |
| **Professionnel** | Centres de formation, entreprises, établissements | Évaluer une cohorte, planifier, suivre les résultats, garder une trace | Phase 3 : quiz programmé, lien d'accès, correction différée |

## 3. Périmètre fonctionnel

### 3.1 Contenus

- Hiérarchie **Domaine → Cours → Œuvre → Section** (la section, ajoutée par rapport au CDC initial, porte les chapitres ou modules, par exemple les 20 modules CEH).
- **Mots-clés** normalisés rattachés à un domaine, un cours ou une œuvre, avec définition EN / FR (glossaire).
- Questions à 4 propositions, **bilingues** (EN et FR, au moins une des deux), avec contexte facultatif (cas pratique), explication, difficulté, mots-clés.
- La structure doit exister **avant** l'import des questions (contrôle bloquant).
- **Examens** : description d'une épreuve réelle (organisme, code officiel, questions, durée, seuil, langues, règles de passage) et de son **blueprint** pondéré.
- **Examens blancs** : simulations d'un examen, complètes ou partielles, en mode **strict** ou **entraînement**, avec tirage pondéré, reproductible, et **indice de préparation**.

### 3.2 Passage d'un quiz

| Bloc | Contenu |
|------|---------|
| Ciblage | Domaine → cours → œuvre → sections, filtre par mots-clés, ou fichier importé |
| Présentation | **Interactif** (énoncé + propositions) ou **Rappel actif** (énoncé seul, puis propositions) |
| Correction | **Immédiate** (après chaque question) ou **À la fin** (examen blanc) |
| Chronométrage | **Aucun**, **Par question** (30 s, 20 s si difficile) ou **Global** (durée d'examen) |
| Tranches | 20 questions par défaut, pause facultative de 10 minutes au plus |
| Langue | EN prioritaire, bascule FR ou affichage bilingue à tout moment si le quiz l'autorise |
| Incertitude | Case **« Je n'en savais rien »** sur chaque question (touche `U`) |
| Marque | **« À revoir »** pour revenir sur une question avant la fin d'une tranche (touche `F`) |
| Vocabulaire | Badges de mots-clés avec définition et traduction |
| Résultat | Verdict selon le seuil (50 % par défaut), score par section et par mot-clé, matrice de maîtrise (maîtrisé / par chance / confusion / lacune) |

### 3.3 Données et traçabilité

- Horodatage ISO 8601 UTC de chaque session, question affichée, réponse, pause et export.
- Import / export **JSON** et **CSV** (questions et résultats), export **Markdown** et **PDF** (fiche de révision).
- Filtres d'export : tout, erreurs, « Je n'en savais rien », marquées « À revoir ».
- Un export filtré se réimporte directement comme **paquet de révision**.

### 3.4 Plateforme (phase 3)

- Rôles **Super Admin**, **Admin (formateur / établissement)**, **Utilisateur (apprenant)**.
- Organisations, classes, groupes, assignation d'un quiz à une personne, un groupe ou une classe.
- Liens d'accès avec authentification obligatoire, approbation manuelle facultative, fenêtre d'ouverture fixe ou permanente.
- Examens fermés : correction calculée **côté serveur** ; l'apprenant peut **demander le détail de ses erreurs**, que l'admin accorde ou refuse.

## 4. Contraintes

| Domaine | Exigence |
|---------|----------|
| Confidentialité | Phases 1-2 : aucune donnée ne quitte l'appareil (fichiers lus localement, historique dans le navigateur). Phase 3 : données personnelles minimisées, hébergement maîtrisé, conformité au RGPD ou à la loi de protection des données applicable. |
| Sécurité | Démarche DevSecOps du [SECURITY.md](../SECURITY.md) : analyse de risques, `npm audit`, Gitleaks, CodeQL, auto-relecture à froid des PR. |
| Accessibilité | WCAG 2.1 AA, utilisable entièrement au clavier, couleurs jamais seules porteuses de sens. |
| Performance | Lighthouse ≥ 90, bundle < 250 Ko gzip (hors banques, chargées à la demande). |
| Portabilité | Web : Chrome, Firefox, Edge, Safari (2 dernières versions), 360 à 1920 px. CLI : Node.js 24 LTS (22 minimum) sur Windows, macOS, Linux. |
| Dépendances | Aucune dépendance ajoutée sans justification en PR. La CLI n'utilise que la bibliothèque standard de Node.js. |

## 5. Feuille de route

| Phase | Contenu | Versions | Correspondance CDC initial |
|-------|---------|----------|----------------------------|
| **0 — MVP web** (livré) | Parcours de quiz, 2 présentations, 2 corrections, tranches, import / export v1, meilleurs scores | v1.x | — |
| **1 — Noyau & CLI** | Taxonomie, mots-clés, format v2 bilingue, validation, **Quizy** (structure, examens, examens blancs, import, export, `run`), banques versionnées, chaîne de sécurité CI/CD | v2.0 | Phase 1 |
| **2 — Web v2** | Page « Examens » et examens blancs dans le web, ciblage par taxonomie, rappel actif avec saisie, « Je n'en savais rien », marque « À revoir », chrono global, bascule EN / FR, badges vocabulaire, matrice de maîtrise, historique, exports filtrés et Markdown / PDF | v2.x | Phase 2 |
| **3 — Plateforme** | API, base PostgreSQL, comptes, rôles, organisations, classes et groupes, quiz programmés, liens d'accès, demandes de détail des erreurs, tableaux de bord | v3.x | Phase 3 |

| **4 — Spring Boot** (après le projet) | Réécriture éventuelle de l'API en Java (LTS du moment, 21 ou 25) + Spring Boot (version stable du moment), sans changer le front, les formats ni la base | v4.x | — |

Chaque phase se termine par une release taguée qui respecte les critères de [SECURITY.md §9](../SECURITY.md#9-critères-de-sécurité-pour-une-release).

La phase 4 est préparée dès la phase 3 : contrat d'API OpenAPI, migrations SQL au format Flyway, jeux de tests de règles partagés. Voir [MIGRATION-SPRING-BOOT.md](MIGRATION-SPRING-BOOT.md).

## 6. Arbitrages entre les sources

Les documents fusionnés se contredisaient sur plusieurs points. Voici les choix retenus.

| Sujet | Sources en désaccord | Choix retenu | Règle |
|-------|---------------------|--------------|-------|
| Seuil de réussite | CDC et DAF : 50 % · Prototype CEH : 70 % | **50 % par défaut**, surchargeable par l'œuvre, le profil ou le fichier importé. La banque CEH déclare 70 %. | RG-13 |
| Langue des questions | CDC : EN prioritaire · DAF (ADR-03) : questions en français | Format **bilingue**. Chaque œuvre déclare sa langue principale ; si les deux langues existent, EN par défaut. Repli sur la langue disponible. | RG-34 |
| Modifier une réponse | DAF RG-08 : impossible · Prototype : possible en examen | Correction **immédiate** : réponse figée après validation. Correction **à la fin** : modifiable jusqu'à la clôture de la tranche. | RG-08 (modifiée) |
| Validation | DAF : un clic = réponse · CDC : `Entrée` pour valider, `U` pour l'incertitude | **Validation en deux temps** (choisir, puis valider), pour que « Je n'en savais rien » soit coché *avant* de voir la correction. | RG-39 |
| Chronométrage | DAF : par question · Prototype : global | **Trois modes** : aucun, par question, global. | RG-04 (modifiée), RG-41 |
| Catégories | DAF : 4 catégories · CDC : domaine / cours / œuvre | Une catégorie v1 devient un **cours**. Ajout du niveau **section**. | RG-31 |
| Stockage | DAF : fichier statique + `localStorage` · CDC : « base de données » | Phases 1-2 : **fichiers JSON versionnés dans Git** (lus par le web et écrits par la CLI). Phase 3 : PostgreSQL. | ADR-14, ADR-18 |
| Format de fichier | DAF : format v1 · CDC : schéma bilingue en snake_case | **Format v2** conforme au CDC ; les fichiers v1 restent importables. | ADR-15 |
| Index des réponses | Non précisé | Toujours dans l'**ordre d'origine** des propositions, jamais dans l'ordre mélangé affiché. | ADR-16 |
| Horodatage | CDC : `YYYY-MM-DDTHH:MM:SSZ` · DAF : millisecondes | Export **avec millisecondes** ; l'import accepte les deux. | RG-30 |
| Limites d'import | DAF : 1 Mo, 500 questions | **2 Mo, 1 000 questions** : un fichier bilingue est deux fois plus lourd. | RG-21 (modifiée) |
| Nombre de questions | DAF : 10 à 100 · Prototype : examen de 125 | Ajout d'une valeur **personnalisée** (1 à 1 000). | RG-01 (modifiée) |
| Historique | DAF : top 10 · Prototype : dernières tentatives | Les deux : **top 10 par cours** et **historique des 50 dernières sessions**. | RG-10, RG-45 |

## 7. Indicateurs de réussite du projet

- Une session de 100 questions se termine sans erreur dans les 12 combinaisons de modes (2 présentations × 2 corrections × 3 chronométrages).
- Un paquet de révision exporté (erreurs + « Je n'en savais rien ») se réimporte et se rejoue sans modification.
- La même banque est créée avec la CLI puis jouée dans le web, sans conversion.
- Lighthouse ≥ 90 en performance et en accessibilité.
- `npm audit --audit-level=high`, Gitleaks et CodeQL ne remontent rien de bloquant.

## 8. Décisions validées

Validées par l'auteur le 29/11/2026.

| # | Décision | Statut |
|---|----------|--------|
| D1 | Validation en deux temps (RG-39) | ✅ Validée |
| D2 | Banques en fichiers JSON dans `public/banks/` (ADR-14) | ✅ Validée |
| D3 | Limites d'import à 2 Mo / 1 000 questions | ✅ Validée |
| D4 | Difficulté par défaut *moyen* conservée (RG-14) | ✅ Validée |
| D5 | Phase 3 : **Node.js + Fastify + PostgreSQL** (ADR-18) ; passage éventuel à **Spring Boot (Java)** après le projet (ADR-22) | ✅ Validée |
| D6 | Mots-clés visibles « après la réponse » par défaut (RG-46) | ✅ Validée |
| D7 | Phase 3 en conteneurs ; le mode autonome reste sur GitHub Pages (ADR-21) | ✅ Validée |
| D8 | CLI nommée **Quizy**, alias `qz` et `quiz-cli` (ADR-23) | ✅ Validée |
| D9 | Ajout des **examens** et **examens blancs** (RG-60 à RG-69) | ✅ Validée |
| D10 | Dépôt **public** (CodeQL et onglet Security gratuits), Gitleaks lancé en binaire | ✅ Validée |
| D11 | Infrastructure de référence : **Docker Compose** ; cible cloud documentée : **Azure** (OpenTofu) | ✅ Validée |
| D12 | Documentation de sécurité **et** fichiers de configuration prêts à l'emploi | ✅ Validée |
| D13 | Dossier de sécurité réalisé par Marcel (projet personnel) : outils, SBOM, CI/CD, modèle de menaces, runbooks, playbooks, Architecture as Code ; auto-relecture à froid | ✅ Validée |
