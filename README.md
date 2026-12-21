# 🧠 React Quiz — Projet académique

Plateforme et ligne de commande (**Quizy**, alias `qz`) pour **créer, organiser, simuler et suivre des quiz et des examens blancs**, développée avec **React** et **Node.js** dans le cadre d'un projet **académique et personnel** réalisé par **Marcel**.

Les questions sont rangées par **domaine → cours → œuvre → section** et décrites par des **mots-clés**, en **anglais et en français**. L'apprenant cible ce qu'il veut travailler, choisit comment il veut apprendre (rappel actif, correction immédiate, examen chronométré…), signale ce qu'il **ne savait pas**, puis repart avec un **paquet de révision** de ses points faibles.

| Usage | Exemples |
|-------|----------|
| **Personnel** | Préparer une certification (CEH, CCNA…), réviser un livre ou une documentation |
| **Scolaire / académique** | Réviser un contrôle, apprendre le vocabulaire d'une matière, s'auto-évaluer |
| **Professionnel** *(phase 3)* | Évaluer une promotion, programmer un examen, suivre les acquis d'une équipe |

---

## ✨ Fonctionnalités

✅ disponible · 🟡 en partie · 🔜 phase 2, à venir · 🔵 plateforme (phase 3)

| Fonctionnalité | Détail | État |
|----------------|--------|:----:|
| 🎯 Configuration | Difficulté (dont *Mixte*), 10, 20, 50, 100 questions ou toutes, taille des tranches. *Reste : nombre personnalisé, jusqu'à 1 000* | 🟡 |
| 🗂️ Taxonomie | Domaine → cours → œuvre → section. *Reste : mots-clés et glossaire EN / FR (format prêt, contenus à écrire)* | 🟡 |
| ⌨️ CLI **Quizy** (`qz`) | Structure et mots-clés, validation, consultation des examens, examens blancs dans le terminal et suivi. *Reste : création d'examens, import / export des questions, `run`, `results`* | 🟡 |
| 🎓 Examens et examens blancs | Fiche de l'épreuve réelle (questions, durée, seuil, règles), blueprint pondéré, examens blancs strict / entraînement, tirage reproductible, indice de préparation | ✅ |
| 🧩 Profils | *Révision guidée*, *Rappel actif*, *Examen blanc*, profils propres à une œuvre (ex. CEH) | 🔜 |
| 🖼️ 2 présentations | **Interactif** ou **Lecture puis réponse** (énoncé seul, puis propositions). *Reste : réponse de tête en option* | 🟡 |
| ✅ 2 corrections | **Immédiate** ou **À la fin** | ✅ |
| ⏱ 3 chronométrages | **Aucun**, **par question** (30 s, 20 s en difficile, bonus de rapidité) ou **global** (durée d'examen, page Examens) | ✅ |
| 🤔 « Je n'en savais rien » | Distingue la chance du savoir ; matrice *maîtrisé / par chance / confusion / lacune* (page Examens). *Reste : quiz de l'accueil* | 🟡 |
| 🌍 Bilingue | EN par défaut, bascule FR ou EN+FR à tout moment, badges de vocabulaire. *Aujourd'hui : questions en français seulement* | 🔜 |
| 🧩 Tranches et pauses | 100 questions = 5 tranches de 20 ; pause facultative de **10 minutes au plus**. *Reste : examens blancs du web* | 🟡 |
| 🏁 Seuil de réussite | **50 %** par défaut ; seuil de l'œuvre, de l'examen ou du fichier | ✅ |
| 📊 Analyse | Score par section et par groupe du blueprint, groupes à retravailler (page Examens). *Reste : score par mot-clé* | 🟡 |
| 📥 Import | Questions JSON / CSV (v1 et v2) ; résultats JSON (recalculés) | ✅ |
| 📤 Export | Questions et résultats JSON / CSV. *Reste : filtres (erreurs, « Je n'en savais rien », à revoir), fiches Markdown et PDF* | 🟡 |
| 🕒 Horodatage | Début, fin, chaque question affichée et validée, chaque pause, chaque export (ISO 8601) | ✅ |
| 🏆 Scores et historique | Top 10 par cours ; 50 dernières sessions de la page Examens, stockés dans le navigateur | ✅ |
| ♿ Accessibilité | Clavier, thème clair / sombre / système, contrastes AA | ✅ |
| 👥 Plateforme | Comptes, rôles (Super Admin, Admin, Utilisateur), classes, groupes, quiz programmés, liens d'accès, demandes de détail des erreurs | 🔵 |

Détails : [cahier des charges](docs/CAHIER-DES-CHARGES.md) · [guide d'utilisation](docs/GUIDE-UTILISATION.md) · [formats](docs/FORMATS-IMPORT-EXPORT.md) · [CLI](docs/CLI.md)

---

## 🧱 État du dépôt (v2.0.0)

| Partie | Livré | Où |
|--------|-------|----|
| Règles métier partagées web + CLI | Tirage pondéré et reproductible des examens blancs, prorata, modes strict / entraînement, matrice de maîtrise, indice de préparation, langue et repli | `src/domain/` |
| Formats | Validation du format v2 (questions, taxonomie, examens, examens blancs), conversion v1, CSV v2 protégé contre l'injection de formule | `src/formats/` |
| CLI Quizy | `init`, `domain`, `course`, `work`, `section`, `keywords`, `taxonomy import/export/show`, `validate`, `exam list/show/blueprint show`, `simu-exam list/show/run/report` ; résultats JSON v2 | `cli/` |
| Application web | Interface de la v1 (Tailwind, palette Nextmux, thème clair / sombre) : quiz par catégorie (dont CEH), 6 réglages, 2 présentations, 2 corrections, tranches et pauses, import / export JSON et CSV, meilleurs scores, guide. Page **Examens** : fiche d'examen, examens blancs (chrono global, grille, « À revoir »), entraînement libre par sections, validation en deux temps, « Je n'en savais rien », matrice de maîtrise, historique local, indice de préparation | `src/` |
| Banques | 120 questions de la v1 converties (JavaScript, React, HTML et CSS, Culture générale : 4 × 3 difficultés × 10) ; CEH 312-50 : 95 questions, 20 sections, examen `CEH-V13`, 2 examens blancs ; administration système Linux : 400 questions en 2 œuvres (`SYSADMIN-BASES`, `SYSADMIN-PROD`) ; test d'intrusion : 677 questions en 5 œuvres, examen blanc `AFP-PE-FOUNDATION` | `public/banks/` |
| Tests | 360 tests Vitest (domaine, formats, CLI, services, pages, parcours complets), couverture ≈ 96 % (≥ 90 % sur `domain/` et `formats/`) | `tests/` |
| Sécurité et infrastructure | Pipeline CI/CD (SAST, SCA, secrets, IaC, DAST, SBOM), Docker, Compose, OpenTofu | `.github/`, `infra/` |

**À venir** (décrit dans la documentation, pas encore codé) : commandes Quizy (`exam create`, `simu-exam create`, `import`, `export`, `run`, `results`), réponse de tête, Préférences et styles d’interface, termes techniques anglais, notes personnelles, bascule EN / FR dans le web, tranches et pauses dans les examens blancs du web (déjà dans la CLI), ciblage par taxonomie et mots-clés sur l'accueil, unification des imports v1 et v2, plateforme (phase 3).

---

## 👤 Auteur

| Pseudo | Rôle |
|--------|------|
| Marcel (`@Marc-Stj7`) | Conception, interface, logique, CLI, CI/CD, sécurité, contenu des banques |

> Projet académique et personnel, mené seul. Chaque modification passe quand même par une Pull Request, une CI verte et une **auto-relecture à froid** ([CONTRIBUTING §5, étape 6](CONTRIBUTING.md#étape-6--auto-relecture-à-froid)). Une banque de questions se relit aussi : contenu **et** traduction.

---

## 🛠️ Stack technique

| Domaine | Outil |
|---------|-------|
| Framework | React 18 + Vite 7 |
| Langage | JavaScript (ES2022) — TypeScript en option |
| Styles | Tailwind CSS 4 (palette Nextmux, police Manrope), thème clair / sombre / système |
| État | `useReducer` + Context API |
| CLI | Node.js 24 LTS, bibliothèque standard uniquement (`parseArgs`, `readline`) |
| Tests | Vitest + React Testing Library |
| Qualité | ESLint + Prettier |
| CI/CD | GitHub Actions |
| Hébergement | GitHub Pages (mode autonome) |
| Sécurité | `npm audit`, Dependabot, CodeQL, Gitleaks |
| Phase 3 (validé) | API Node.js 24 + Fastify, PostgreSQL 16, nginx, Docker Compose ; cible cloud Azure (OpenTofu) |
| Sécurité CI/CD | CodeQL, Semgrep, `npm audit`, Trivy, Gitleaks, OWASP ZAP, OpenSSF Scorecard, SBOM CycloneDX |
| *Après le projet* | *Passage possible de l'API à Java + Spring Boot ([trajectoire](docs/MIGRATION-SPRING-BOOT.md))* |

---

## 🚀 Démarrage rapide

### Prérequis
- Node.js **24 LTS** (22 LTS au minimum ; Node 20 n'est plus maintenu depuis le 30/04/2026)
- npm **10** ou plus
- Git **2.40** ou plus

### Application web

```powershell
git clone https://github.com/Marc-Stj7/quizy-platform.git
```

```powershell
cd quizy-platform
```

```powershell
npm ci
```

```powershell
npm run dev
```

L'application est disponible sur `http://localhost:5173/quizy-platform/`.
Version en ligne (après la première release) : `https://marc-stj7.github.io/quizy-platform/`.

### Ligne de commande Quizy

```powershell
npm run qz -- --help
```

```powershell
npm run qz -- simu-exam run --code "CEH-BLANC-60"
```

Pour taper directement `qz` (ou `quizy`), lancez une fois `npm link`. Référence complète : [docs/CLI.md](docs/CLI.md).

### Sécurité sur le poste

```powershell
git config core.hooksPath .githooks
```

```powershell
npm run security:local
```

Outils à installer : [docs/security/MISE-EN-PLACE-OUTILS.md](docs/security/MISE-EN-PLACE-OUTILS.md).

### Scripts

| Commande | Description |
|----------|-------------|
| `npm run dev` | Serveur de développement |
| `npm run build` | Version de production dans `dist/` |
| `npm run preview` | Prévisualise le build |
| `npm run qz -- <commande>` | Lance Quizy |
| `npm run sbom` | Génère le SBOM CycloneDX des dépendances livrées |
| `npm run security:local` | `npm audit`, Gitleaks et Trivy en local |
| `npm run validate:banks` | Valide toutes les banques de `public/banks/` |
| `npm run count:banks` | Met à jour le nombre de questions des œuvres et des sections dans `taxonomy.json` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier |
| `npm test` | Tests unitaires (web et CLI) |
| `npm run coverage` | Rapport de couverture |

---

## 📁 Structure du projet

```
quizy-platform/
├── .github/                      # Workflows CI/CD et sécurité, Dependabot, modèles
├── .githooks/  .semgrep/  .zap/  # Crochet pre-commit, règles SAST maison, règles DAST
├── cli/                          # Quizy · qz (Node.js, sans dépendance)
│   ├── bin/quizy.js
│   └── commands/                 # domain, course, work, section, keywords, taxonomy,
│                                 # exam, simu-exam, import, export, validate, run, results
├── docs/                         # Documentation (voir ci-dessous)
│   └── security/                 # Dossier de sécurité : outils, CI/CD, menaces, runbooks, playbooks, architecture
├── infra/                        # Dockerfiles, Docker Compose, OpenTofu (Azure)
├── templates/                    # SECURITY.md générique pour les autres dépôts
├── examples/                     # Fichiers d'exemple à importer (dont la banque CEH)
├── public/
│   └── banks/                    # taxonomy.json + une banque par œuvre (lus par le web, écrits par la CLI)
├── src/
│   ├── domain/                   # Règles métier PURES, partagées web + CLI
│   ├── formats/                  # Lecture / écriture JSON, CSV, Markdown, partagées web + CLI
│   ├── components/  pages/  context/  hooks/  services/  styles/
│   ├── App.jsx
│   └── main.jsx
├── tests/
├── trivy.yaml  .gitleaks.toml    # Configuration SCA / licences et détection de secrets
├── CHANGELOG.md                  # Journal des versions
├── CONTRIBUTING.md               # Charte Git (PGC)
├── SECURITY.md                   # Charte DevSecOps
└── README.md
```

---

## 📚 Documentation

| Document | Contenu | Version |
|----------|---------|---------|
| [Cahier des charges (version finale)](docs/CAHIER-DES-CHARGES.md) | Objectifs, usages, exigences numérotées avec leur état à la v2.0.0, livrables, feuille de route, recette, risques, décisions D1 à D21, points ouverts | 3.1 |
| [DAF](docs/DAF.md) | Dossier d'Architecture Fonctionnelle : acteurs, cas d'utilisation, règles RG-01 à RG-81 (dont examens, Préférences, quiz programmés), backlog, critères d'acceptation, fusion prototype ↔ CDC | 2.3 |
| [DAT](docs/DAT.md) | Dossier d'Architecture Technique : architecture web + CLI, état, CI/CD, plateforme (phase 3), ADR-01 à ADR-30, ADR-31 proposée | 2.3 |
| [Formats d'import / export](docs/FORMATS-IMPORT-EXPORT.md) | Questions, résultats, taxonomie, examens, examens blancs, fiches de révision (JSON, CSV, Markdown), note personnelle | 2.3 |
| [CLI Quizy](docs/CLI.md) | Référence de `qz` (dont `exam` et `simu-exam`) et scénarios complets | 1.1 |
| [Guide d'utilisation et charte UX](docs/GUIDE-UTILISATION.md) | Lancer un quiz, préparer un examen, réglages par usage, raccourcis, révision, Préférences ; charte UX / UI (palette Nextmux, microcopie, styles d’interface) | 2.3 |
| [Trajectoire Spring Boot](docs/MIGRATION-SPRING-BOOT.md) | Préparer dès la phase 3 un passage éventuel de l'API à Java | 1.0 |
| [SECURITY.md](SECURITY.md) | Charte DevSecOps — Plan d'Assurance Sécurité ; signalement des failles, versions maintenues | 2.1 |
| [Dossier de sécurité](docs/security/README.md) | Outils et SBOM, guide CI/CD (SAST, SCA, DAST), modèle de menaces, runbooks, playbooks, Architecture as Code | 1.0 |
| [CONTRIBUTING.md](CONTRIBUTING.md) | Charte Git — Plan de Gestion de Configuration : branches, commits, Pull Requests, auto-relecture, releases, sécurité au quotidien | 2.0 |
| [Wireframes](docs/WIREFRAMES.md) | Maquettes des écrans (interface v1 reprise en v2.0, page Examens, Préférences, programmation d’un quiz) | 1.4 |
| [Plan projet](docs/PLAN-PROJET.md) | Rôles (RACI), tableau Kanban, sprints de la v1, phases 1 à 4 | 2.2 |
| [Types de documents](docs/TYPES-DE-DOCUMENTS.md) | Nom courant ↔ nom formel, ordre de lecture | 2.0 |
| [Réglages DevSecOps](docs/settings_devsecops.md) | Réglages GitHub pas à pas : comptes, protection des branches, Actions, Pages, CI obligatoire ; voir aussi [mise en place §6](docs/security/MISE-EN-PLACE-OUTILS.md#6-réglages-github-une-fois) | 2.3 |
| [CHANGELOG.md](CHANGELOG.md) | Journal des versions | — |
| [pb4learn](docs/pb4learn.md) | Problèmes rencontrés (CI, Git, réglages GitHub, déploiement) : symptôme, cause, correction, leçon | 1.0 |

---

## 📄 Licence

Projet académique — usage pédagogique uniquement.
Les banques de questions d'exemple sont des contenus d'entraînement rédigés par l'auteur ; elles ne reproduisent aucun examen officiel. CEH, EC-Council, AFP-PE et ACRC sont des noms ou marques de leurs propriétaires ; Quizy n'est lié à aucun de ces organismes.
